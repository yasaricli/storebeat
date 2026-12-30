import { randomUUID } from 'node:crypto';

// Utils
import { readApps, updateApps } from './db.js';
import { buildStoreMessage } from './events.js';
import { addPoint } from './keywords.js';
import { notify } from './notify.js';
import { fetchPlace } from './ranks.js';
import { applySnapshot } from './snapshot.js';
import { fetchStore } from './stores.js';

// Errors carry a code, the page has the text for it (src/i18n).
// links: [{ store, id, country }]. When one is already tracked, the missing
// store is attached to that app.
// competitor: only compared with, kept out of the totals; messages tell about
// its versions and store page
export const addApp = async (links, competitor) => {
    const fetched = await Promise.all(
        links.map((link) => fetchStore(link, true))
    );
    // without an answer the daily check gets it
    const places = await Promise.allSettled(
        links.map((link, index) =>
            fetchPlace(link.store, { ...fetched[index], link })
        )
    );

    return updateApps((apps) => {
        const matches = apps.filter((app) =>
            links.some((link) => app.stores[link.store]?.link.id === link.id)
        );

        if (matches.length > 1) throw new Error('tracked_twice');

        const app = matches[0] ?? {
            id: randomUUID(),
            addedAt: new Date().toISOString(),
            competitor,
            stores: {},
        };
        const missing = links.filter((link) => !app.stores[link.store]);

        if (!missing.length) throw new Error('already_tracked');

        if (
            links.some(
                (link) =>
                    app.stores[link.store] &&
                    app.stores[link.store].link.id !== link.id
            )
        ) {
            throw new Error('other_link');
        }

        app.charts ??= {};

        for (const link of missing) {
            const index = links.indexOf(link);

            app.stores[link.store] = {
                link,
                deep: true,
                ...applySnapshot(undefined, fetched[index]),
            };

            if (places[index].status === 'fulfilled') {
                app.charts[link.store] = addPoint([], places[index].value);
            }
        }

        if (!matches.length) apps.push(app);

        return app.id;
    });
};

export const removeApp = (id) =>
    updateApps((apps) => {
        const index = apps.findIndex((app) => app.id === id);

        if (index === -1) return false;

        apps.splice(index, 1);

        return true;
    });

// mark: { category?, note?, handled? }, already checked by parseMark
export const markReview = (appId, store, reviewId, mark) =>
    updateApps((apps) => {
        const app = apps.find((item) => item.id === appId);
        const review =
            app &&
            Object.hasOwn(app.stores, store) &&
            app.stores[store].reviews.find((item) => item.id === reviewId);

        if (!review) return false;

        Object.assign(review, mark);

        return true;
    });

// deep: all older reviews are here already; apps added before that existed get them once
const refreshStore = async (id, { link, deep }) => {
    const [result] = await Promise.allSettled([fetchStore(link, !deep)]);
    const message = await updateApps((apps) => {
        const app = apps.find((item) => item.id === id);

        // may have been removed while we were reading
        if (!app) return null;

        const { stores } = app;
        const prev = stores[link.store];

        // on failure the last known data stays and the panel shows the error
        stores[link.store] =
            result.status === 'fulfilled'
                ? { link, deep: true, ...applySnapshot(prev, result.value) }
                : { ...prev, error: result.reason.message };

        return result.status === 'fulfilled'
            ? buildStoreMessage(
                  link.store,
                  prev,
                  stores[link.store],
                  app.competitor
              )
            : null;
    });

    if (message) await notify(message);
};

// One app at a time, so the stores don't take us for a bot
export const refreshAll = async () => {
    for (const app of await readApps()) {
        await Promise.all(
            Object.values(app.stores).map((store) =>
                refreshStore(app.id, store)
            )
        );
    }
};

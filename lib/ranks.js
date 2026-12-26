// Utils
import { readApps, updateApps } from './db.js';
import { buildRankMessage } from './events.js';
import { addPoint, getRank, MAX_KEYWORDS } from './keywords.js';
import { notify } from './notify.js';
import {
    fetchChartApps,
    fetchChartIds,
    fetchRating,
    fetchSearchIds,
} from './stores.js';

const HOUR = 60 * 60 * 1000;
// Apple allows about 20 searches a minute
const PAUSE = 3000;
// the biggest App Store countries, next to the one of the link
const COUNTRIES = [
    'us',
    'gb',
    'de',
    'fr',
    'it',
    'es',
    'nl',
    'se',
    'pl',
    'tr',
    'ca',
    'au',
    'br',
    'mx',
    'in',
    'jp',
    'kr',
    'id',
    'sa',
    'ae',
];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// { ios: ids, android: ids } for one keyword; a store that didn't answer is left out
const searchStores = async (stores, term) => {
    const found = await Promise.allSettled(
        Object.entries(stores).map(async ([store, { link }]) => [
            store,
            await fetchSearchIds(store, term, link.country),
        ])
    );

    return Object.fromEntries(
        found
            .filter((result) => result.status === 'fulfilled')
            .map((result) => result.value)
    );
};

// rivals: where the competitors are in the same results, only the latest
const writeRanks = (apps, app, keyword, results) => {
    for (const [store, ids] of Object.entries(results)) {
        if (!app.stores[store]) continue;

        keyword.ranks[store] = addPoint(
            keyword.ranks[store],
            getRank(ids, app.stores[store].link.id)
        );

        const rivals = apps
            .filter((item) => item.competitor && item.stores[store])
            .map((item) => [item.id, getRank(ids, item.stores[store].link.id)]);

        keyword.rivals[store] = Object.fromEntries(
            rivals.filter(([, rank]) => rank)
        );
    }
};

// The App Store rates per country. One that didn't answer is left out, like one
// where the app isn't sold or rated
const fetchRatingsByCountry = async ({ id, country }) => {
    const ratings = [];

    for (const code of new Set([country, ...COUNTRIES])) {
        const rating = await fetchRating(id, code).catch(() => null);

        if (rating?.ratings) ratings.push({ country: code, ...rating });

        await wait(PAUSE);
    }

    return ratings;
};

export const addKeyword = async (appId, term) => {
    const check = (apps) => {
        const app = apps.find((item) => item.id === appId);

        if (!app) throw new Error('app_not_found');

        const keywords = app.keywords ?? [];

        if (
            keywords.some(
                (keyword) => keyword.term.toLowerCase() === term.toLowerCase()
            )
        ) {
            throw new Error('keyword_exists');
        }

        if (keywords.length >= MAX_KEYWORDS) {
            throw new Error('too_many_keywords');
        }

        return app;
    };

    const results = await searchStores(check(await readApps()).stores, term);

    if (!Object.keys(results).length) throw new Error('search_failed');

    return updateApps((apps) => {
        // again, another request may have been faster
        const app = check(apps);
        const keyword = { term, ranks: {}, rivals: {} };

        writeRanks(apps, app, keyword, results);
        app.keywords = [...(app.keywords ?? []), keyword];

        return app.keywords;
    });
};

export const removeKeyword = (appId, term) =>
    updateApps((apps) => {
        const app = apps.find((item) => item.id === appId);

        if (!app?.keywords?.some((item) => item.term === term)) return null;

        app.keywords = app.keywords.filter((item) => item.term !== term);

        return app.keywords;
    });

// Where an app is in its category's chart right now
export const fetchPlace = async (store, app) =>
    getRank(await fetchChartIds(store, app), app.link.id);

// The whole chart, read now; the app's place of today is updated along with it
export const readChart = async (appId, store) => {
    const app = (await readApps()).find((item) => item.id === appId);

    if (!app || !Object.hasOwn(app.stores, store)) {
        throw new Error('app_not_found');
    }

    const chart = await fetchChartApps(store, app.stores[store]).catch(
        (err) => {
            console.error('chart not read:', err);

            throw new Error(`failed_${store}`);
        }
    );
    const rank =
        chart.find((item) => item.id === app.stores[store].link.id)?.rank ??
        null;

    return updateApps((apps) => {
        const saved = apps.find((item) => item.id === appId);

        // may have been removed while we were reading
        if (!saved) throw new Error('app_not_found');

        saved.charts = {
            ...saved.charts,
            [store]: addPoint(saved.charts?.[store], rank),
        };

        return { points: saved.charts[store], chart };
    });
};

// Places in search and in the category charts, and the ratings by country, once
// a day per app
export const refreshRanks = async () => {
    for (const {
        id,
        competitor,
        stores,
        keywords = [],
        ranksAt,
    } of await readApps()) {
        if (ranksAt && Date.now() - new Date(ranksAt) < 20 * HOUR) continue;

        const started = new Date().toISOString();

        for (const { term } of keywords) {
            const results = await searchStores(stores, term);

            await updateApps((apps) => {
                const app = apps.find((item) => item.id === id);
                const keyword = app?.keywords?.find(
                    (item) => item.term === term
                );

                // may have been removed while we were reading
                if (keyword) writeRanks(apps, app, keyword, results);
            });

            await wait(PAUSE);
        }

        const charts = await Promise.allSettled(
            Object.entries(stores).map(async ([store, info]) => [
                store,
                await fetchPlace(store, info),
            ])
        );
        const countries =
            stores.ios && !competitor
                ? await fetchRatingsByCountry(stores.ios.link)
                : [];
        const message = await updateApps((apps) => {
            const app = apps.find((item) => item.id === id);

            if (!app) return null;

            app.charts ??= {};

            for (const { value } of charts.filter(
                (chart) => chart.status === 'fulfilled'
            )) {
                app.charts[value[0]] = addPoint(app.charts[value[0]], value[1]);
            }

            // nothing at all means Apple didn't answer: keep what we have
            if (countries.length) app.countries = countries;

            app.ranksAt = new Date().toISOString();

            return buildRankMessage(
                Object.values(app.stores)[0].name,
                app.keywords ?? [],
                started
            );
        });

        if (message) await notify(message);
    }
};

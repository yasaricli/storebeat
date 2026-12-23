import { randomUUID } from "node:crypto";

import { readApps, updateApps } from "./db.js";
import { messageFor } from "./events.js";
import { addPoint } from "./keywords.js";
import { notify } from "./notify.js";
import { placeOf } from "./ranks.js";
import { applySnapshot } from "./snapshot.js";
import { fetchStore } from "./stores.js";

// Errors carry a code, the page has the text for it (src/i18n).
// links: [{ store, id, country }]. When one is already tracked, the missing store is attached to that app.
// competitor: only compared with, kept out of the totals; messages tell about its versions and store page
export async function addApp(links, competitor) {
  const fetched = await Promise.all(links.map((link) => fetchStore(link, true)));
  // without an answer the daily check gets it
  const places = await Promise.allSettled(links.map((link, i) => placeOf(link.store, { ...fetched[i], link })));

  return updateApps((apps) => {
    const matches = apps.filter((app) => links.some((l) => app.stores[l.store]?.link.id === l.id));
    if (matches.length > 1) throw new Error("tracked_twice");
    const app = matches[0] ?? { id: randomUUID(), addedAt: new Date().toISOString(), competitor, stores: {} };
    const missing = links.filter((l) => !app.stores[l.store]);
    if (!missing.length) throw new Error("already_tracked");
    if (links.some((l) => app.stores[l.store] && app.stores[l.store].link.id !== l.id)) throw new Error("other_link");

    app.charts ??= {};
    for (const link of missing) {
      const i = links.indexOf(link);
      app.stores[link.store] = { link, deep: true, ...applySnapshot(undefined, fetched[i]) };
      if (places[i].status === "fulfilled") app.charts[link.store] = addPoint([], places[i].value);
    }
    if (!matches.length) apps.push(app);
    return app.id;
  });
}

export const removeApp = (id) =>
  updateApps((apps) => {
    const index = apps.findIndex((app) => app.id === id);
    if (index === -1) return false;
    apps.splice(index, 1);
    return true;
  });

// mark: { category?, note? }, already checked by parseMark
export const markReview = (appId, store, reviewId, mark) =>
  updateApps((apps) => {
    const app = apps.find((a) => a.id === appId);
    const review = app && Object.hasOwn(app.stores, store) && app.stores[store].reviews.find((r) => r.id === reviewId);
    if (!review) return false;
    Object.assign(review, mark);
    return true;
  });

// deep: all older reviews are here already; apps added before that existed get them once
async function refreshStore(id, { link, deep }) {
  const [result] = await Promise.allSettled([fetchStore(link, !deep)]);
  const message = await updateApps((apps) => {
    const app = apps.find((a) => a.id === id);
    // may have been removed while we were reading
    if (!app) return null;
    const { stores } = app;
    const prev = stores[link.store];
    // on failure the last known data stays and the panel shows the error
    stores[link.store] = result.status === "fulfilled" ? { link, deep: true, ...applySnapshot(prev, result.value) } : { ...prev, error: result.reason.message };
    return result.status === "fulfilled" ? messageFor(link.store, prev, stores[link.store], app.competitor) : null;
  });
  if (message) await notify(message);
}

// One app at a time, so the stores don't take us for a bot
export async function refreshAll() {
  for (const app of await readApps()) {
    await Promise.all(Object.values(app.stores).map((store) => refreshStore(app.id, store)));
  }
}

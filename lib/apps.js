import { randomUUID } from "node:crypto";

import { readApps, updateApps } from "./db.js";
import { messageFor } from "./events.js";
import { notify } from "./notify.js";
import { applySnapshot } from "./snapshot.js";
import { fetchStore } from "./stores.js";

// Errors carry a code, the page has the text for it (src/i18n).
// links: [{ store, id, country }]. When one is already tracked, the missing store is attached to that app.
// competitor: only compared with, kept out of the totals and the messages
export async function addApp(links, competitor) {
  const fetched = await Promise.all(links.map(fetchStore));

  return updateApps((apps) => {
    const matches = apps.filter((app) => links.some((l) => app.stores[l.store]?.link.id === l.id));
    if (matches.length > 1) throw new Error("tracked_twice");
    const app = matches[0] ?? { id: randomUUID(), addedAt: new Date().toISOString(), competitor, stores: {} };
    const missing = links.filter((l) => !app.stores[l.store]);
    if (!missing.length) throw new Error("already_tracked");
    if (links.some((l) => app.stores[l.store] && app.stores[l.store].link.id !== l.id)) throw new Error("other_link");

    for (const link of missing) app.stores[link.store] = { link, ...applySnapshot(undefined, fetched[links.indexOf(link)]) };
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

async function refreshStore(id, link) {
  const [result] = await Promise.allSettled([fetchStore(link)]);
  const message = await updateApps((apps) => {
    const app = apps.find((a) => a.id === id);
    // may have been removed while we were reading
    if (!app) return null;
    const { stores } = app;
    const prev = stores[link.store];
    // on failure the last known data stays and the panel shows the error
    stores[link.store] = result.status === "fulfilled" ? { link, ...applySnapshot(prev, result.value) } : { ...prev, error: result.reason.message };
    return app.competitor || result.status !== "fulfilled" ? null : messageFor(link.store, prev, stores[link.store]);
  });
  if (message) await notify(message);
}

// One app at a time, so the stores don't take us for a bot
export async function refreshAll() {
  for (const app of await readApps()) {
    await Promise.all(Object.values(app.stores).map(({ link }) => refreshStore(app.id, link)));
  }
}

export const STORE_NAMES = { ios: "App Store", android: "Google Play" };

export const DAY = 24 * 60 * 60 * 1000;

// for searching: "ÖDEME", "ödeme" and "odeme" are the same
export const fold = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i").trim();

// App Store first, whichever was added first
export const storesOf = (app) => ["ios", "android"].filter((key) => app.stores[key]).map((key) => ({ key, ...app.stores[key], chart: app.charts?.[key] }));

// name and icon come from the first store the app is on
export const identityOf = (app) => storesOf(app)[0];

// every review of the given apps in one list, newest first
export const reviewsOf = (apps) =>
  apps
    .flatMap((app) => storesOf(app).flatMap((s) => s.reviews.map((r) => ({ ...r, store: s.key, appId: app.id, app: identityOf(app).name }))))
    .sort((a, b) => b.date.localeCompare(a.date));

// average weighted by how many people rated on each store; null without ratings
export function averageOf(stores) {
  const total = stores.reduce((sum, s) => sum + s.ratings, 0);
  return total ? stores.reduce((sum, s) => sum + (s.score ?? 0) * s.ratings, 0) / total : null;
}

// average of written reviews per version, both stores together so there's enough to go on; newest version first
export function versionsOf(app) {
  const groups = Map.groupBy(
    reviewsOf([app]).filter((r) => r.version),
    (r) => r.version,
  );
  return [...groups.values()]
    .map((list) => ({ version: list[0].version, count: list.length, average: list.reduce((sum, r) => sum + r.score, 0) / list.length }))
    .sort((a, b) => b.version.localeCompare(a.version, "en", { numeric: true }));
}

const round = (score) => (score == null ? null : Math.round(score * 100) / 100);

// what moved on a store in the last days, or since tracking started when that's shorter
export function changesOf(store, days, now = Date.now()) {
  const since = new Date(now - days * DAY).toISOString();
  const base = store.history.findLast((h) => h.date <= since) ?? store.history[0];
  return {
    released: store.updatedAt > since,
    newReviews: store.reviews.filter((r) => r.date > since).length,
    ratingsAdded: store.ratings - base.ratings,
    listing: (store.changes ?? []).filter((c) => c.date > since).map((c) => c.field),
    scoreFrom: round(base.score),
    scoreTo: round(store.score),
  };
}

// the time from start to end cut into equal columns, with how many reviews of each score fall in them
export function columnsOf(reviews, start, end, count) {
  const width = (end - start) / count;
  const columns = Array.from({ length: count }, (_, i) => ({ from: start + i * width, to: start + (i + 1) * width, total: 0, counts: {} }));
  for (const r of reviews) {
    // a review from this very moment belongs to the last one
    const column = columns[Math.min(count - 1, Math.floor((new Date(r.date) - start) / width))];
    column.total++;
    column.counts[r.score] = (column.counts[r.score] ?? 0) + 1;
  }
  return columns;
}

// the lines only one of two texts has
export function diffLines(from, to) {
  const lines = (text) => (text ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
  const [before, after] = [lines(from), lines(to)];
  return { removed: before.filter((line) => !after.includes(line)), added: after.filter((line) => !before.includes(line)) };
}

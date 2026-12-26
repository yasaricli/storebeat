import { guessCategory } from "./categories.js";

export const STORE_NAMES = { ios: "App Store", android: "Google Play" };

export const DAY = 24 * 60 * 60 * 1000;

// for searching: "ÖDEME", "ödeme" and "odeme" are the same
export const fold = (text) => text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i").trim();

// App Store first, whichever was added first
export const storesOf = (app) => ["ios", "android"].filter((key) => app.stores[key]).map((key) => ({ key, ...app.stores[key], chart: app.charts?.[key] }));

// name and icon come from the first store the app is on
export const identityOf = (app) => storesOf(app)[0];

// A review's category: the one picked by hand, also when that is none (null), or else a guess from its text (guessed: true)
const categoryOf = (r) => (r.category !== undefined ? { category: r.category } : { category: guessCategory(fold(`${r.title ?? ""} ${r.text ?? ""}`), r.score), guessed: true });

// every review of the given apps in one list, newest first
export const reviewsOf = (apps) =>
  apps
    .flatMap((app) => storesOf(app).flatMap((s) => s.reviews.map((r) => ({ ...r, ...categoryOf(r), store: s.key, appId: app.id, app: identityOf(app).name, icon: identityOf(app).icon }))))
    .sort((a, b) => b.date.localeCompare(a.date));

// average weighted by how many people rated on each store; null without ratings
export function averageOf(stores) {
  const total = stores.reduce((sum, s) => sum + s.ratings, 0);
  return total ? stores.reduce((sum, s) => sum + (s.score ?? 0) * s.ratings, 0) / total : null;
}

// fewer reviews than this say little about a version
export const ENOUGH = 5;

const newestFirst = (a, b) => b.localeCompare(a, "en", { numeric: true });

// the versions reviews were written on, newest first
export const versionsIn = (reviews) => [...new Set(reviews.map((r) => r.version).filter(Boolean))].sort(newestFirst);

// the written reviews per version with their average, both stores together so there's enough to go on; newest version first
export function versionsOf(app) {
  const groups = Map.groupBy(
    reviewsOf([app]).filter((r) => r.version),
    (r) => r.version,
  );
  return [...groups.values()]
    .map((list) => ({ version: list[0].version, count: list.length, average: meanOf(list), reviews: list }))
    .sort((a, b) => newestFirst(a.version, b.version));
}

const round = (score) => (score == null ? null : Math.round(score * 100) / 100);

const meanOf = (reviews) => (reviews.length ? reviews.reduce((sum, r) => sum + r.score, 0) / reviews.length : null);

// The reviews of the last days next to those of as many days before.
// before is null when the kept reviews don't reach back that far: the stores only give the latest ones
export function reviewsMoved(reviews, days, now = Date.now()) {
  const [since, start] = [1, 2].map((times) => new Date(now - times * days * DAY).toISOString());
  const recent = reviews.filter((r) => r.date > since);
  const earlier = reviews.filter((r) => r.date > start && r.date <= since);
  return {
    count: recent.length,
    average: meanOf(recent),
    stars: [5, 4, 3, 2, 1].map((score) => ({ score, count: recent.filter((r) => r.score === score).length })).filter((s) => s.count),
    before: earlier.length && reviews.some((r) => r.date <= start) ? { count: earlier.length, average: meanOf(earlier) } : null,
  };
}

// 1 and 2 star reviews per category (null: none), most first
export const complaintsOf = (reviews) =>
  [...Map.groupBy(reviews.filter((r) => r.score < 3), (r) => r.category)].map(([category, list]) => ({ category, reviews: list })).sort((a, b) => b.reviews.length - a.reviews.length);

// The complaints of the last days, each with how many there were in as many days before.
// before is null when the kept reviews of a store don't reach back that far
export function complaintsMoved(reviews, days, now = Date.now()) {
  const [since, start] = [1, 2].map((times) => new Date(now - times * days * DAY).toISOString());
  const reaches = [...Map.groupBy(reviews, (r) => r.appId + r.store).values()].every((list) => list.some((r) => r.date <= start));
  const earlier = complaintsOf(reviews.filter((r) => r.date > start && r.date <= since));
  return complaintsOf(reviews.filter((r) => r.date > since)).map((c) => ({ ...c, before: reaches ? (earlier.find((e) => e.category === c.category)?.reviews.length ?? 0) : null }));
}

// The newest version and the one before it: [{ version, count, average, complaints, places: { ios, android } }].
// places: the last place in the category while the store was on that version, undefined when that wasn't followed yet, null when not in the chart
export function releasesOf(app, store = "all") {
  const stores = storesOf(app).filter((s) => store === "all" || s.key === store);
  const reviews = reviewsOf([app]).filter((r) => store === "all" || r.store === store);
  const versionAt = (s, date) => s.history.findLast((h) => h.date <= date)?.version;
  const live = stores.flatMap((s) => [s, ...s.history]).filter((s) => /^\d/.test(s.version));
  const newest = versionsIn(live)[0];

  return versionsIn([...live, ...reviews])
    .filter((v) => newest && newestFirst(v, newest) >= 0)
    .slice(0, 2)
    .map((version) => {
      const written = reviews.filter((r) => r.version === version);
      return {
        version,
        count: written.length,
        average: meanOf(written),
        complaints: complaintsOf(written),
        places: Object.fromEntries(stores.map((s) => [s.key, s.chart?.findLast((p) => versionAt(s, p.date) === version)?.rank])),
      };
    });
}

// How many 5 star ratings bring the average up to the target, 0 when it is there already.
// In tenths, so 4.1 isn't 4.0999
export function fiveStarsTo(target, histogram) {
  const goal = Math.round(target * 10);
  const missing = Object.entries(histogram).reduce((sum, [star, count]) => sum + (goal - star * 10) * count, 0);
  return Math.max(0, Math.ceil(missing / (50 - goal)));
}

// what moved on a store in the last days, or since tracking started when that's shorter
export function changesOf(store, days, now = Date.now()) {
  const since = new Date(now - days * DAY).toISOString();
  const base = store.history.findLast((h) => h.date <= since) ?? store.history[0];
  return {
    released: store.updatedAt > since,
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

// how far a beat of the review pulse goes per star away from 3, in percent of the plot's height
export const BEAT = 22;

// The beat at a point of the plot: the dot under it, or else the nearest in time.
// beats: reviews with x in percent; left, top, width and height in pixels
export function beatAt(beats, left, top, { width, height }) {
  const across = (b) => Math.abs((b.x / 100) * width - left);
  const away = (b) => Math.hypot(across(b), (0.5 - ((b.score - 3) * BEAT) / 100) * height - top);
  const nearest = (distance) => beats.reduce((best, b) => (distance(b) < distance(best) ? b : best));
  const dot = nearest(away);
  // a bit more than a dot, for fingers
  return away(dot) <= 12 ? dot : nearest(across);
}

// the lines only one of two texts has
export function diffLines(from, to) {
  const lines = (text) => (text ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
  const [before, after] = [lines(from), lines(to)];
  return { removed: before.filter((line) => !after.includes(line)), added: after.filter((line) => !before.includes(line)) };
}

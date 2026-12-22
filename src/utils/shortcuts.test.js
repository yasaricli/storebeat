import assert from "node:assert/strict";
import { changesOf, columnsOf, diffLines, versionsOf, fold } from "./shortcuts.js";

const now = Date.parse("2026-12-20T00:00:00Z");
const entry = (date, ratings, score) => ({ date, ratings, score, version: "1" });
const store = {
  ratings: 130,
  score: 4.1,
  updatedAt: "2026-12-18T00:00:00Z",
  reviews: [{ date: "2026-12-19T00:00:00.000Z" }, { date: "2026-12-01T00:00:00.000Z" }],
  history: [entry("2026-12-01T00:00:00.000Z", 90, 4), entry("2026-12-10T00:00:00.000Z", 100, 4.2), entry("2026-12-19T00:00:00.000Z", 130, 4.1)],
};

// compared with the last state before the week began
assert.deepEqual(changesOf(store, 7, now), { released: true, newReviews: 1, ratingsAdded: 30, listing: [], scoreFrom: 4.2, scoreTo: 4.1 });
// tracked for less than a week: compared with the first check; an app without ratings has no score
assert.deepEqual(changesOf({ ...store, score: null, ratings: 0, updatedAt: "2026-01-01T00:00:00Z", reviews: [], history: [entry("2026-12-19T00:00:00.000Z", 0, null)] }, 7, now), {
  released: false,
  newReviews: 0,
  ratingsAdded: 0, listing: [],
  scoreFrom: null,
  scoreTo: null,
});

const review = (version, score) => ({ id: version + score, date: "2026-12-01", version, score });
const app = { stores: { ios: { name: "A", reviews: [review("1.9", 5), review("1.10", 1), review(null, 5)] }, android: { reviews: [review("1.10", 2)] } } };
assert.deepEqual(versionsOf(app).map((v) => [v.version, v.average, v.count]), [["1.10", 1.5, 2], ["1.9", 5, 1]]);

assert.equal(fold(" ÖDEME Işık "), "odeme isik");
assert.equal(fold("İade"), "iade");

// first moment, a border and the last moment
const at = (ms, score) => ({ date: new Date(ms).toISOString(), score });
assert.deepEqual(columnsOf([at(0, 5), at(50, 1), at(100, 1)], 0, 100, 2).map((c) => [c.from, c.to, c.total, c.counts]), [[0, 50, 1, { 5: 1 }], [50, 100, 2, { 1: 2 }]]);

assert.deepEqual(diffLines("a\n\nb", "b\n c "), { removed: ["a"], added: ["c"] });

console.log("shortcuts ok");

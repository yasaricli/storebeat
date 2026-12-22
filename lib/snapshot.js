// shortcut: keeps the newest 500 reviews per store, and older ones with a category or note; move to a database if a full archive is needed
const MAX_REVIEWS = 500;

const MAX_CHANGES = 100;
// The icon isn't here: Apple gives it a new address with every version, changed or not
const LISTING = ["name", "description", "screenshots"];

// What changed on the store page since the last check. Nothing for a field an older version didn't save yet
const listingChanges = (prev, info, date) =>
  LISTING.filter((field) => prev?.description !== undefined && JSON.stringify(prev[field]) !== JSON.stringify(info[field])).map((field) =>
    field === "screenshots" ? { date, field } : { date, field, from: prev[field], to: info[field] },
  );

// Merges fresh store data into what we have: reviews add up, history only gets an entry when something changed
export function applySnapshot(prev, { reviews, ...info }, now = new Date().toISOString()) {
  const byId = new Map((prev?.reviews ?? []).map((r) => [r.id, r]));
  // over the old one, so the category and note put on it stay
  for (const r of reviews) byId.set(r.id, { ...byId.get(r.id), ...r });
  const history = prev?.history ?? [];
  const last = history.at(-1);
  const changed = !last || ["version", "score", "ratings"].some((key) => last[key] !== info[key]);

  return {
    ...info,
    // read from a separate page on iOS; keep the last one when that page fails
    histogram: info.histogram ?? prev?.histogram ?? null,
    reviews: [...byId.values()].sort((a, b) => b.date.localeCompare(a.date)).filter((r, i) => i < MAX_REVIEWS || r.category || r.note),
    history: changed ? [...history, { date: now, version: info.version, score: info.score, ratings: info.ratings }] : history,
    changes: [...(prev?.changes ?? []), ...listingChanges(prev, info, now)].slice(-MAX_CHANGES),
    checkedAt: now,
    error: null,
  };
}

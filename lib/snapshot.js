// shortcut: keeps the newest 500 reviews per store, and older ones with a category or note; move to a database if a full archive is needed
const MAX_REVIEWS = 500;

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
    checkedAt: now,
    error: null,
  };
}

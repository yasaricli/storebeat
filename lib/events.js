const STORE_NAMES = { ios: "App Store", android: "Google Play" };
const WEEK = 7 * 24 * 60 * 60 * 1000;
const MAX_LISTED = 5;

// The message for what a check found: a new version and new 1-2 star reviews. Null when there's nothing to tell.
export function messageFor(store, prev, next) {
  const known = new Set(prev.reviews.map((r) => r.id));
  // older ones only turn up when an earlier check missed them, that's not news
  const bad = next.reviews.filter((r) => r.score <= 2 && !known.has(r.id) && new Date(next.checkedAt) - new Date(r.date) < WEEK);
  const lines = [];
  if (prev.version !== next.version) lines.push(`🚀 Version ${next.version} is live (was ${prev.version})`);
  for (const r of bad.slice(0, MAX_LISTED)) lines.push(`${"★".repeat(r.score)}${"☆".repeat(5 - r.score)} ${r.author}: ${[r.title, r.text].filter(Boolean).join(". ").slice(0, 300)}`);
  if (bad.length > MAX_LISTED) lines.push(`and ${bad.length - MAX_LISTED} more 1-2 star reviews`);
  return lines.length ? [`${next.name} on ${STORE_NAMES[store]}`, ...lines, next.url].join("\n\n") : null;
}

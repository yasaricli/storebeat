const STORE_NAMES = { ios: 'App Store', android: 'Google Play' };
const WEEK = 7 * 24 * 60 * 60 * 1000;
const MAX_LISTED = 5;

const LISTING = {
    name: 'Name',
    description: 'Description',
    screenshots: 'Screenshots',
};

// The message for what a check found: a new version, a changed store page and
// new 1-2 star reviews.
// Null when there's nothing to tell. competitor: their reviews are not ours to
// answer, so they stay out
export const buildStoreMessage = (store, prev, next, competitor) => {
    const known = new Set(prev.reviews.map((review) => review.id));
    // older ones only turn up when an earlier check missed them, that's not news
    const bad = competitor
        ? []
        : next.reviews.filter(
              (review) =>
                  review.score <= 2 &&
                  !known.has(review.id) &&
                  new Date(next.checkedAt) - new Date(review.date) < WEEK
          );
    const lines = [];

    if (prev.version !== next.version) {
        lines.push(`🚀 Version ${next.version} is live (was ${prev.version})`);
    }

    const changed = (next.changes ?? [])
        .filter((change) => change.date === next.checkedAt)
        .map((change) => LISTING[change.field]);

    if (changed.length) {
        lines.push(`📝 Changed on the store page: ${changed.join(', ')}`);
    }

    for (const review of bad.slice(0, MAX_LISTED)) {
        lines.push(
            `${'★'.repeat(review.score)}${'☆'.repeat(5 - review.score)} ${review.author}: ${[review.title, review.text].filter(Boolean).join('. ').slice(0, 300)}`
        );
    }

    if (bad.length > MAX_LISTED) {
        lines.push(`and ${bad.length - MAX_LISTED} more 1-2 star reviews`);
    }

    return lines.length
        ? [`${next.name} on ${STORE_NAMES[store]}`, ...lines, next.url].join(
              '\n\n'
          )
        : null;
};

// fewer places than this is everyday noise
const BIG_MOVE = 5;

// The message for keywords that moved a lot since the check before, null when none did.
// since: start of this check; a store that didn't answer still has its old move
// as the latest
export const buildRankMessage = (name, keywords, since) => {
    const place = (rank) => (rank ? `#${rank}` : 'not found');
    const lines = keywords.flatMap(({ term, ranks }) =>
        Object.entries(ranks).flatMap(([store, points]) => {
            const [before, now] = points.slice(-2);

            if (!now || now.date < since || before.rank === now.rank) return [];

            if (
                before.rank &&
                now.rank &&
                Math.abs(before.rank - now.rank) < BIG_MOVE
            ) {
                return [];
            }

            const up = now.rank && (!before.rank || now.rank < before.rank);

            return `${up ? '📈' : '📉'} "${term}" on ${STORE_NAMES[store]}: ${place(now.rank)} (was ${place(before.rank)})`;
        })
    );

    return lines.length ? [`${name} in search`, ...lines].join('\n\n') : null;
};

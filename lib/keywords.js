// How far down the stores let us look; further than that counts as "not found"
export const SEARCH_DEPTH = { ios: 200, android: 30 };
export const CHART_DEPTH = 200;

export const MAX_KEYWORDS = 20;
const MAX_LENGTH = 60;
const MAX_POINTS = 400;
const DAY = 24 * 60 * 60 * 1000;

// What was typed -> a keyword, null when it isn't one
export const parseKeyword = (term) => {
    const clean =
        typeof term === 'string' ? term.trim().replace(/\s+/g, ' ') : '';

    return clean && clean.length <= MAX_LENGTH ? clean : null;
};

// ids: store ids in the order the store lists them; null when the app isn't among them
export const getRank = (ids, id) => ids.indexOf(id) + 1 || null;

// One point a day: a later check on the same day replaces it. rank null:
// looked, not found
export const addPoint = (points = [], rank, now = new Date().toISOString()) => {
    const before =
        points.at(-1)?.date.slice(0, 10) === now.slice(0, 10)
            ? points.slice(0, -1)
            : points;

    return [...before, { date: now, rank }].slice(-MAX_POINTS);
};

// Where it is now and how many places it moved in the last days (up is
// positive); null without points.
// from: the place it moved from; moved is null when there is nothing to compare with
export const getMovement = (points, days, now = Date.now()) => {
    const last = points?.at(-1);

    if (!last) return null;

    const since = new Date(now - days * DAY).toISOString();
    const base = points.findLast((point) => point.date <= since) ?? points[0];

    return {
        rank: last.rank,
        from: base.rank,
        moved:
            base === last || !base.rank || !last.rank
                ? null
                : base.rank - last.rank,
    };
};

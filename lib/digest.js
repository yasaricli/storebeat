// Utils
import en from '../src/i18n/en.js';
import {
    compareReviews,
    DAY,
    getChanges,
    getComplaints,
    getIdentity,
    getReviews,
    getStores,
    STORE_NAMES,
} from '../src/utils/shortcuts.js';
import { readApps, readDigest, writeDigest } from './db.js';
import { getMovement, SEARCH_DEPTH } from './keywords.js';
import { notify } from './notify.js';

const DAYS = 7;
const MONDAY = 1;
// on the server's clock, which is UTC in Docker: morning in Europe
const SEND_HOUR = 6;
const MAX_MOVES = 5;

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// The last Monday morning up to now
export const getDueDate = (now = new Date()) => {
    const due = new Date(now);

    due.setHours(SEND_HOUR, 0, 0, 0);
    due.setDate(due.getDate() - ((due.getDay() - MONDAY + 7) % 7));

    // Monday, but before the hour
    if (due > now) due.setDate(due.getDate() - 7);

    return due;
};

// What moved in search and in the category charts, the biggest first
const getMoves = (app, now) => {
    const charts = getStores(app).map(({ key, category, chart }) => ({
        name: category ?? 'Category',
        store: key,
        points: chart,
    }));
    const searches = (app.keywords ?? []).flatMap(({ term, ranks }) =>
        Object.entries(ranks).map(([store, points]) => ({
            name: `"${term}"`,
            store,
            points,
        }))
    );
    // not found is further down than anything that is
    const place = (rank) => rank ?? SEARCH_DEPTH.ios + 1;

    return [...charts, ...searches]
        .map((item) => ({ ...item, ...getMovement(item.points, DAYS, now) }))
        .filter(({ rank, from }) => rank !== from)
        .map((item) => ({ ...item, by: place(item.from) - place(item.rank) }))
        .sort((a, b) => Math.abs(b.by) - Math.abs(a.by));
};

// The week of one app: rating, new reviews, the top complaint and what moved
export const buildDigest = (app, now = Date.now()) => {
    const reviews = getReviews([app]);
    const { count, average, before } = compareReviews(reviews, DAYS, now);
    const since = new Date(now - DAYS * DAY).toISOString();
    const complaint = getComplaints(
        reviews.filter((review) => review.date > since)
    ).find((item) => item.category);
    const moves = getMoves(app, now);
    const place = (rank) => (rank ? `#${rank}` : 'not found');

    const ratings = getStores(app).map((store) => {
        const { scoreFrom, scoreTo } = getChanges(store, DAYS, now);
        const was =
            scoreFrom && scoreFrom !== scoreTo
                ? ` (was ${scoreFrom.toFixed(2)})`
                : '';

        return `⭐ ${STORE_NAMES[store.key]}: ${scoreTo ? scoreTo.toFixed(2) : 'no ratings yet'}${was}`;
    });

    return [
        `📊 ${getIdentity(app).name}, last ${DAYS} days`,
        ...ratings,
        [
            `💬 ${plural(count, 'new review')}`,
            count && `${average.toFixed(1)} stars on average`,
            before && `${before.count} the week before`,
        ]
            .filter(Boolean)
            .join(', '),
        complaint &&
            `👎 Top complaint: ${en.categories[complaint.category]} (${plural(complaint.reviews.length, 'review')})`,
        ...moves
            .slice(0, MAX_MOVES)
            .map(
                ({ name, store, rank, from, by }) =>
                    `${by > 0 ? '📈' : '📉'} ${name} on ${STORE_NAMES[store]}: ${place(rank)} (was ${place(from)})`
            ),
        moves.length > MAX_MOVES &&
            `and ${plural(moves.length - MAX_MOVES, 'more move')}`,
    ]
        .filter(Boolean)
        .join('\n');
};

// Once a week, one message per app of yours. A server that was off on Monday
// sends it at its next check
export const sendDigest = async () => {
    const { sentAt } = await readDigest();

    if (sentAt && new Date(sentAt) >= getDueDate()) return;

    // before sending: a week without one is better than the same one every hour
    await writeDigest({ sentAt: new Date().toISOString() });

    // just installed, there is no week to tell about yet
    if (!sentAt) return;

    for (const app of await readApps()) {
        if (!app.competitor) await notify(buildDigest(app));
    }
};

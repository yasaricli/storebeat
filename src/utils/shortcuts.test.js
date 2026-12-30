import assert from 'node:assert/strict';

// Utils
import {
    buildColumns,
    calculateFiveStars,
    compareComplaints,
    compareReviews,
    diffLines,
    fold,
    getBeatAt,
    getChanges,
    getReleases,
    getConsole,
    getReviews,
    getVersionStats,
} from './shortcuts.js';

const now = Date.parse('2026-12-20T00:00:00Z');
const entry = (date, ratings, score) => ({
    date,
    ratings,
    score,
    version: '1',
});
const link = { id: '1' };
const store = {
    ratings: 130,
    score: 4.1,
    updatedAt: '2026-12-18T00:00:00Z',
    history: [
        entry('2026-12-01T00:00:00.000Z', 90, 4),
        entry('2026-12-10T00:00:00.000Z', 100, 4.2),
        entry('2026-12-19T00:00:00.000Z', 130, 4.1),
    ],
};

// compared with the last state before the week began
assert.deepEqual(getChanges(store, 7, now), {
    released: true,
    ratingsAdded: 30,
    listing: [],
    scoreFrom: 4.2,
    scoreTo: 4.1,
});
// tracked for less than a week: compared with the first check; an app without
// ratings has no score
assert.deepEqual(
    getChanges(
        {
            ...store,
            score: null,
            ratings: 0,
            updatedAt: '2026-01-01T00:00:00Z',
            history: [entry('2026-12-19T00:00:00.000Z', 0, null)],
        },
        7,
        now
    ),
    {
        released: false,
        ratingsAdded: 0,
        listing: [],
        scoreFrom: null,
        scoreTo: null,
    }
);

// this week, the week before (its last moment counts there) and older
const on = (day, score) => ({ date: `2026-12-${day}T00:00:00.000Z`, score });
const written = [
    on('19', 5),
    on('18', 4),
    on('13', 1),
    on('10', 2),
    on('01', 5),
];
assert.deepEqual(compareReviews(written, 7, now), {
    count: 2,
    average: 4.5,
    stars: [
        { score: 5, count: 1 },
        { score: 4, count: 1 },
    ],
    before: { count: 2, average: 1.5 },
});
// the week before may be cut off, so nothing is said about it
assert.equal(compareReviews(written.slice(0, 4), 7, now).before, null);
assert.deepEqual(compareReviews([], 7, now), {
    count: 0,
    average: null,
    stars: [],
    before: null,
});

const review = (version, score) => ({
    id: version + score,
    date: '2026-12-01',
    version,
    score,
});
const app = {
    stores: {
        ios: {
            name: 'A',
            link,
            reviews: [review('1.9', 5), review('1.10', 1), review(null, 5)],
        },
        android: { link, reviews: [review('1.10', 2)] },
    },
};
assert.deepEqual(
    getVersionStats(app).map((v) => [v.version, v.average, v.count]),
    [
        ['1.10', 1.5, 2],
        ['1.9', 5, 1],
    ]
);

// picked by hand, cleared by hand, and guessed
const marked = (id, category) => ({
    id,
    date: '2026-12-01',
    score: 1,
    text: 'yavaş',
    ...(category !== undefined && { category }),
});
const filed = getReviews([
    {
        stores: {
            ios: {
                link,
                reviews: [marked('a', 'bug'), marked('b', null), marked('c')],
            },
        },
    },
]);
assert.deepEqual(
    filed.map((r) => [r.category, r.guessed]),
    [
        ['bug', undefined],
        [null, undefined],
        ['speed', true],
    ]
);

// this week next to the week before; nothing is said about that one when a
// store's reviews start later
const bad = (day, category, store = 'ios', score = 1) => ({
    ...on(day, score),
    category,
    store,
});
const complaints = [
    bad('19', 'bug'),
    bad('18', 'bug'),
    bad('17', 'speed'),
    bad('17', 'bug', 'ios', 5),
    bad('10', 'bug'),
    bad('01', null),
];
const moved = (list) =>
    compareComplaints(list, 7, now).map((c) => [
        c.category,
        c.reviews.length,
        c.before,
    ]);
assert.deepEqual(moved(complaints), [
    ['bug', 2, 1],
    ['speed', 1, 0],
]);
assert.deepEqual(moved([...complaints, bad('18', 'speed', 'android')]), [
    ['bug', 2, null],
    ['speed', 2, null],
]);

// 1.10 came out on the 10th; its place is the latest one, the place of 1.9 is
// from before that
const seen = (date, v) => ({ date: `2026-12-${date}`, version: v });
const point = (date, rank) => ({ date: `2026-12-${date}`, rank });
const followed = {
    ...app,
    charts: {
        ios: [point('05', 40), point('11', 30), point('12', null)],
        android: [point('12', 7)],
    },
    stores: {
        ios: {
            ...app.stores.ios,
            version: '1.10',
            history: [seen('04', '1.9'), seen('10', '1.10')],
        },
        android: {
            ...app.stores.android,
            version: '1.10',
            history: [seen('11', '1.10')],
        },
    },
};
assert.deepEqual(
    getReleases(followed).map((v) => [v.version, v.count, v.average, v.places]),
    [
        ['1.10', 2, 1.5, { ios: point('12', null), android: point('12', 7) }],
        ['1.9', 1, 5, { ios: point('05', 40), android: undefined }],
    ]
);
assert.deepEqual(
    getReleases(followed, 'android').map((v) => [v.version, v.count]),
    [['1.10', 1]]
);

assert.equal(
    calculateFiveStars('4.0', { 1: 479, 2: 80, 3: 92, 4: 142, 5: 838 }),
    851
);
assert.equal(calculateFiveStars('4.1', { 1: 0, 2: 0, 3: 0, 4: 9, 5: 1 }), 0);
assert.equal(calculateFiveStars('4.5', { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0 }), 1);

assert.equal(fold(' ÖDEME Işık '), 'odeme isik');
assert.equal(fold('İade'), 'iade');

// first moment, a border and the last moment
const at = (ms, score) => ({ date: new Date(ms).toISOString(), score });
assert.deepEqual(
    buildColumns([at(0, 5), at(50, 1), at(100, 1)], 0, 100, 2).map((c) => [
        c.from,
        c.to,
        c.total,
        c.counts,
    ]),
    [
        [0, 50, 1, { 5: 1 }],
        [50, 100, 2, { 1: 2 }],
    ]
);

// on a dot it's that one, even with another review closer in time; elsewhere
// the nearest in time
const [low, high] = [
    { x: 50, score: 2 },
    { x: 51, score: 5 },
];
assert.equal(
    getBeatAt([low, high], 506, 144, { width: 1000, height: 200 }),
    low
);
assert.equal(
    getBeatAt([low, high], 506, 12, { width: 1000, height: 200 }),
    high
);
assert.equal(
    getBeatAt([low, high], 508, 100, { width: 1000, height: 200 }),
    high
);

assert.deepEqual(diffLines('a\n\nb', 'b\n c '), {
    removed: ['a'],
    added: ['c'],
});

assert.equal(
    getConsole({ store: 'ios', storeId: '7' }).url,
    'https://appstoreconnect.apple.com/apps/7'
);
assert.equal(getConsole({ store: 'android' }).name, 'Play Console');

console.log('shortcuts ok');

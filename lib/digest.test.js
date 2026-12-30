import assert from 'node:assert/strict';

// Utils
import { buildDigest, getDueDate } from './digest.js';

// 28 December 2026 is a Monday; local times, like the server's clock
const due = new Date(2026, 11, 28, 6);
assert.deepEqual(getDueDate(new Date(2026, 11, 28, 6)), due);
assert.deepEqual(getDueDate(new Date(2026, 11, 30, 3)), due);
assert.deepEqual(getDueDate(new Date(2027, 0, 3, 23)), due);
assert.deepEqual(getDueDate(new Date(2027, 0, 4, 5, 59)), due);
assert.deepEqual(getDueDate(new Date(2027, 0, 4, 6)), new Date(2027, 0, 4, 6));

const now = Date.parse('2026-12-28T06:00:00Z');
const day = (number) => `2026-12-${number}T10:00:00.000Z`;
const review = (id, date, score, category) => ({
    id,
    date,
    score,
    category,
    author: 'Ada',
    title: '',
    text: '',
});
const store = (history, reviews) => ({
    ...history.at(-1),
    link: { id: '1' },
    name: 'Hotelio',
    category: 'Travel',
    updatedAt: day(10),
    history,
    reviews,
});
const app = {
    id: 'a',
    stores: {
        ios: store(
            [
                { date: day(10), score: 4.4, ratings: 10 },
                { date: day(26), score: 4.52, ratings: 20 },
            ],
            [
                review('1', day(27), 1, 'bug'),
                review('2', day(26), 2, 'bug'),
                review('3', day(25), 1, null),
                review('4', day(24), 1, null),
                review('5', day(23), 1, null),
                review('6', day(23), 5, 'praise'),
                review('7', day(18), 1, 'price'),
                review('8', day(10), 1, 'price'),
            ]
        ),
        android: store([{ date: day(10), score: null, ratings: 0 }], []),
    },
    charts: {
        ios: [
            { date: day(20), rank: 8 },
            { date: day(27), rank: 12 },
        ],
    },
    keywords: [
        {
            term: 'hotel',
            ranks: {
                ios: [
                    { date: day(20), rank: 9 },
                    { date: day(27), rank: 4 },
                ],
                android: [
                    { date: day(20), rank: 3 },
                    { date: day(27), rank: null },
                ],
            },
        },
        // the same place, and one that has nothing to compare with
        {
            term: 'same',
            ranks: {
                ios: [
                    { date: day(20), rank: 2 },
                    { date: day(27), rank: 2 },
                ],
                android: [{ date: day(27), rank: 2 }],
            },
        },
    ],
};

assert.equal(
    buildDigest(app, now),
    [
        '📊 Hotelio, last 7 days',
        '⭐ App Store: 4.52 (was 4.40)',
        '⭐ Google Play: no ratings yet',
        '💬 6 new reviews, 1.8 stars on average, 1 the week before',
        '👎 Top complaint: Bug (2 reviews)',
        '📉 "hotel" on Google Play: not found (was #3)',
        '📈 "hotel" on App Store: #4 (was #9)',
        '📉 Travel on App Store: #12 (was #8)',
    ].join('\n')
);

// a quiet week of an app that was just added
assert.equal(
    buildDigest(
        { id: 'b', stores: { ios: store([app.stores.ios.history[1]], []) } },
        now
    ),
    '📊 Hotelio, last 7 days\n⭐ App Store: 4.52\n💬 0 new reviews'
);

console.log('digest ok');

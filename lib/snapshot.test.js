import assert from 'node:assert/strict';

// Utils
import { applySnapshot } from './snapshot.js';

const review = (id, date, score = 5) => ({ id, date, score });
const info = { version: '1.0', score: 4.5, ratings: 10, histogram: { 5: 10 } };

const first = applySnapshot(
    undefined,
    { ...info, reviews: [review('a', '2026-01-01')] },
    't1'
);
assert.equal(first.history.length, 1);

// same data: history doesn't grow, and an empty review list or histogram
// doesn't wipe the old one
const same = applySnapshot(
    first,
    { ...info, histogram: null, reviews: [] },
    't2'
);
assert.equal(same.history.length, 1);
assert.equal(same.reviews.length, 1);
assert.deepEqual(same.histogram, { 5: 10 });
assert.equal(same.checkedAt, 't2');

// a new version is logged, an edited review is updated, newest review first
const next = applySnapshot(
    { ...same, error: 'x' },
    {
        ...info,
        version: '1.1',
        reviews: [review('a', '2026-01-01', 1), review('b', '2026-02-01')],
    },
    't3'
);
assert.deepEqual(
    next.history.map((h) => h.version),
    ['1.0', '1.1']
);
assert.deepEqual(
    next.reviews.map((r) => [r.id, r.score]),
    [
        ['b', 5],
        ['a', 1],
    ]
);
assert.equal(next.error, null);

// a category and note survive a refresh, also when the review is past the limit
const marked = {
    ...next,
    reviews: [{ ...review('a', '2026-01-01', 1), category: 'bug', note: 'n' }],
};
const many = Array.from({ length: 600 }, (_, i) =>
    review(`m${i}`, '2026-03-01')
);
const after = applySnapshot(
    marked,
    { ...info, reviews: [review('a', '2026-01-01', 2), ...many] },
    't4'
);
assert.equal(after.reviews.length, 501);
assert.deepEqual(after.reviews.at(-1), {
    ...review('a', '2026-01-01', 2),
    category: 'bug',
    note: 'n',
});

// the store page: changes are kept with what was there before
const page = {
    ...info,
    reviews: [],
    name: 'App',
    description: 'Old',
    screenshots: ['1'],
};
const old = applySnapshot(first, page, 't5');
assert.deepEqual(old.changes, []);
const renamed = applySnapshot(
    old,
    { ...page, description: 'New', screenshots: ['2'] },
    't6'
);
assert.deepEqual(renamed.changes, [
    { date: 't6', field: 'description', from: 'Old', to: 'New' },
    { date: 't6', field: 'screenshots' },
]);
assert.equal(
    applySnapshot(
        renamed,
        { ...page, description: 'New', screenshots: ['2'] },
        't7'
    ).changes.length,
    2
);

console.log('snapshot ok');

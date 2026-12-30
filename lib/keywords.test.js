import assert from 'node:assert/strict';

// Utils
import { addPoint, getMovement, getRank, parseKeyword } from './keywords.js';

assert.equal(parseKeyword('  hotel   deals '), 'hotel deals');
for (const bad of ['', '  ', null, 5, 'x'.repeat(61)]) {
    assert.equal(parseKeyword(bad), null);
}

assert.equal(getRank(['a', 'b'], 'b'), 2);
assert.equal(getRank(['a', 'b'], 'c'), null);

// the same day is replaced, the next one added
let points = addPoint(undefined, 9, '2026-12-01T08:00:00.000Z');
points = addPoint(points, 8, '2026-12-01T20:00:00.000Z');
points = addPoint(points, 5, '2026-12-09T08:00:00.000Z');
assert.deepEqual(
    points.map((p) => p.rank),
    [8, 5]
);

const now = Date.parse('2026-12-10T08:00:00Z');
assert.deepEqual(getMovement(points, 7, now), {
    rank: 5,
    from: 8,
    moved: 3,
});
assert.deepEqual(getMovement(points, 1, now), {
    rank: 5,
    from: 5,
    moved: null,
});
assert.deepEqual(
    getMovement(addPoint(points, null, '2026-12-10T07:00:00.000Z'), 7, now),
    { rank: null, from: 8, moved: null }
);
assert.equal(getMovement([], 7), null);
assert.equal(getMovement(undefined, 7), null);

console.log('keywords ok');

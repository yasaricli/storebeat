import assert from 'node:assert/strict';

// Utils
import { moveBox, orderBoxes } from './layout.js';

assert.deepEqual(orderBoxes(['a', 'b', 'c']), ['a', 'b', 'c']);
assert.deepEqual(orderBoxes(['a', 'b', 'c'], ['c', 'a', 'b']), ['c', 'a', 'b']);
assert.deepEqual(orderBoxes(['a', 'new', 'b'], ['b', 'gone', 'a']), [
    'b',
    'new',
    'a',
]);

assert.deepEqual(moveBox(['a', 'b', 'c'], 'a', 2), ['b', 'c', 'a']);
assert.deepEqual(moveBox(['a', 'b', 'c'], 'c', 0), ['c', 'a', 'b']);
assert.deepEqual(moveBox(['a', 'b', 'c'], 'b', 1), ['a', 'b', 'c']);

console.log('layout ok');

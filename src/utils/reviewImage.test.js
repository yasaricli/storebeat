import assert from 'node:assert/strict';

// Utils
import { cutLine, wrapLines } from './reviewImage.js';

const wrap = (text) => wrapLines(text, (line) => [...line].length <= 8);

assert.deepEqual(wrap('one two three'), ['one two', 'three']);
assert.deepEqual(wrap('a\n\nb'), ['a', '', 'b']);
// too long for a line, and an emoji stays whole
assert.deepEqual(wrap('so aaaaaaaaaa b'), ['so', 'aaaaaaaa', 'aa b']);
assert.deepEqual(wrap('aaaaaaa😀😀'), ['aaaaaaa😀', '😀']);

assert.equal(
    cutLine('short', (line) => line.length <= 8),
    'short'
);
assert.equal(
    cutLine('one two three', (line) => line.length <= 8),
    'one two…'
);

console.log('review image ok');

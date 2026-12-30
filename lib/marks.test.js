import assert from 'node:assert/strict';

// Utils
import { MAX_NOTE, parseMark } from './marks.js';

// only what was sent is changed, so a note doesn't clear the category
assert.deepEqual(parseMark({ note: ' call back ' }), { note: 'call back' });
assert.deepEqual(parseMark({ category: 'bug', score: 5 }), { category: 'bug' });
assert.deepEqual(parseMark({ category: null, note: '  ' }), {
    category: null,
    note: null,
});

assert.deepEqual(parseMark({ handled: false }), { handled: false });

assert.equal(parseMark({}), null);
assert.equal(parseMark({ handled: 'yes' }), null);
assert.equal(parseMark({ category: 'nope' }), null);
assert.equal(parseMark({ note: 5 }), null);
assert.equal(parseMark({ note: 'x'.repeat(MAX_NOTE + 1) }), null);

console.log('marks ok');

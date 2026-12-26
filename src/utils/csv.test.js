import assert from 'node:assert/strict';

// Utils
import { toCsv } from './csv.js';

assert.equal(
    toCsv([
        ['a', 'b'],
        [5, null],
    ]),
    '\uFEFF"a","b"\r\n"5",""'
);
assert.equal(toCsv([['say "hi", ok\nbye']]), '\uFEFF"say ""hi"", ok\nbye"');
assert.equal(
    toCsv([['=HYPERLINK(1)', '-1', '@x']]),
    `\uFEFF"'=HYPERLINK(1)","'-1","'@x"`
);

console.log('csv ok');

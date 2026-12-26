import assert from 'node:assert/strict';

// Utils
import { LANGS, pickLang } from './index.js';

// every language has the same texts, and the same ones take values
const shape = (o) =>
    Object.fromEntries(
        Object.entries(o).map(([k, v]) => [
            k,
            typeof v === 'object' ? shape(v) : typeof v,
        ])
    );
assert.deepEqual(shape(LANGS.tr.t), shape(LANGS.en.t));
assert.deepEqual(shape(LANGS.de.t), shape(LANGS.en.t));

assert.equal(pickLang(['fr-FR', 'de-AT', 'en']), 'de');
assert.equal(pickLang(['TR']), 'tr');
assert.equal(pickLang(['fr']), 'en');
assert.equal(pickLang([]), 'en');

assert.equal(LANGS.tr.formatScore(3.5), '3,5');
assert.equal(LANGS.en.formatScore(null), '–');
assert.equal(LANGS.tr.formatPercent(0.35), '%35');
assert.equal(LANGS.en.formatSigned(42), '+42');
assert.equal(LANGS.tr.timeAgo(Date.now()), 'az önce');
assert.equal(LANGS.de.errorText('no such code'), LANGS.de.t.errors.unknown);

console.log('i18n ok');

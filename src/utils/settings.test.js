import assert from 'node:assert/strict';

// Utils
import { LANGS } from '../i18n/index.js';
import { getFields, getSettings, SETTINGS } from './settings.js';

assert.deepEqual(getSettings(SETTINGS.changes), { days: '7' });
assert.deepEqual(
    getSettings(SETTINGS.attention, { days: '90', show: 'gone' }),
    { show: 'bad', days: '90', limit: '5', version: 'all' }
);

// only versions with reviews in the chosen period and store; a saved one that
// isn't there means all
const ago = (days) => new Date(Date.now() - days * 864e5).toISOString();
const reviews = [
    { version: '1.9', store: 'ios', date: ago(1) },
    { version: '1.10', store: 'android', date: ago(2) },
    { version: null, store: 'android', date: ago(2) },
    { version: '1.0', store: 'ios', date: ago(60) },
];
const versions = (kind, saved) => getFields(kind, saved, reviews).version[1];
assert.deepEqual(versions('attention'), ['all', '1.10', '1.9']);
assert.deepEqual(versions('attention', { days: '90' }), [
    'all',
    '1.10',
    '1.9',
    '1.0',
]);
assert.deepEqual(versions('pulse', { store: 'ios', period: 'all' }), [
    'all',
    '1.9',
    '1.0',
]);
assert.equal(
    getSettings(getFields('attention', {}, reviews), { version: '1.9' })
        .version,
    '1.9'
);
assert.equal(
    getSettings(getFields('attention', {}, reviews), { version: '1.0' })
        .version,
    'all'
);
assert.equal(getFields('changes'), SETTINGS.changes);

// every setting and choice has a name in every language
for (const { t } of Object.values(LANGS)) {
    for (const fields of Object.values(SETTINGS)) {
        for (const [key, [start, choices]] of Object.entries(fields)) {
            // not in the settings panel
            if (key === 'version') continue;
            assert.ok(choices.includes(start));
            assert.ok(t.settings.names[key], key);
            const texts = t.settings.choices[key];
            for (const c of choices) {
                assert.ok(
                    typeof texts === 'function' ? texts(Number(c)) : texts[c],
                    `${key} ${c}`
                );
            }
        }
    }
}

console.log('settings ok');

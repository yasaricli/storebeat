import assert from 'node:assert/strict';

// Utils
import { COUNTRIES, parseLink } from './links.js';

const ios = { store: 'ios', id: '6739259858', country: 'tr' };
const android = { store: 'android', id: 'com.example.app', country: 'tr' };

assert.deepEqual(
    parseLink('https://apps.apple.com/tr/app/example/id6739259858?l=tr'),
    ios
);
assert.deepEqual(parseLink(' https://apps.apple.com/app/id6739259858 '), {
    ...ios,
    country: undefined,
});
assert.deepEqual(
    parseLink('https://apps.apple.com/us/app/example/id6739259858'),
    { ...ios, country: 'us' }
);
assert.deepEqual(
    parseLink('https://play.google.com/store/apps/details?id=com.example.app'),
    { ...android, country: undefined }
);
assert.deepEqual(
    parseLink(
        'https://play.google.com/store/apps/details?id=com.example.app&hl=en&gl=US'
    ),
    { ...android, country: 'us' }
);
assert.ok(COUNTRIES.includes('tr') && COUNTRIES.includes('us'));

assert.equal(
    parseLink('https://apps.apple.com/tr/developer/example/id1784494897x'),
    null
);
assert.equal(
    parseLink('https://play.google.com/store/apps/details?id=../x'),
    null
);
assert.equal(
    parseLink('https://evil.example/store/apps/details?id=com.example.app'),
    null
);
assert.equal(parseLink('com.example.app'), null);
assert.equal(parseLink(undefined), null);

console.log('links ok');

import assert from 'node:assert/strict';

// Utils
import { getNewer } from './update.js';

assert.equal(getNewer('v0.8.0', '0.7.0'), '0.8.0');
assert.equal(getNewer('v0.10.0', '0.9.0'), '0.10.0');
assert.equal(getNewer('v0.7.0', '0.7.0'), null);
assert.equal(getNewer('v0.6.9', '0.7.0'), null);
for (const bad of [undefined, '', 'latest', 'v1.0.0-beta.1']) {
    assert.equal(getNewer(bad, '0.7.0'), null);
}

console.log('update ok');

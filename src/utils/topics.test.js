import assert from 'node:assert/strict';

// Utils
import { getTopics } from './topics.js';

const say = (...texts) =>
    getTopics(
        texts.map((text, id) => ({ id, text })),
        ['Daybook']
    ).map((topic) => [topic.word, topic.reviews.length]);

// forms of a word count together, common words and the app's name don't
assert.deepEqual(
    say('The refund never came', 'Daybook refund refund!', 'refunds please'),
    [['refund', 3]]
);
assert.deepEqual(say('Ödeme hatası var', 'ödemeyi almıyor', 'Ödeme çok kötü'), [
    ['ödeme', 3],
]);
assert.deepEqual(say('uygulamadan attı', 'uygulamayı açtım'), []);
assert.deepEqual(say('ödemeyeceklerini', 'ödeme'), [['ödeme', 2]]);
// one review alone is not a topic
assert.deepEqual(say('crash'), []);
assert.deepEqual(getTopics([]), []);

console.log('topics ok');

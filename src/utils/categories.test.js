import assert from 'node:assert/strict';

// Utils
import { guessCategory } from './categories.js';
import { fold } from './shortcuts.js';

const of = (text, score = 1) => guessCategory(fold(text), score);

assert.equal(of('Uygulama ÇOK YAVAŞ, sürekli donuyor'), 'speed');
assert.equal(of('Filtreler çalışmıyor'), 'bug');
assert.equal(of('Paramı iade etmediler'), 'price');
assert.equal(of('Müşteri hizmetlerine ulaşamıyorum'), 'support');
assert.equal(of('Karanlık tema eklenmeli', 3), 'request');
assert.equal(of('So slow, it freezes all the time'), 'speed');
assert.equal(of('Crashes on start, error every time'), 'bug');
assert.equal(of('Die App ist langsam und ruckelt'), 'speed');
assert.equal(of('Funktioniert nicht, nur Fehler'), 'bug');

// worthless, not about money
assert.equal(of('Beş para etmez'), null);
assert.equal(of('Berbat'), null);
assert.equal(of(''), null);

// praise needs a good score, and at 4 stars a complaint counts more
assert.equal(of('Harika, çok hızlı', 5), 'praise');
assert.equal(of('Harika uygulama!', 1), null);
assert.equal(of('Güzel ama yavaş', 4), 'speed');

console.log('categories ok');

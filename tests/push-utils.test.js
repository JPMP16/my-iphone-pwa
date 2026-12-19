const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeFrequency,
  normalizeWords,
  chooseWordOfTheDay,
  buildNotificationPayload,
  isNotificationDue
} = require('../lib/push-utils');

test('normalizeFrequency accepts supported intervals and rejects invalid values', () => {
  assert.equal(normalizeFrequency(0), 0);
  assert.equal(normalizeFrequency(1), 1);
  assert.equal(normalizeFrequency('7'), 7);
  assert.equal(normalizeFrequency(30), 30);
  assert.equal(normalizeFrequency(-1), null);
  assert.equal(normalizeFrequency(1.5), null);
  assert.equal(normalizeFrequency(366), null);
  assert.equal(normalizeFrequency('salita'), null);
  assert.equal(normalizeFrequency(null), null);
  assert.equal(normalizeFrequency(undefined), null);
  assert.equal(normalizeFrequency(''), null);
});

test('normalizeWords removes invalid and duplicate entries', () => {
  const words = normalizeWords([
    { salita: ' bahay ', kahulugan: ' Isang tirahan. ', antas: 2 },
    { salita: 'bahay', kahulugan: 'Duplicado.', antas: 8 },
    { salita: 'aso', kahulugan: 'Isang hayop.', antas: 99 },
    { salita: '', kahulugan: 'Wala.' },
    null
  ]);
  assert.deepEqual(words, [
    { salita: 'bahay', kahulugan: 'Isang tirahan.', antas: 2 },
    { salita: 'aso', kahulugan: 'Isang hayop.', antas: 8 }
  ]);
});

test('chooseWordOfTheDay selects randomly only from the lowest levels', () => {
  const words = [
    { salita: 'mataas', kahulugan: 'Mataas.', antas: 5 },
    { salita: 'una', kahulugan: 'Una.', antas: 1 },
    { salita: 'ikawa', kahulugan: 'Ikalawa.', antas: 1 }
  ];
  assert.equal(chooseWordOfTheDay(words, () => 0).salita, 'una');
  assert.equal(chooseWordOfTheDay(words, () => 0.99).salita, 'ikawa');
  assert.equal(chooseWordOfTheDay([], () => 0), null);
});

test('buildNotificationPayload includes the Tagalog word, description, and flashcard link', () => {
  const payload = buildNotificationPayload({ salita: 'bahay', kahulugan: 'Isang tirahan.' }, '2026-12-18');
  assert.equal(payload.title, 'Salita ng Araw');
  assert.equal(payload.body, 'bahay: Isang tirahan.');
  assert.equal(payload.data.word, 'bahay');
  assert.equal(payload.data.url, '?card=bahay');
  assert.equal(payload.tag, 'salita-ng-araw-2026-12-18');
});

test('isNotificationDue respects disabled and per-device intervals', () => {
  const today = new Date('2026-12-18T12:00:00Z');
  assert.equal(isNotificationDue({ frequency: 0 }, today), false);
  assert.equal(isNotificationDue({ frequency: 1 }, today), true);
  assert.equal(isNotificationDue({ frequency: 1, lastSentDate: '2026-12-18' }, today), false);
  assert.equal(isNotificationDue({ frequency: 1, lastSentDate: '2026-12-17' }, today), true);
  assert.equal(isNotificationDue({ frequency: 2, lastSentDate: '2026-12-17' }, today), false);
  assert.equal(isNotificationDue({ frequency: 2, lastSentDate: '2026-12-16' }, today), true);
});

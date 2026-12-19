const test = require('node:test');
const assert = require('node:assert/strict');
const {
  DEFAULT_SPEECH_VOICE,
  normalizeSpeechText,
  isValidSpeechText,
  buildSpeechSSML
} = require('../lib/speech-utils');

test('normalizeSpeechText trims and collapses whitespace', () => {
  assert.equal(normalizeSpeechText('  Kumain ka na?\n'), 'Kumain ka na?');
  assert.equal(normalizeSpeechText(null), '');
  assert.equal(isValidSpeechText('bahay'), true);
  assert.equal(isValidSpeechText(''), false);
  assert.equal(isValidSpeechText('a'.repeat(501)), false);
});

test('buildSpeechSSML uses Filipino and escapes text', () => {
  const ssml = buildSpeechSSML('Kumain & uminom <ngayon>');
  assert.match(ssml, /xml:lang="fil-PH"/);
  assert.match(ssml, new RegExp(DEFAULT_SPEECH_VOICE));
  assert.match(ssml, /Kumain &amp; uminom &lt;ngayon&gt;/);
  assert.doesNotMatch(ssml, /<ngayon>/);
});

test('buildSpeechSSML rejects unsafe voice configuration', () => {
  const ssml = buildSpeechSSML('Hello', 'bad\" voice');
  assert.match(ssml, new RegExp(DEFAULT_SPEECH_VOICE));
  assert.doesNotMatch(ssml, /bad/);
});

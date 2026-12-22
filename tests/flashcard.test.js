const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const app = fs.readFileSync(require.resolve('../app.js'), 'utf8');

test('flashcard learned controls are removed and collection owns quiz progress', () => {
  assert.doesNotMatch(html, /id="nalalaman"/);
  assert.doesNotMatch(html, /id="alam"/);
  assert.match(html, /id="collection-progress"/);
  assert.doesNotMatch(app, /nalalamanCount|alamButton|markLearned|saveLearned/);
  const collectionRender = app.slice(app.indexOf('function renderCollection'), app.indexOf('function renderGrammar'));
  assert.match(collectionRender, /collectionProgress\.textContent/);
  assert.match(collectionRender, /getCollectionLevel\(word\) > 0/);
  assert.doesNotMatch(collectionRender, /nalalaman/);
});

test('flashcard borders and dictionary links use the current word and lesson content', () => {
  assert.match(app, /harap\.className = `kard-mukha kard-harap kard-nivel/);
  assert.match(app, /likod\.className = `kard-mukha kard-likod kard-nivel/);
  assert.match(app, /renderClickableText\(summaryText, lesson\.buod\)/);
  assert.match(app, /renderClickableText\(wordTitle, capitalize\(word\.salita\)\)/);
  assert.match(app, /renderClickableText\(wordDefinition, word\.kahulugan\)/);
  assert.match(app, /\\p\{L\}/);
});

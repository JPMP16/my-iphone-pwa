const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const app = fs.readFileSync(require.resolve('../app.js'), 'utf8');

test('dictionary loads offline data and provides translation and previous-section controls', () => {
  assert.match(html, /dictionary-data\.js/);
  assert.match(html, /Bumalik sa Nakaraan/);
  assert.match(app, /offlineDictionaryMatches\(query\)/);
  assert.match(app, /Isalin sa Ingles/);
  assert.match(app, /Ipakita ang Kahulugan/);
  assert.match(app, /restoreDictionaryReturn/);
  assert.match(app, /switchView\(state\.view, true\)/);
});

test('offline dictionary results are checked before network search', () => {
  const search = app.slice(app.indexOf('async function performDictionarySearch'), app.indexOf('function renderDictionaryResults'));
  assert.ok(search.indexOf('offlineDictionaryMatches(query)') < search.indexOf('fetch('));
});

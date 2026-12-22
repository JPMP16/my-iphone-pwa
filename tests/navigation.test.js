const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const app = fs.readFileSync(require.resolve('../app.js'), 'utf8');

test('section navigation uses one dropdown instead of a tab row', () => {
  const menu = html.match(/<select id="section-menu"[\s\S]*?<\/select>/);
  assert.ok(menu);
  const values = [...menu[0].matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(values, [
    'cards',
    'test',
    'profiles',
    'dictionary',
    'grammar',
    'reports',
    'collection',
    'notifications'
  ]);
  assert.doesNotMatch(html, /id="tab-/);
  assert.doesNotMatch(html, /class="tabs"/);
  assert.match(app, /sectionMenu\.addEventListener\('change'/);
  assert.doesNotMatch(app, /\btabCards\b|\btabTest\b|\btabGrammar\b/);
});

test('grammar view includes a level filter', () => {
  assert.match(html, /<select id="grammar-level"/);
  for (const level of ['batayan', 'katamtaman', 'mabigat']) {
    assert.match(html, new RegExp(`<option value="${level}">`));
  }
  assert.match(app, /grammarLevel\.addEventListener\('change', renderGrammar\)/);
});

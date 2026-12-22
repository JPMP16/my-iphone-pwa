const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function loadGrammar() {
  const context = {};
  vm.createContext(context);
  const source = fs.readFileSync(require.resolve('../grammar.js'), 'utf8');
  vm.runInContext(`${source}\nthis.lessons = MGA_ARALIN; this.sources = MGA_SANGGUNIAN;`, context);
  return context;
}

test('grammar library contains complete beginner lessons and sources', () => {
  const { lessons, sources } = loadGrammar();
  assert.equal(lessons.length, 17);
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
  lessons.forEach(lesson => {
    assert.ok(lesson.titulo);
    assert.ok(lesson.buod);
    assert.ok(lesson.paliwanag.length > 0);
    assert.ok(lesson.diyagram.length > 0);
    assert.ok(lesson.halimbawa.length > 0);
    lesson.diyagram.forEach(step => {
      assert.ok(step.teksto);
      assert.ok(step.label);
    });
  });
  assert.ok(sources.length >= 3);
  sources.forEach(source => {
    assert.ok(source.label);
    assert.match(source.url, /^https:\/\//);
  });
});

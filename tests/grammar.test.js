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

test('grammar library contains 50 complete lessons across three levels and sources', () => {
  const { lessons, sources } = loadGrammar();
  assert.equal(lessons.length, 50);
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
  const levels = new Set(lessons.map(lesson => lesson.antas));
  assert.deepEqual([...levels].sort(), ['batayan', 'katamtaman', 'mabigat']);
  assert.deepEqual([...new Set(lessons.map(lesson => lesson.antas))], ['batayan', 'katamtaman', 'mabigat']);
  assert.equal(lessons[0].id, 'ayus-ng-pangungusap');
  assert.equal(lessons[lessons.length - 1].id, 'paksa-at-komento');
  lessons.forEach(lesson => {
    assert.ok(levels.has(lesson.antas));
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

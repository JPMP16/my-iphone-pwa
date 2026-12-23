const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function loadData() {
  const context = {};
  vm.createContext(context);
  for (const file of ['words.js', 'grammar.js', 'dictionary-data.js']) {
    vm.runInContext(fs.readFileSync(require.resolve(`../${file}`), 'utf8'), context, { filename: file });
  }
  vm.runInContext(`
    this.words = MGA_SALITA;
    this.lessons = MGA_ARALIN;
    this.entries = MGA_DIKSIYONARYO;
    this.forms = MGA_DIKSIYONARYO_FORMS;
    this.metadata = MGA_DIKSIYONARYO_METADATA;
    this.sources = MGA_DIKSIYONARYO_SOURCES;
  `, context);
  return JSON.parse(JSON.stringify(context));
}

function expectedForms(words, lessons) {
  const forms = new Set();
  const texts = [];
  for (const word of words) texts.push(word.kahulugan, word.halimbawa);
  for (const lesson of lessons) {
    texts.push(lesson.buod, ...lesson.paliwanag, ...lesson.diyagram.map(step => step.teksto), ...lesson.halimbawa);
  }
  for (const text of texts) {
    for (const part of String(text || '').split(/(\s+)/)) {
      if (!part || /^\s+$/.test(part)) continue;
      const lookup = part.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
      if (lookup) forms.add(normalize(lookup));
    }
  }
  for (const word of words) forms.add(normalize(word.salita));
  return forms;
}

test('offline dictionary maps every clickable form to an existing base entry', () => {
  const { words, lessons, entries, forms, metadata } = loadData();
  const expected = expectedForms(words, lessons);
  for (const form of expected) {
    assert.ok(forms[form], `missing form: ${form}`);
    assert.ok(entries[forms[form]], `missing base entry for: ${form}`);
  }
  assert.equal(Object.keys(forms).length, metadata.forms);
  assert.equal(Object.keys(entries).length, metadata.entries);
});

test('offline entries have English meanings and preserve all flashcard definitions', () => {
  const { words, entries, sources } = loadData();
  for (const [key, entry] of Object.entries(entries)) {
    assert.ok(entry.salita, key);
    assert.ok(entry.english, `missing English meaning: ${key}`);
  }
  for (const word of words) {
    const entry = entries[normalize(word.salita)];
    assert.ok(entry, word.salita);
    assert.equal(entry.kahulugan, word.kahulugan, word.salita);
    assert.ok(entry.english, word.salita);
  }
  assert.ok(sources.length >= 2);
});

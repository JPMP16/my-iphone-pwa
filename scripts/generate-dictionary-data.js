const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const tagalogPath = process.argv[2] || '/tmp/tgl_dictionary.json';
const englishPath = process.argv[3] || '/tmp/tagalog-words.csv';
const outputPath = process.argv[4] || path.join(root, 'dictionary-data.js');

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ',') {
      row.push(field);
      field = '';
    } else if (character === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (character !== '\r') {
      field += character;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const headers = (rows.shift() || []).map(header => header.replace(/^\uFEFF/, ''));
  return rows.filter(values => values.some(Boolean)).map(values => Object.fromEntries(headers.map((header, index) => [header, values[index] || ''])));
}

function loadAppData() {
  const context = {};
  vm.createContext(context);
  for (const file of ['words.js', 'grammar.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
  }
  vm.runInContext('this.words = MGA_SALITA; this.lessons = MGA_ARALIN;', context);
  return JSON.parse(JSON.stringify({ words: context.words, lessons: context.lessons }));
}

const { words, lessons } = loadAppData();
const dictionary = JSON.parse(fs.readFileSync(tagalogPath, 'utf8'));
const englishRows = parseCsv(fs.readFileSync(englishPath, 'utf8'));
const flashByKey = new Map(words.map(word => [normalize(word.salita), word]));
const tagalogByKey = new Map(words.map(word => [normalize(word.salita), word.kahulugan || '']));
const dictionaryByKey = new Map();
const inflectionByKey = new Map();
for (const entry of dictionary) {
  const key = normalize(entry.word);
  if (!key) continue;
  if (!dictionaryByKey.has(key)) dictionaryByKey.set(key, []);
  dictionaryByKey.get(key).push(entry);
  for (const attribute of entry.attributes || []) {
    for (const inflection of attribute.inflections || []) {
      const inflectionKey = normalize(inflection);
      if (!inflectionKey) continue;
      if (!inflectionByKey.has(inflectionKey)) inflectionByKey.set(inflectionKey, new Set());
      inflectionByKey.get(inflectionKey).add(key);
    }
  }
}
const englishByKey = new Map();
for (const row of englishRows) {
  const key = normalize(row.term);
  if (!key || !row.english) continue;
  if (!englishByKey.has(key)) englishByKey.set(key, []);
  englishByKey.get(key).push(row);
}
const known = new Set([...dictionaryByKey.keys(), ...englishByKey.keys(), ...flashByKey.keys()]);
const specialBases = {
  "aking": "ako",
  "akong": "ako",
  "aming": "ami",
  "namin": "ami",
  "natin": "tayo",
  "nating": "tayo",
  "inyong": "inyo",
  "niyang": "niya",
  "niyo": "iyo",
  "nila": "sila",
  "isat": "isa",
  "dinrin": "din",
  "kaming": "kami"
};
const suffixes = ['nang', 'man', 'din', 'rin', 'ng', 'na', 'niya', 'namin', 'natin', 'ninyo', 'nila', 'niyo', 'ko', 'mo', 'ta'];
const prefixes = ['ipinang', 'ipinag', 'makapag', 'pinag', 'ipang', 'ipag', 'pagka', 'maka', 'ikina', 'pag', 'mag', 'nag', 'mang', 'nam', 'man', 'ma', 'na', 'ka'];

function transformations(key) {
  const values = new Set([key]);
  let current = [key];
  for (let round = 0; round < 2; round += 1) {
    const next = [];
    for (const value of current) {
      for (const suffix of suffixes) {
        if (value.endsWith(suffix) && value.length > suffix.length + 1) {
          next.push(value.slice(0, -suffix.length));
        }
      }
      for (const prefix of prefixes) {
        if (value.startsWith(prefix) && value.length > prefix.length + 1) {
          next.push(value.slice(prefix.length));
        }
      }
    }
    for (const value of next) values.add(value);
    current = next;
  }
  if (specialBases[key]) values.add(specialBases[key]);
  return [...values];
}

function baseScore(key) {
  return (flashByKey.has(key) ? 400 : 0) +
    (englishByKey.has(key) ? 200 : 0) +
    (dictionaryByKey.has(key) ? 100 : 0) +
    (tagalogByKey.has(key) ? 50 : 0);
}

function chooseBase(values) {
  return [...new Set(Array.from(values).filter(Boolean))].sort((left, right) =>
    baseScore(right) - baseScore(left) || left.length - right.length || left.localeCompare(right)
  )[0] || null;
}

const formLabels = new Map();
const texts = [];
for (const word of words) texts.push(word.kahulugan, word.halimbawa);
for (const lesson of lessons) {
  texts.push(lesson.buod, ...lesson.paliwanag, ...lesson.diyagram.map(step => step.teksto), ...lesson.halimbawa);
}
for (const text of texts) {
  for (const part of String(text || '').split(/(\s+)/)) {
    if (!part || /^\s+$/.test(part)) continue;
    const lookup = part.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    if (lookup) {
      const key = normalize(lookup);
      if (key && !formLabels.has(key)) formLabels.set(key, lookup);
    }
  }
}
for (const [key, word] of flashByKey) {
  if (!formLabels.has(key)) formLabels.set(key, word.salita);
}
const formMap = new Map();
const baseKeys = new Set();
for (const key of formLabels.keys()) {
  let base = key;
  if (!flashByKey.has(key)) {
    if (inflectionByKey.has(key)) {
      base = chooseBase(inflectionByKey.get(key)) || key;
    } else if (!known.has(key)) {
      base = chooseBase(transformations(key).filter(candidate => known.has(candidate))) || key;
    }
  }
  formMap.set(key, base);
  baseKeys.add(base);
}
for (const key of flashByKey.keys()) {
  if (!formMap.has(key)) formMap.set(key, key);
  baseKeys.add(key);
}
const grammarDefinitionByKey = new Map();
const grammarStopwords = new Set(['a', 'i', 'at']);
for (const lesson of lessons) {
  for (const part of lesson.titulo.split(/(\s+)/)) {
    const key = normalize(part);
    if (key && !grammarStopwords.has(key) && normalize(lesson.buod).includes(key) && !grammarDefinitionByKey.has(key)) {
      grammarDefinitionByKey.set(key, lesson.buod);
    }
  }
  for (const text of lesson.paliwanag) {
    const subject = text.match(/^(?:Ang|Ginagamit ang)\s+["“]([^"”]+)["”]/);
    if (!subject) continue;
    const subjectKey = normalize(subject[1]);
    for (const match of text.matchAll(/["“]([^"”]+)["”]/g)) {
      const key = normalize(match[1]);
      if (key === subjectKey && !grammarDefinitionByKey.has(key)) grammarDefinitionByKey.set(key, text);
    }
  }
}
for (const [formKey, baseKey] of formMap) {
  const definition = grammarDefinitionByKey.get(formKey);
  if (definition && !grammarDefinitionByKey.has(baseKey)) grammarDefinitionByKey.set(baseKey, definition);
}

function findTagalogDefinition(baseKey, englishMeaning) {
  if (tagalogByKey.has(baseKey)) return tagalogByKey.get(baseKey);
  const queue = [baseKey];
  const seen = new Set();
  while (queue.length) {
    const key = queue.shift();
    if (seen.has(key)) continue;
    seen.add(key);
    for (const entry of dictionaryByKey.get(key) || []) {
      for (const attribute of entry.attributes || []) {
        for (const synonym of attribute.similar || []) {
          const synonymKey = normalize(synonym);
          if (tagalogByKey.has(synonymKey)) return tagalogByKey.get(synonymKey);
          if (dictionaryByKey.has(synonymKey) && !seen.has(synonymKey)) queue.push(synonymKey);
        }
      }
    }
  }
  const normalizedEnglish = normalizeEnglish(englishMeaning);
  if (normalizedEnglish && flashEnglishDefinitions.has(normalizedEnglish)) {
    return flashEnglishDefinitions.get(normalizedEnglish);
  }
  return '';
}

function englishScore(row, flash, entries) {
  let score = 0;
  const part = String(row.part_of_speech || '').toLowerCase();
  if (flash) {
    const category = String(flash.kategorya || '').toLowerCase();
    if (category.includes('pandiwa') && part === 'verb') score += 8;
    if (category.includes('pang-uri') && part === 'adjective') score += 8;
    if (category.includes('panghalip') && part === 'pronoun') score += 8;
    if (!category.includes('pandiwa') && !category.includes('pang-uri') && part === 'noun') score += 3;
  }
  const dictionaryPart = entries[0]?.attributes?.[0]?.pos;
  if ((dictionaryPart === 'n.' && part === 'noun') ||
      (dictionaryPart === 'v.' && part === 'verb') ||
      (dictionaryPart === 'adj.' && part === 'adjective') ||
      (dictionaryPart === 'adv.' && part === 'adverb')) score += 4;
  if (row.english.length < 60) score += 2;
  return score - row.english.length / 1000;
}

function cleanEnglish(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(n|v|adj|adv)\.\s*/i, '');
}

function normalizeEnglish(value) {
  return cleanEnglish(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function flashPart(flash) {
  const category = String(flash?.kategorya || '').toLowerCase();
  if (category.includes('pandiwa')) return 'v';
  if (category.includes('pang-uri')) return 'adj';
  if (category.includes('panghalip')) return 'pron';
  if (category.includes('pang-ukol')) return 'prep';
  if (category.includes('pangatnig')) return 'conj';
  if (category.includes('pang-abay')) return 'adv';
  return '';
}

function attributeMatches(attribute, part) {
  if (!part) return true;
  const position = String(attribute.pos || '').toLowerCase();
  if (part === 'v') return position.startsWith('v');
  if (part === 'adj') return position.startsWith('adj');
  if (part === 'pron') return position.startsWith('pron');
  if (part === 'prep') return position.startsWith('prep');
  if (part === 'conj') return position.startsWith('conj');
  if (part === 'adv') return position.startsWith('adv');
  return true;
}

function chooseEnglish(baseKey, flash, entries) {
  const dictionaryChoices = entries.flatMap(entry => (entry.attributes || []).filter(attribute => attribute.definition));
  if (dictionaryChoices.length) {
    const part = flashPart(flash);
    const choice = dictionaryChoices.find(attribute => attributeMatches(attribute, part)) || dictionaryChoices[0];
    const source = choice.sources?.[0] || `https://tagalog.pinoydictionary.com/word/${encodeURIComponent(entries[0].word)}/`;
    return { meaning: cleanEnglish(choice.definition), source, label: 'Pinoy Dictionary' };
  }
  const rows = englishByKey.get(baseKey) || [];
  if (rows.length) {
    const row = [...rows].sort((left, right) => englishScore(right, flash, entries) - englishScore(left, flash, entries))[0];
    return { meaning: cleanEnglish(row.english), source: row.source_url || '', label: 'Sulat.ph' };
  }
  for (const entry of entries) {
    for (const attribute of entry.attributes || []) {
      if (attribute.definition) {
        const source = attribute.sources?.[0] || `https://tagalog.pinoydictionary.com/word/${encodeURIComponent(entry.word)}/`;
        return { meaning: cleanEnglish(attribute.definition), source, label: 'Pinoy Dictionary' };
      }
    }
  }
  return { meaning: '', source: '', label: '' };
}

const flashEnglishDefinitions = new Map();
for (const [key, flash] of flashByKey) {
  const meanings = [
    chooseEnglish(key, flash, dictionaryByKey.get(key) || []).meaning,
    ...(englishByKey.get(key) || []).map(row => row.english)
  ];
  for (const meaning of meanings) {
    for (const sense of String(meaning).split(';')) {
      const normalized = normalizeEnglish(sense);
      if (normalized && !flashEnglishDefinitions.has(normalized)) {
        flashEnglishDefinitions.set(normalized, flash.kahulugan);
      }
    }
  }
}

const englishOverrides = {
  "pandiwa": "verb",
  "pangngalan": "noun",
  "panguri": "adjective",
  "pangabay": "adverb",
  "panghalip": "pronoun",
  "pangukol": "preposition",
  "pangatnig": "conjunction",
  "pantukoy": "particle",
  "pokus": "focus",
  "aspekto": "aspect",
  "unlapi": "affix",
  "simuno": "subject",
  "panaguri": "predicate",
  "pangungusap": "sentence",
  "salita": "word",
  "kahulugan": "definition",
  "diksyunaryo": "dictionary",
  "tagalog": "Tagalog",
  "filipino": "Filipino",
  "wala": "nothing; none; without",
  "hindi": "no; not",
  "huwag": "do not; don't",
  "ako": "I; me",
  "ikaw": "you (singular)",
  "ka": "you (second person singular)",
  "siya": "he; she; it",
  "kami": "we; us (exclusive)",
  "tayo": "we; us (inclusive)",
  "kayo": "you (plural or polite)",
  "sila": "they",
  "si": "personal marker before a name",
  "sina": "plural personal marker before names",
  "ang": "topic marker",
  "mga": "plural marker",
  "ng": "linker; of",
  "sa": "in; at; to; for",
  "ni": "non-topic person marker",
  "nina": "plural non-topic person marker",
  "kay": "to; for (before a person)",
  "kina": "plural to; for (before people)",
  "may": "there is; to have",
  "mayroon": "there is; to have",
  "kating": "cat",
  "labigan": "bathtub",
  "magsagot": "to answer",
  "magkuenta": "to count",
  "magpanaginip": "to dream",
  "magmusika": "to play music",
  "maalap": "cloudy",
  "jeepney": "jeepney",
  "traysikel": "tricycle",
  "magandangumaga": "good morning",
  "pelon": "melon",
  "lanzones": "lanzones (fruit)",
  "repolo": "lettuce",
  "okra": "okra",
  "maaalat": "salty",
  "alassingko": "five o’clock",
  "bahaykubo": "nipa hut",
  "ayus": "order; arrangement",
  "dituwirang": "indirect",
  "lokasyon": "location",
  "puede": "can; may",
  "puedeng": "can; may",
  "pwede": "can; may",
  "usap": "conversation; to talk",
  "um": "um- (infix)",
  "mag": "mag- (prefix)",
  "in": "in- (infix)",
  "ika22": "22nd",
  "labingdalawang": "twelve",
  "malalamig": "cold (plural)",
  "maliliit": "small (plural)",
  "malamaki": "large",
  "napakaasim": "very sour",
  "napakabilis": "very fast",
  "ngayong": "now",
  "organismo": "organism",
  "pagbebenta": "selling",
  "pagbibiyahe": "travel",
  "pagbubuklod": "union; bonding",
  "paghihiga": "lying down",
  "pagiimpake": "packing",
  "pagkuenta": "counting",
  "pagwawalis": "sweeping",
  "paisaisa": "one by one",
  "paki": "please (prefix)",
  "pakiabot": "please pass",
  "relasyong": "relationship",
  "ring": "ring",
  "sabihing": "to say",
  "tambalang": "compound",
  "aming": "our (exclusive)",
  "an": "and",
  "ana": "Ana (name)",
  "ben": "Ben (name)",
  "maria": "Maria (name)",
  "halamang": "plant",
  "karaniwang": "common; usual",
  "kasalukuyang": "present; current",
  "kaswal": "casual",
  "kwarto": "fourth; quarter",
  "magpapasya": "to decide",
  "nagpapanatiling": "to maintain",
  "nagpapasya": "to decide",
  "nangangahulugang": "meaning",
  "pinaka": "most; superlative prefix",
  "pinakamaliit": "smallest",
  "pinapagalaw": "to move (causative)",
  "i": "i- (prefix)",
  "ikina": "caused; brought (prefix)",
  "ikonekta": "to connect",
  "inaulit": "repeated",
  "inuming": "drink",
  "ipinam": "used (instrumental prefix)",
  "ipinamili": "bought with",
  "nagpanganak": "gave birth",
  "panauhang": "person",
  "pangngalang": "noun",
  "partikulong": "particle",
  "pinag": "by; from (prefix)",
  "pinagliligoan": "bathing place",
  "pinagtatamaan": "target",
  "pinagtatamnan": "planted place",
  "pinaguulanan": "washing place"
};

const partLabels = {
  'n.': 'Pangngalan',
  'v.': 'Pandiwa',
  'adj.': 'Pang-uri',
  'adv.': 'Pang-abay',
  noun: 'Pangngalan',
  verb: 'Pandiwa',
  adjective: 'Pang-uri',
  adverb: 'Pang-abay',
  pronoun: 'Panghalip',
  preposition: 'Pang-ukol',
  conjunction: 'Pangatnig',
  interjection: 'Pandamdam'
};

const overridePartLabels = {
  verb: 'Pandiwa',
  noun: 'Pangngalan',
  adjective: 'Pang-uri',
  adverb: 'Pang-abay',
  pronoun: 'Panghalip',
  preposition: 'Pang-ukol',
  conjunction: 'Pangatnig',
  particle: 'Pantukoy'
};

const entries = {};
for (const baseKey of [...baseKeys].sort()) {
  const flash = flashByKey.get(baseKey);
  const dictionaryEntries = dictionaryByKey.get(baseKey) || [];
  const rows = englishByKey.get(baseKey) || [];
  const display = flash?.salita || dictionaryEntries[0]?.word || rows[0]?.term || formLabels.get(baseKey) || baseKey;
  const english = chooseEnglish(baseKey, flash, dictionaryEntries);
  const englishMeaning = englishOverrides[baseKey] || english.meaning;
  const synonymDefinition = findTagalogDefinition(baseKey, englishMeaning);
  const grammarDefinition = grammarDefinitionByKey.get(baseKey);
  const tagalogDefinition = synonymDefinition || grammarDefinition || '';
  const usesGrammarDefinition = !synonymDefinition && Boolean(grammarDefinition);
  const part = dictionaryEntries[0]?.attributes?.[0]?.pos || rows[0]?.part_of_speech || '';
  const entry = {
    salita: display,
    bigkas: flash?.bigkas || rows.find(row => row.stress_spelling)?.stress_spelling || display,
    kategorya: flash?.kategorya || overridePartLabels[englishOverrides[baseKey]] || partLabels[part] || 'Diksyunaryo',
    kahulugan: tagalogDefinition,
    english: englishMeaning,
    halimbawa: flash?.halimbawa || ''
  };
  if (english.source && !englishOverrides[baseKey] && !usesGrammarDefinition) {
    entry.dictionarySource = english.source;
    entry.dictionarySourceLabel = english.label;
  }
  entries[baseKey] = entry;
}
const sortedForms = Object.fromEntries([...formMap.entries()].sort(([left], [right]) => left.localeCompare(right)));
const metadata = {
  entries: Object.keys(entries).length,
  forms: Object.keys(sortedForms).length,
  tagalogDefinitions: Object.values(entries).filter(entry => entry.kahulugan).length,
  englishMeanings: Object.values(entries).filter(entry => entry.english).length
};
const sources = [
  {
    label: 'Pinoy Dictionary dataset',
    url: 'https://github.com/andrianllmm/tgl-dictionary-parser',
    license: 'Apache-2.0'
  },
  {
    label: 'Sulat.ph Tagalog–English dataset',
    url: 'https://sulat.ph/languages/data/tagalog-words.csv',
    license: 'CC BY-SA 4.0; examples from Tatoeba: CC BY 2.0 FR'
  }
];
const output = `const MGA_DIKSIYONARYO = ${JSON.stringify(entries, null, 2)};\n\nconst MGA_DIKSIYONARYO_FORMS = ${JSON.stringify(sortedForms, null, 2)};\n\nconst MGA_DIKSIYONARYO_METADATA = ${JSON.stringify(metadata, null, 2)};\n\nconst MGA_DIKSIYONARYO_SOURCES = ${JSON.stringify(sources, null, 2)};\n`;
fs.writeFileSync(outputPath, output);
console.log(JSON.stringify(metadata, null, 2));
const missingEnglish = Object.entries(entries).filter(([, entry]) => !entry.english).map(([key]) => key);
const missingTagalog = Object.entries(entries).filter(([, entry]) => !entry.kahulugan).map(([key]) => key);
console.log(`Missing English meanings: ${missingEnglish.length}`);
console.log(missingEnglish.join(', '));
console.log(`Missing Tagalog definitions: ${missingTagalog.length}`);

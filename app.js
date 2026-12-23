const KEY_NALALAMAN = 'tagalog-kard-nalaman-v1';
const KEY_ANTIAS = 'tagalog-kard-antias-v1';
const KEY_PROFILES = 'tagalog-kard-profiles-v1';
const KEY_CURRENT_PROFILE = 'tagalog-kard-current-profile-v1';
const KEY_DICTIONARY_CACHE = 'tagalog-kard-dictionary-cache-v1';
const KEY_NOTIFICATION_FREQUENCY = 'tagalog-kard-notification-frequency-v1';
const KEY_REPORTS = 'tagalog-kard-reports-v1';
const MAX_REPORTS = 100;
const LEVEL_LABELS = {
  batayan: 'Batayan',
  katamtaman: 'Katamtaman',
  mabigat: 'Mabigat'
};
const VIEW_LABELS = {
  cards: 'Mga Kard',
  test: 'Pagsusulit',
  profiles: 'Mga Tao',
  dictionary: 'Diksyunaryo',
  grammar: 'Balarila',
  reports: 'Mga Ulat',
  collection: 'Koleksyon',
  word: 'Kard ng Salita',
  notifications: 'Abiso'
};
const AUDIO_CACHE_NAME = 'tagalog-kard-audio-v1';
const INTERVALS = [1, 1, 1, 2, 4, 7, 14, 28];
const KOLEKSYON_ANTAS = [
  { simbolo: '⚪', klase: 'antas-1' },
  { simbolo: '🔵', klase: 'antas-2' },
  { simbolo: '🟢', klase: 'antas-3' },
  { simbolo: '🟡', klase: 'antas-4' },
  { simbolo: '🟠', klase: 'antas-5' },
  { simbolo: '🔴', klase: 'antas-6' },
  { simbolo: '🟣', klase: 'antas-7' },
  { simbolo: '🌸', klase: 'antas-8' }
];
const kardElement = document.getElementById('kard');
const kardLoob = document.getElementById('kard-loob');
const harap = document.querySelector('.kard-harap');
const likod = document.querySelector('.kard-likod');
const kategorya = document.getElementById('kategorya');
const kategoryaLikod = document.getElementById('kategorya-likod');
const simbolo = document.getElementById('simbolo');
const larawan = document.getElementById('larawan');
const salita = document.getElementById('salita');
const bigkas = document.getElementById('bigkas');
const kahulugan = document.getElementById('kahulugan');
const halimbawa = document.getElementById('halimbawa');
const bilang = document.getElementById('bilang');
const pagUnlad = document.getElementById('pag-unlad');
const statusElement = document.getElementById('status');
const pinagmulan = document.getElementById('pinagmulan');
const ipakitaButton = document.getElementById('ipakita');
const nakaraanButton = document.getElementById('nakaraan');
const susunodButton = document.getElementById('susunod');
const balasahinButton = document.getElementById('balasahin');
const pakingganButton = document.getElementById('pakinggan');
const pakingganHalimbawaButton = document.getElementById('pakinggan-halimbawa');
const sectionMenu = document.getElementById('section-menu');
const cardsView = document.getElementById('cards-view');
const testView = document.getElementById('test-view');
const profileView = document.getElementById('profile-view');
const cardCategoryButton = document.getElementById('card-category-button');
const cardCategoryList = document.getElementById('card-category-list');
const testCategoryButton = document.getElementById('test-category-button');
const testCategoryList = document.getElementById('test-category-list');
const testImageWrap = document.getElementById('test-image-wrap');
const testSimbolo = document.getElementById('test-simbolo');
const testLarawan = document.getElementById('test-larawan');
const testCount = document.getElementById('test-count');
const testLevel = document.getElementById('test-level');
const testInput = document.getElementById('test-input');
const testCheck = document.getElementById('test-check');
const testFeedback = document.getElementById('test-feedback');
const testNext = document.getElementById('test-next');
const profileList = document.getElementById('profile-list');
const currentProfile = document.getElementById('current-profile');
const profileStats = document.getElementById('profile-stats');
const profileNameInput = document.getElementById('profile-name-input');
const profileAdd = document.getElementById('profile-add');
const profileStatus = document.getElementById('profile-status');
const dictionaryView = document.getElementById('dictionary-view');
const dictionaryInput = document.getElementById('dictionary-input');
const dictionarySearch = document.getElementById('dictionary-search');
const dictionaryBack = document.getElementById('dictionary-back');
const dictionaryStatus = document.getElementById('dictionary-status');
const dictionaryResults = document.getElementById('dictionary-results');
const collectionView = document.getElementById('collection-view');
const collectionProfile = document.getElementById('collection-profile');
const collectionProgress = document.getElementById('collection-progress');
const collectionLegend = document.getElementById('collection-legend');
const collectionList = document.getElementById('collection-list');
const wordView = document.getElementById('word-view');
const wordBack = document.getElementById('word-back');
const wordCard = document.getElementById('word-card');
const wordCategory = document.getElementById('word-category');
const wordTitle = document.getElementById('word-title');
const wordSymbol = document.getElementById('word-symbol');
const wordImage = document.getElementById('word-image');
const wordDefinition = document.getElementById('word-definition');
const notificationView = document.getElementById('notification-view');
const notificationFrequency = document.getElementById('notification-frequency');
const notificationEnable = document.getElementById('notification-enable');
const notificationDisable = document.getElementById('notification-disable');
const notificationStatus = document.getElementById('notification-status');
const grammarView = document.getElementById('grammar-view');
const grammarLevel = document.getElementById('grammar-level');
const grammarCount = document.getElementById('grammar-count');
const grammarList = document.getElementById('grammar-list');
const grammarSources = document.getElementById('grammar-sources');
const reportsView = document.getElementById('reports-view');
const reportList = document.getElementById('report-list');
const reportModal = document.getElementById('report-modal');
const reportForm = document.getElementById('report-form');
const reportWordLabel = document.getElementById('report-word');
const reportType = document.getElementById('report-type');
const reportNote = document.getElementById('report-note');
const reportStatus = document.getElementById('report-status');
const reportCancel = document.getElementById('report-cancel');
const reportCardButton = document.getElementById('report-card');
const wordReportButton = document.getElementById('word-report');

const kategories = [...new Set(MGA_SALITA.map(word => word.kategorya))];
let profiles = [];
let currentProfileId = null;
let nalalaman = new Set();
let antas = {};
let lista = [];
let categoryIndex = 0;
let indeks = 0;
let nakabaliktad = false;
let currentView = 'cards';
let collectionWord = null;
let collectionScrollPosition = 0;
let testCategory = 'Lahat';
let testWord = null;
let testAnswered = false;
let testAdvanceTimer = null;
let testAdvanceStartedAt = 0;
let touchStart = null;
let suppressClick = false;
let speechId = 0;
let warnedNoTagalogVoice = false;
let activeAudio = null;
let activeAudioUrl = null;
const pendingSpeech = new Map();
const prefetchedSpeech = new Set();
let dictionarySearchId = 0;
let dictionaryReturnState = null;
let dictionaryCache = loadDictionaryCache();
let notificationSyncTimer = null;
let reports = [];
let reportWord = null;
let reportReturnFocus = null;

function loadDictionaryCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_DICTIONARY_CACHE) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

function saveDictionaryCache() {
  try {
    const queries = Object.keys(dictionaryCache);
    if (queries.length > 100) {
      queries.slice(0, queries.length - 100).forEach(query => delete dictionaryCache[query]);
    }
    localStorage.setItem(KEY_DICTIONARY_CACHE, JSON.stringify(dictionaryCache));
    return true;
  } catch {
    return false;
  }
}

function loadReports() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_REPORTS) || '[]');
    if (!Array.isArray(saved)) {
      return [];
    }
    return saved.map(item => normalizeReport(item)).filter(Boolean).slice(0, MAX_REPORTS);
  } catch {
    return [];
  }
}

function saveReports(items) {
  try {
    localStorage.setItem(KEY_REPORTS, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function cacheDictionaryResults(query, results) {
  if (!results.length) {
    return;
  }
  dictionaryCache[query] = results.slice(0, 20);
  saveDictionaryCache();
}

function loadLearned() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_NALALAMAN) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function loadAntas() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_ANTIAS) || '{}');
    return normalizeAntas(saved);
  } catch {
    return {};
  }
}

function generateProfileId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `profile-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeProfile(profile) {
  return {
    id: String(profile.id),
    pangalan: String(profile.pangalan),
    nalalaman: Array.isArray(profile.nalalaman) ? profile.nalalaman : [],
    antas: normalizeAntas(profile.antas)
  };
}

function loadProfiles() {
  let saved = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY_PROFILES) || '[]');
    if (Array.isArray(parsed)) {
      saved = parsed.filter(profile => profile && profile.id && profile.pangalan).map(normalizeProfile);
    }
  } catch {
    saved = [];
  }
  if (!saved.length) {
    const legacyLearned = loadLearned();
    const legacyAntas = loadAntas();
    saved = [{
      id: generateProfileId(),
      pangalan: 'Una',
      nalalaman: [...legacyLearned],
      antas: legacyAntas
    }];
    try {
      localStorage.removeItem(KEY_NALALAMAN);
      localStorage.removeItem(KEY_ANTIAS);
    } catch {
    }
  }
  return saved;
}

function saveProfiles() {
  try {
    localStorage.setItem(KEY_PROFILES, JSON.stringify(profiles));
    return true;
  } catch {
    return false;
  }
}

function getCurrentProfile() {
  return profiles.find(profile => profile.id === currentProfileId) || profiles[0] || null;
}

function syncCurrentProfile() {
  const profile = getCurrentProfile();
  if (profile) {
    profile.nalalaman = [...nalalaman];
    profile.antas = antas;
  }
}

function initializeProfiles() {
  profiles = loadProfiles();
  let savedId = null;
  try {
    savedId = localStorage.getItem(KEY_CURRENT_PROFILE);
  } catch {
  }
  const profile = profiles.find(item => item.id === savedId) || profiles[0];
  currentProfileId = profile.id;
  nalalaman = new Set(profile.nalalaman);
  antas = profile.antas;
  try {
    localStorage.setItem(KEY_CURRENT_PROFILE, currentProfileId);
  } catch {
  }
  saveProfiles();
  renderProfileList();
}

function saveAntas() {
  syncCurrentProfile();
  return saveProfiles();
}

function defaultRecord() {
  return { antas: 1, hulingAraw: null, araw: null, bilang: 0 };
}

function clampAntas(value) {
  return Math.min(8, Math.max(1, Number(value) || 1));
}

function normalizeAntasRecord(record) {
  const base = defaultRecord();
  if (typeof record === 'number') {
    return { ...base, antas: clampAntas(record) };
  }
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return base;
  }
  return {
    ...base,
    ...record,
    antas: clampAntas(record.antas ?? record.level),
    bilang: Number(record.bilang) || 0
  };
}

function normalizeAntas(records) {
  const normalized = {};
  if (!records || typeof records !== 'object' || Array.isArray(records)) {
    return normalized;
  }
  Object.entries(records).forEach(([word, record]) => {
    normalized[word] = normalizeAntasRecord(record);
  });
  return normalized;
}

function getRecord(word) {
  const record = normalizeAntasRecord(antas[word]);
  antas[word] = record;
  return record;
}

function formatDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function todayString() {
  return formatDate(new Date());
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

function getDailyCount(record) {
  return record.araw === todayString() ? record.bilang : 0;
}

function getNextReview(record) {
  if (!record.hulingAraw) {
    return todayString();
  }
  return addDays(record.hulingAraw, INTERVALS[record.antas - 1]);
}

function isDue(word) {
  const record = getRecord(word.salita);
  if (getDailyCount(record) >= 2) {
    return false;
  }
  return getNextReview(record) <= todayString();
}

function recordCorrect(word) {
  const record = getRecord(word.salita);
  const today = todayString();
  const count = record.araw === today ? record.bilang : 0;
  if (count >= 2) {
    return { antas: record.antas, leveledUp: false };
  }
  const previousLevel = record.antas;
  record.araw = today;
  record.bilang = count + 1;
  let leveledUp = false;
  if (record.bilang >= 2) {
    record.antas = Math.min(8, record.antas + 1);
    record.hulingAraw = today;
    leveledUp = record.antas > previousLevel;
  }
  const saved = saveAntas();
  if (!saved) {
    statusElement.textContent = 'Naitala ang antas, pero hindi ma-imbak sa aparatong ito.';
  }
  scheduleNotificationSync();
  return { antas: record.antas, leveledUp };
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function renderClickableText(element, text) {
  element.replaceChildren();
  String(text || '').split(/(\s+)/).forEach(part => {
    if (!part) {
      return;
    }
    if (/^\s+$/.test(part)) {
      element.appendChild(document.createTextNode(part));
      return;
    }
    const lookup = part.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    if (!lookup) {
      element.appendChild(document.createTextNode(part));
      return;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'word-link';
    button.textContent = part;
    button.setAttribute('aria-label', `Hanapin ang ${lookup} sa Diksyunaryo`);
    button.addEventListener('click', event => {
      event.stopPropagation();
      openDictionary(lookup);
    });
    element.appendChild(button);
  });
}

function normalizeDictionaryKey(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function offlineDictionaryEntry(query) {
  const key = normalizeDictionaryKey(query);
  if (!key) return null;
  const entries = typeof MGA_DIKSIYONARYO === 'object' ? MGA_DIKSIYONARYO : {};
  const forms = typeof MGA_DIKSIYONARYO_FORMS === 'object' ? MGA_DIKSIYONARYO_FORMS : {};
  const baseKey = forms[key] || key;
  const entry = entries[baseKey];
  if (!entry) return null;
  return { ...entry, salita: query, ugat: baseKey !== key ? entry.salita : '' };
}

function offlineDictionaryMatches(query) {
  const exact = offlineDictionaryEntry(query);
  if (exact) return [exact];
  const key = normalizeDictionaryKey(query);
  if (!key) return [];
  const entries = typeof MGA_DIKSIYONARYO === 'object' ? MGA_DIKSIYONARYO : {};
  return Object.entries(entries)
    .filter(([baseKey, entry]) => normalizeDictionaryKey(baseKey).includes(key) || normalizeDictionaryKey(entry.salita).includes(key))
    .slice(0, 20)
    .map(([, entry]) => ({ ...entry }));
}

function openDictionary(word) {
  dictionaryInput.value = word;
  switchView('dictionary');
}

async function performDictionarySearch() {
  const query = dictionaryInput.value.trim().toLowerCase();
  const searchId = ++dictionarySearchId;
  if (!query) {
    dictionaryResults.replaceChildren();
    dictionaryStatus.textContent = 'I-type ang salita.';
    return;
  }
  const offlineResults = offlineDictionaryMatches(query);
  if (offlineResults.length) {
    renderDictionaryResults(offlineResults, query);
    dictionaryStatus.textContent = `${offlineResults.length} naka-imbak na resulta.`;
    return;
  }
  const exact = MGA_SALITA.filter(word => word.salita.toLowerCase() === query);
  const localResults = exact.length ? exact : MGA_SALITA.filter(word => word.salita.toLowerCase().includes(query));
  if (localResults.length) {
    renderDictionaryResults(localResults, query);
    return;
  }
  const cachedResults = Array.isArray(dictionaryCache[query]) ? dictionaryCache[query] : [];
  if (cachedResults.length) {
    renderDictionaryResults(cachedResults, query);
    dictionaryStatus.textContent = `${cachedResults.length} naka-imbak na resulta.`;
  } else {
    dictionaryResults.replaceChildren();
    dictionaryStatus.textContent = 'Hanap sa diksyunaryo...';
  }
  try {
    const response = await fetch(`api/dictionary?query=${encodeURIComponent(query)}`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      throw new Error('Hindi ma-access ang diksyunaryo.');
    }
    const data = await response.json();
    const onlineResults = Array.isArray(data.entries) ? data.entries : [];
    if (searchId !== dictionarySearchId) {
      return;
    }
    if (onlineResults.length) {
      cacheDictionaryResults(query, onlineResults);
      renderDictionaryResults(onlineResults, query);
    } else if (!cachedResults.length) {
      renderDictionaryResults([], query);
    }
  } catch {
    if (searchId !== dictionarySearchId || cachedResults.length) {
      return;
    }
    dictionaryResults.replaceChildren();
    dictionaryStatus.textContent = 'Hindi makakonekta sa diksyunaryo. Subukang muli sa ibang oras.';
  }
}

function renderDictionaryResults(results, query) {
  dictionaryResults.replaceChildren();
  if (!results.length) {
    dictionaryStatus.textContent = `Walang nahanap na “${query}”. Subukang maghanap ng ibang spelling.`;
    return;
  }
  dictionaryStatus.textContent = `${results.length} nahanap na salita.`;
  results.forEach(word => {
    const card = document.createElement('article');
    card.className = 'dictionary-card';
    const heading = document.createElement('h3');
    heading.textContent = capitalize(word.salita);
    card.appendChild(heading);
    const metaParts = [word.kategorya, word.bigkas, word.ugat ? `Ugat: ${word.ugat}` : ''].filter(Boolean);
    if (metaParts.length) {
      const meta = document.createElement('p');
      meta.className = 'test-meta';
      meta.textContent = metaParts.join(' · ');
      card.appendChild(meta);
    }
    if (word.kahulugan || word.english) {
      const definitionLabel = document.createElement('p');
      definitionLabel.className = 'label';
      const definition = document.createElement('p');
      definition.className = 'teksto';
      const translateButton = document.createElement('button');
      translateButton.type = 'button';
      translateButton.className = 'dictionary-translate';
      translateButton.hidden = !word.english;
      let showingEnglish = false;
      const updateDefinition = () => {
        definitionLabel.textContent = showingEnglish ? 'Ingles' : 'Kahulugan';
        definition.textContent = showingEnglish ? word.english : word.kahulugan;
        translateButton.textContent = showingEnglish ? 'Ipakita ang Kahulugan' : 'Isalin sa Ingles';
        translateButton.setAttribute('aria-pressed', String(showingEnglish));
      };
      translateButton.addEventListener('click', () => {
        if (!word.english) return;
        showingEnglish = !showingEnglish;
        updateDefinition();
      });
      updateDefinition();
      card.appendChild(definitionLabel);
      card.appendChild(definition);
      card.appendChild(translateButton);
    }
    if (word.halimbawa) {
      const exampleLabel = document.createElement('p');
      exampleLabel.className = 'label';
      exampleLabel.textContent = 'Halimbawa';
      const example = document.createElement('p');
      example.className = 'teksto';
      example.textContent = word.halimbawa;
      card.appendChild(exampleLabel);
      card.appendChild(example);
    }
    if (word.dictionarySource) {
      const link = document.createElement('a');
      link.className = 'dictionary-external';
      link.href = word.dictionarySource;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = `Pinagmulan: ${word.dictionarySourceLabel || 'Diksiyonaryo.ph'}`;
      card.appendChild(link);
    }
    dictionaryResults.appendChild(card);
  });
}

function piliinTinig() {
  if (!('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  return voices.find(voice => voice.lang.toLowerCase() === 'fil-ph') ||
    voices.find(voice => voice.lang.toLowerCase() === 'tl-ph') ||
    voices.find(voice => voice.lang.toLowerCase().startsWith('fil')) ||
    voices.find(voice => voice.lang.toLowerCase().startsWith('tl')) ||
    voices.find(voice => /filipino|tagalog/i.test(voice.name)) ||
    null;
}

function releaseAudio(audio, url) {
  if (activeAudio === audio) {
    activeAudio = null;
  }
  if (activeAudioUrl === url) {
    activeAudioUrl = null;
  }
  URL.revokeObjectURL(url);
}

function itigilPagsasalita() {
  speechId += 1;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
  }
  activeAudio = null;
  activeAudioUrl = null;
  document.querySelectorAll('.nagsasalita').forEach(element => {
    element.classList.remove('nagsasalita');
  });
}

function speechSlug(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function bundledSpeechPath(word, type) {
  return `audio/${type}/${speechSlug(word.salita)}.mp3`;
}

function speechCacheKey(text) {
  const url = new URL('api/speech', window.location.href);
  url.searchParams.set('text', text);
  return url.href;
}

async function getCachedSpeech(key) {
  if (!('caches' in window)) {
    return null;
  }
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    const response = await cache.match(key);
    if (!response || !response.ok) {
      return null;
    }
    const contentType = response.headers.get('Content-Type') || '';
    if (!contentType.toLowerCase().startsWith('audio/')) {
      return null;
    }
    const blob = await response.blob();
    return blob.size ? blob : null;
  } catch {
    return null;
  }
}

async function saveSpeech(key, blob, contentType) {
  if (!('caches' in window)) {
    return;
  }
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    await cache.put(key, new Response(blob, {
      status: 200,
      headers: { 'Content-Type': contentType }
    }));
  } catch {
  }
}

async function getBundledSpeech(audioPath) {
  if (!audioPath) {
    return null;
  }
  try {
    const response = await fetch(audioPath, { headers: { Accept: 'audio/mpeg' } });
    if (!response.ok) {
      return null;
    }
    const contentType = response.headers.get('Content-Type') || '';
    if (!contentType.toLowerCase().startsWith('audio/')) {
      return null;
    }
    const blob = await response.blob();
    return blob.size ? blob : null;
  } catch {
    return null;
  }
}

function getSpeechAudio(text, audioPath) {
  const key = speechCacheKey(text);
  const requestKey = audioPath ? new URL(audioPath, window.location.href).href : key;
  if (pendingSpeech.has(requestKey)) {
    return pendingSpeech.get(requestKey);
  }
  const request = (async () => {
    const bundled = await getBundledSpeech(audioPath);
    if (bundled) {
      return bundled;
    }
    const cached = await getCachedSpeech(key);
    if (cached) {
      return cached;
    }
    if (navigator.onLine === false) {
      return null;
    }
    try {
      const response = await fetch(key, { headers: { Accept: 'audio/mpeg' } });
      if (!response.ok) {
        return null;
      }
      const contentType = response.headers.get('Content-Type') || '';
      if (!contentType.toLowerCase().startsWith('audio/')) {
        return null;
      }
      const blob = await response.blob();
      if (!blob.size) {
        return null;
      }
      await saveSpeech(key, blob, contentType);
      return blob;
    } catch {
      return null;
    }
  })();
  pendingSpeech.set(requestKey, request);
  request.then(() => pendingSpeech.delete(requestKey), () => pendingSpeech.delete(requestKey));
  return request;
}

function prefetchSpeech(text, audioPath) {
  const prefetchKey = audioPath || text;
  if (!text || navigator.onLine === false || prefetchedSpeech.has(prefetchKey)) {
    return;
  }
  prefetchedSpeech.add(prefetchKey);
  getSpeechAudio(text, audioPath).catch(() => {
  });
}

async function playSavedSpeech(blob, element, currentId) {
  const url = URL.createObjectURL(blob);
  let audio;
  try {
    audio = new Audio(url);
  } catch {
    URL.revokeObjectURL(url);
    return false;
  }
  activeAudio = audio;
  activeAudioUrl = url;
  audio.onended = () => {
    releaseAudio(audio, url);
    if (currentId === speechId) {
      element.classList.remove('nagsasalita');
    }
  };
  audio.onerror = () => {
    releaseAudio(audio, url);
    if (currentId === speechId) {
      element.classList.remove('nagsasalita');
    }
  };
  try {
    await audio.play();
    if (currentId !== speechId) {
      audio.pause();
      releaseAudio(audio, url);
      return true;
    }
    element.classList.add('nagsasalita');
    return true;
  } catch {
    releaseAudio(audio, url);
    if (currentId === speechId) {
      element.classList.remove('nagsasalita');
    }
    return currentId !== speechId;
  }
}

function magsalitaSaAparato(text, element, currentId) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    if (currentId === speechId) {
      statusElement.textContent = 'Hindi suportado ang pagbigkas sa aparatong ito.';
    }
    return;
  }
  const Utterance = window.SpeechSynthesisUtterance;
  const utterance = new Utterance(text);
  const voice = piliinTinig();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = 'fil-PH';
    if (!warnedNoTagalogVoice) {
      statusElement.textContent = 'Walang Tagalog na boses sa aparatong ito; gamit ang default na boses.';
      warnedNoTagalogVoice = true;
    }
  }
  utterance.rate = 0.9;
  utterance.onstart = () => {
    if (currentId === speechId) {
      element.classList.add('nagsasalita');
    }
  };
  utterance.onend = () => {
    if (currentId === speechId) {
      element.classList.remove('nagsasalita');
    }
  };
  utterance.onerror = () => {
    if (currentId === speechId) {
      element.classList.remove('nagsasalita');
      statusElement.textContent = 'Hindi mapabbigkas ang salita.';
    }
  };
  if (typeof window.speechSynthesis.resume === 'function') {
    window.speechSynthesis.resume();
  }
  window.speechSynthesis.speak(utterance);
}

async function magsalita(text, element, audioPath) {
  itigilPagsasalita();
  const currentId = speechId;
  let blob = null;
  try {
    blob = await getSpeechAudio(text, audioPath);
  } catch {
  }
  if (currentId !== speechId) {
    return;
  }
  if (blob) {
    let started = false;
    try {
      started = await playSavedSpeech(blob, element, currentId);
    } catch {
    }
    if (started || currentId !== speechId) {
      return;
    }
  }
  magsalitaSaAparato(text, element, currentId);
}

function updateFlip() {
  kardLoob.classList.toggle('nakabaliktad', nakabaliktad);
  harap.setAttribute('aria-hidden', String(nakabaliktad));
  likod.setAttribute('aria-hidden', String(!nakabaliktad));
  kardElement.setAttribute('aria-label', nakabaliktad ? 'Kard ng kahulugan' : 'Kard ng larawan');
  likod.querySelectorAll('button').forEach(button => {
    button.tabIndex = nakabaliktad ? 0 : -1;
  });
  ipakitaButton.textContent = nakabaliktad ? 'Ipakita ang Larawan' : 'Ipakita ang Kahulugan';
}

function render() {
  itigilPagsasalita();
  const word = lista[indeks];
  const levelInfo = KOLEKSYON_ANTAS[getCollectionLevel(word)];
  harap.className = `kard-mukha kard-harap kard-nivel ${levelInfo.klase}`;
  likod.className = `kard-mukha kard-likod kard-nivel ${levelInfo.klase}`;
  bilang.textContent = `${indeks + 1} / ${lista.length}`;
  pagUnlad.max = lista.length;
  pagUnlad.value = indeks + 1;
  kategorya.textContent = word.kategorya;
  kategoryaLikod.textContent = word.kategorya;
  simbolo.textContent = word.simbolo;
  larawan.style.display = 'block';
  larawan.alt = `Larawan ng ${word.kategorya}`;
  larawan.src = word.larawan;
  salita.textContent = capitalize(word.salita);
  bigkas.textContent = word.bigkas;
  renderClickableText(kahulugan, word.kahulugan);
  renderClickableText(halimbawa, word.halimbawa);
  pinagmulan.href = word.pinagmulan;
  statusElement.textContent = '';
  updateFlip();
  prefetchSpeech(word.salita, bundledSpeechPath(word, 'words'));
  prefetchSpeech(word.halimbawa, bundledSpeechPath(word, 'examples'));
}

function toggleFlip() {
  nakabaliktad = !nakabaliktad;
  updateFlip();
}

function shuffleArray(items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
}

function loadCategory(newIndex, shouldShuffle = false, startAtEnd = false, randomStart = false) {
  categoryIndex = (newIndex + kategories.length) % kategories.length;
  lista = MGA_SALITA.filter(word => word.kategorya === kategories[categoryIndex]);
  if (shouldShuffle) {
    shuffleArray(lista);
  }
  indeks = randomStart ? Math.floor(Math.random() * lista.length) : startAtEnd ? lista.length - 1 : 0;
  nakabaliktad = false;
  cardCategoryButton.textContent = `Kategorya: ${kategories[categoryIndex]}`;
  cardCategoryList.hidden = true;
  cardCategoryButton.setAttribute('aria-expanded', 'false');
  render();
}

function showCard(newIndex) {
  indeks = newIndex;
  nakabaliktad = false;
  render();
}

function nextCard() {
  if (indeks < lista.length - 1) {
    showCard(indeks + 1);
  } else {
    loadCategory(categoryIndex + 1, true);
  }
}

function previousCard() {
  if (indeks > 0) {
    showCard(indeks - 1);
  } else {
    loadCategory(categoryIndex - 1, false, true);
  }
}

function shuffleCards() {
  let newIndex = categoryIndex;
  if (kategories.length > 1) {
    while (newIndex === categoryIndex) {
      newIndex = Math.floor(Math.random() * kategories.length);
    }
  }
  loadCategory(newIndex, true);
  statusElement.textContent = `Napili ang kategoryang ${kategories[categoryIndex]}.`;
}

function categoryLabel(category) {
  return category === 'Lahat' ? 'Lahat ng Kategorya' : category;
}

function buildCategoryOptions(container, includeAll, onSelect) {
  container.replaceChildren();
  const options = includeAll ? ['Lahat', ...kategories] : kategories;
  options.forEach(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = categoryLabel(category);
    button.addEventListener('click', () => onSelect(category));
    container.appendChild(button);
  });
}

function toggleCategoryList(button, list) {
  const willOpen = list.hidden;
  list.hidden = !willOpen;
  button.setAttribute('aria-expanded', String(willOpen));
}

function selectCardCategory(category) {
  const index = kategories.indexOf(category);
  if (index < 0) {
    return;
  }
  loadCategory(index, true);
  cardCategoryList.hidden = true;
  cardCategoryButton.setAttribute('aria-expanded', 'false');
  statusElement.textContent = `Napili ang kategoryang ${category}.`;
}

function selectTestCategory(category) {
  testCategory = category;
  testCategoryButton.textContent = category === 'Lahat' ? 'Lahat ng Kategorya' : `Kategorya: ${category}`;
  testCategoryList.hidden = true;
  testCategoryButton.setAttribute('aria-expanded', 'false');
  testWord = null;
  pickTestWord();
}

function updateTestMeta() {
  if (!testWord) {
    testCount.textContent = '';
    testLevel.textContent = '';
    return;
  }
  const record = getRecord(testWord.salita);
  testCount.textContent = `Tama sa araw na ito: ${getDailyCount(record)} / 2`;
  testLevel.textContent = `Antas: ${record.antas}`;
}

function clearTestAdvance() {
  if (testAdvanceTimer !== null) {
    clearTimeout(testAdvanceTimer);
    testAdvanceTimer = null;
  }
  testAdvanceStartedAt = 0;
}

function renderTest() {
  clearTestAdvance();
  testFeedback.classList.remove('error');
  if (!testWord) {
    testImageWrap.hidden = true;
    testInput.value = '';
    testInput.disabled = true;
    testCheck.disabled = true;
    testNext.hidden = true;
    testFeedback.textContent = testCategory === 'Lahat'
      ? 'Nakatapos ka na ng lahat para sa araw na ito.'
      : `Wala nang aralin sa ${testCategory} para sa araw na ito.`;
    updateTestMeta();
    return;
  }
  testAnswered = false;
  testImageWrap.hidden = false;
  testSimbolo.textContent = testWord.simbolo;
  testLarawan.style.display = 'block';
  testLarawan.src = testWord.larawan;
  testInput.value = '';
  testInput.disabled = false;
  testCheck.disabled = false;
  testNext.hidden = true;
  testFeedback.textContent = '';
  updateTestMeta();
}

function pickTestWord() {
  clearTestAdvance();
  const dueWords = MGA_SALITA.filter(word =>
    (testCategory === 'Lahat' || word.kategorya === testCategory) && isDue(word)
  );
  if (!dueWords.length) {
    testWord = null;
    renderTest();
    return;
  }
  let choices = dueWords;
  if (testWord && dueWords.length > 1) {
    const filtered = dueWords.filter(word => word.salita !== testWord.salita);
    if (filtered.length) {
      choices = filtered;
    }
  }
  testWord = choices[Math.floor(Math.random() * choices.length)];
  renderTest();
}

function checkTestAnswer() {
  if (!testWord || testAnswered) {
    return;
  }
  testAnswered = true;
  const isCorrect = testInput.value.trim().toLowerCase() === testWord.salita;
  testInput.disabled = true;
  testCheck.disabled = true;
  testFeedback.classList.toggle('error', !isCorrect);
  if (isCorrect) {
    const result = recordCorrect(testWord);
    testFeedback.textContent = result.leveledUp ? `Tama! Antas na: ${result.antas}.` : 'Tama!';
    testNext.hidden = true;
    clearTestAdvance();
    testAdvanceStartedAt = Date.now();
    testAdvanceTimer = setTimeout(() => {
      testAdvanceTimer = null;
      testAdvanceStartedAt = 0;
      pickTestWord();
    }, 800);
  } else {
    testNext.hidden = false;
    testFeedback.textContent = `Ang tamang salita ay “${testWord.salita}”.`;
  }
  updateTestMeta();
}

function renderProfileList() {
  syncCurrentProfile();
  saveProfiles();
  profileList.replaceChildren();
  profiles.forEach(profile => {
    const button = document.createElement('button');
    button.type = 'button';
    const isCurrent = profile.id === currentProfileId;
    button.className = `profile-item${isCurrent ? ' active' : ''}`;
    button.textContent = `${profile.pangalan} — ${profile.nalalaman.length} nalalaman${isCurrent ? ' (Kasalukuyan)' : ''}`;
    button.setAttribute('aria-pressed', String(isCurrent));
    button.addEventListener('click', () => switchProfile(profile.id));
    profileList.appendChild(button);
  });
  const profile = getCurrentProfile();
  if (profile) {
    currentProfile.textContent = `Kasalukuyang tao: ${profile.pangalan}`;
    const leveled = Object.values(antas).filter(record => record && record.antas > 1).length;
    profileStats.textContent = `Nalaman na: ${nalalaman.size} / ${MGA_SALITA.length} · Antas na nakataas: ${leveled}`;
  }
}

function switchProfile(id) {
  const profile = profiles.find(item => item.id === id);
  if (!profile) {
    return;
  }
  syncCurrentProfile();
  saveProfiles();
  currentProfileId = profile.id;
  try {
    localStorage.setItem(KEY_CURRENT_PROFILE, currentProfileId);
  } catch {
  }
  nalalaman = new Set(profile.nalalaman);
  antas = profile.antas;
  testWord = null;
  render();
  if (currentView === 'test') {
    pickTestWord();
  }
  if (currentView === 'collection') {
    renderCollection();
  }
  if (currentView === 'word' && collectionWord) {
    openCollectionWord(collectionWord);
  }
  renderProfileList();
  scheduleNotificationSync();
  profileStatus.textContent = `Napili ang ${profile.pangalan}.`;
}

function addProfile() {
  const name = profileNameInput.value.trim();
  if (!name) {
    profileStatus.textContent = 'I-type ang pangalan.';
    return;
  }
  if (profiles.some(profile => profile.pangalan.toLowerCase() === name.toLowerCase())) {
    profileStatus.textContent = 'May tao na sa pangalang iyon.';
    return;
  }
  syncCurrentProfile();
  const profile = { id: generateProfileId(), pangalan: name, nalalaman: [], antas: {} };
  profiles.push(profile);
  currentProfileId = profile.id;
  try {
    localStorage.setItem(KEY_CURRENT_PROFILE, currentProfileId);
  } catch {
  }
  nalalaman = new Set();
  antas = {};
  testWord = null;
  saveProfiles();
  profileNameInput.value = '';
  render();
  if (currentView === 'test') {
    pickTestWord();
  }
  if (currentView === 'collection') {
    renderCollection();
  }
  if (currentView === 'word' && collectionWord) {
    openCollectionWord(collectionWord);
  }
  renderProfileList();
  scheduleNotificationSync();
  profileStatus.textContent = `Nagdagdag ng ${name}.`;
}

function getCardLevel(word) {
  return normalizeAntasRecord(antas[word.salita]).antas;
}

function getCollectionLevel(word) {
  return getCardLevel(word) - 1;
}

function renderCollectionLegend() {
  collectionLegend.replaceChildren();
  KOLEKSYON_ANTAS.forEach((level, index) => {
    const item = document.createElement('span');
    item.className = `legend-item ${level.klase}`;
    item.textContent = `${level.simbolo} Antas ${index}`;
    item.setAttribute('aria-label', `Antas ${index}`);
    collectionLegend.appendChild(item);
  });
}

function openCollectionWord(word) {
  if (currentView === 'collection') {
    collectionScrollPosition = window.scrollY || document.documentElement.scrollTop || 0;
  }
  collectionWord = word;
  const levelInfo = KOLEKSYON_ANTAS[getCollectionLevel(word)];
  wordCard.className = `word-card ${levelInfo.klase}`;
  wordCategory.textContent = word.kategorya;
  renderClickableText(wordTitle, capitalize(word.salita));
  wordSymbol.textContent = word.simbolo;
  wordImage.style.display = 'block';
  wordImage.alt = `Larawan ng ${word.salita}`;
  wordImage.src = word.larawan;
  renderClickableText(wordDefinition, word.kahulugan);
  switchView('word');
}

function renderCollection() {
  syncCurrentProfile();
  saveProfiles();
  const profile = getCurrentProfile();
  collectionProfile.textContent = profile ? `Tao: ${profile.pangalan}` : '';
  const leveled = MGA_SALITA.filter(word => getCollectionLevel(word) > 0).length;
  collectionProgress.textContent = `Pag-unlad: ${leveled} / ${MGA_SALITA.length}`;
  renderCollectionLegend();
  collectionList.replaceChildren();
  kategories.forEach(category => {
    const categoryWords = MGA_SALITA.filter(word => word.kategorya === category);
    const details = document.createElement('details');
    details.className = 'collection-category';
    details.open = false;
    const summary = document.createElement('summary');
    const summaryTitle = document.createElement('span');
    summaryTitle.textContent = `${category} (${categoryWords.length})`;
    const levelCounts = Array(KOLEKSYON_ANTAS.length).fill(0);
    categoryWords.forEach(word => {
      levelCounts[getCollectionLevel(word)] += 1;
    });
    const tracker = document.createElement('span');
    tracker.className = 'collection-level-tracker';
    tracker.textContent = KOLEKSYON_ANTAS.map((level, index) => `${level.simbolo} ${levelCounts[index]}`).join(' · ');
    tracker.setAttribute('aria-label', KOLEKSYON_ANTAS.map((level, index) => `Antas ${index}: ${levelCounts[index]}`).join(', '));
    summary.appendChild(summaryTitle);
    summary.appendChild(tracker);
    details.appendChild(summary);
    const grid = document.createElement('div');
    grid.className = 'collection-grid';
    categoryWords.forEach(word => {
      const level = getCollectionLevel(word);
      const levelInfo = KOLEKSYON_ANTAS[level];
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `collection-card ${levelInfo.klase}`;
      item.setAttribute('aria-label', `Buksan ang ${word.salita}`);
      const wordElement = document.createElement('span');
      wordElement.textContent = capitalize(word.salita);
      item.appendChild(wordElement);
      item.addEventListener('click', () => openCollectionWord(word));
      grid.appendChild(item);
    });
    details.appendChild(grid);
    collectionList.appendChild(details);
  });
}

function renderGrammar() {
  grammarList.replaceChildren();
  grammarSources.replaceChildren();
  const selectedLevel = grammarLevel.value;
  const lessons = MGA_ARALIN
    .map((lesson, index) => ({ lesson, number: index + 1 }))
    .filter(item => selectedLevel === 'all' || item.lesson.antas === selectedLevel);
  grammarCount.textContent = `${lessons.length} aralin`;
  lessons.forEach(({ lesson, number }) => {
    const details = document.createElement('details');
    details.className = 'grammar-lesson';
    const summary = document.createElement('summary');
    const summaryTitle = document.createElement('span');
    summaryTitle.textContent = `${number}. ${lesson.titulo}`;
    const levelBadge = document.createElement('span');
    const level = lesson.antas || 'batayan';
    levelBadge.className = `grammar-level ${level}`;
    levelBadge.textContent = LEVEL_LABELS[level] || LEVEL_LABELS.batayan;
    summary.appendChild(summaryTitle);
    summary.appendChild(levelBadge);
    const content = document.createElement('div');
    content.className = 'grammar-content';
    const summaryText = document.createElement('p');
    summaryText.className = 'grammar-summary';
    renderClickableText(summaryText, lesson.buod);
    content.appendChild(summaryText);
    lesson.paliwanag.forEach(text => {
      const paragraph = document.createElement('p');
      paragraph.className = 'teksto';
      renderClickableText(paragraph, text);
      content.appendChild(paragraph);
    });
    if (lesson.diyagram.length) {
      const diagramLabel = document.createElement('p');
      diagramLabel.className = 'label';
      diagramLabel.textContent = 'Diyagram';
      content.appendChild(diagramLabel);
      const diagram = document.createElement('div');
      diagram.className = 'grammar-diagram';
      diagram.setAttribute('aria-label', 'Diyagram ng aralin');
      lesson.diyagram.forEach((step, stepIndex) => {
        if (stepIndex > 0) {
          const arrow = document.createElement('span');
          arrow.className = 'grammar-arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '→';
          diagram.appendChild(arrow);
        }
        const item = document.createElement('div');
        item.className = 'grammar-step';
        const word = document.createElement('span');
        word.className = 'grammar-word';
        renderClickableText(word, step.teksto);
        const label = document.createElement('small');
        label.textContent = step.label;
        item.appendChild(word);
        item.appendChild(label);
        diagram.appendChild(item);
      });
      content.appendChild(diagram);
    }
    const exampleLabel = document.createElement('p');
    exampleLabel.className = 'label';
    exampleLabel.textContent = 'Halimbawa';
    content.appendChild(exampleLabel);
    const examples = document.createElement('ul');
    examples.className = 'grammar-examples';
    lesson.halimbawa.forEach(example => {
      const item = document.createElement('li');
      renderClickableText(item, example);
      examples.appendChild(item);
    });
    content.appendChild(examples);
    details.appendChild(summary);
    details.appendChild(content);
    grammarList.appendChild(details);
  });
  if (!lessons.length) {
    const empty = document.createElement('p');
    empty.className = 'test-meta';
    empty.textContent = 'Wala pang aralin sa antas na ito.';
    grammarList.appendChild(empty);
  }
  MGA_SANGGUNIAN.forEach(source => {
    const paragraph = document.createElement('p');
    const link = document.createElement('a');
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = source.label;
    paragraph.appendChild(link);
    grammarSources.appendChild(paragraph);
  });
}

function formatReportDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  try {
    return date.toLocaleString('tl-PH', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return date.toLocaleString();
  }
}

function renderReports() {
  reportList.replaceChildren();
  if (!reports.length) {
    const empty = document.createElement('p');
    empty.className = 'test-meta';
    empty.textContent = 'Wala pang ulat.';
    reportList.appendChild(empty);
    return;
  }
  reports.forEach(report => {
    const item = document.createElement('article');
    item.className = 'report-item';
    const heading = document.createElement('h3');
    heading.textContent = `${capitalize(report.salita)} — ${reportFieldLabel(report.bahagi)}`;
    item.appendChild(heading);
    const meta = document.createElement('p');
    meta.className = 'test-meta';
    meta.textContent = `${report.kategorya} · ${formatReportDate(report.createdAt)}`;
    item.appendChild(meta);
    if (report.detalye) {
      const detailLabel = document.createElement('p');
      detailLabel.className = 'label';
      detailLabel.textContent = 'Detalye';
      const detail = document.createElement('p');
      detail.className = 'teksto';
      detail.textContent = report.detalye;
      item.appendChild(detailLabel);
      item.appendChild(detail);
    }
    if (report.bahagi === 'description') {
      const originalLabel = document.createElement('p');
      originalLabel.className = 'label';
      originalLabel.textContent = 'Orihinal na kahulugan';
      const original = document.createElement('p');
      original.className = 'teksto';
      original.textContent = report.kahulugan || 'Wala.';
      item.appendChild(originalLabel);
      item.appendChild(original);
    } else {
      const originalLabel = document.createElement('p');
      originalLabel.className = 'label';
      originalLabel.textContent = 'Orihinal na larawan';
      item.appendChild(originalLabel);
      if (report.larawan) {
        const imageLink = document.createElement('a');
        imageLink.className = 'dictionary-external';
        imageLink.href = report.larawan;
        imageLink.target = '_blank';
        imageLink.rel = 'noopener noreferrer';
        imageLink.textContent = 'Buksan ang orihinal na larawan';
        item.appendChild(imageLink);
      } else {
        const missing = document.createElement('p');
        missing.className = 'teksto';
        missing.textContent = 'Wala.';
        item.appendChild(missing);
      }
    }
    const issueLink = document.createElement('a');
    issueLink.className = 'dictionary-external';
    issueLink.href = report.issueUrl;
    issueLink.target = '_blank';
    issueLink.rel = 'noopener noreferrer';
    issueLink.textContent = 'Buksan ang pahina ng GitHub';
    item.appendChild(issueLink);
    reportList.appendChild(item);
  });
}

function openReport(word) {
  if (!word) {
    return;
  }
  reportWord = word;
  reportReturnFocus = document.activeElement;
  reportWordLabel.textContent = `Kard: ${capitalize(word.salita)} · ${word.kategorya}`;
  reportType.value = 'image';
  reportNote.value = '';
  reportStatus.textContent = '';
  reportStatus.classList.remove('error');
  reportModal.hidden = false;
  reportType.focus();
}

function closeReport() {
  reportModal.hidden = true;
  reportWord = null;
  reportStatus.textContent = '';
  reportStatus.classList.remove('error');
  if (reportReturnFocus && typeof reportReturnFocus.focus === 'function') {
    reportReturnFocus.focus();
  }
  reportReturnFocus = null;
}

function submitReport(event) {
  event.preventDefault();
  if (!reportWord) {
    reportStatus.textContent = 'Piliin muna ang kard.';
    reportStatus.classList.add('error');
    return;
  }
  const report = createCardReport(
    reportWord,
    reportType.value,
    reportNote.value,
    generateProfileId(),
    new Date().toISOString()
  );
  if (!report) {
    reportStatus.textContent = 'Hindi mabasa ang ulat. Subukang muli.';
    reportStatus.classList.add('error');
    return;
  }
  const updated = [report, ...reports].slice(0, MAX_REPORTS);
  if (!saveReports(updated)) {
    reportStatus.textContent = 'Hindi ma-imbak ang ulat sa aparatong ito. Subukang muli.';
    reportStatus.classList.add('error');
    return;
  }
  reports = updated;
  renderReports();
  closeReport();
  statusElement.textContent = 'Naka-imbak ang ulat sa aparatong ito. Ipadala ang ulat sa GitHub.';
  const opened = window.open(report.issueUrl, '_blank', 'noopener,noreferrer');
  if (!opened) {
    statusElement.textContent = 'Naka-imbak ang ulat. Buksan ang link sa GitHub sa seksyon na Mga Ulat.';
  }
}

function getNotificationFrequency() {
  try {
    const saved = localStorage.getItem(KEY_NOTIFICATION_FREQUENCY);
    if (saved === null || saved === '') {
      return 1;
    }
    const frequency = Number(saved);
    return [0, 1, 2, 7].includes(frequency) ? frequency : 1;
  } catch {
    return 1;
  }
}

function saveNotificationFrequency(frequency) {
  try {
    localStorage.setItem(KEY_NOTIFICATION_FREQUENCY, String(frequency));
  } catch {
  }
}

function pushNotificationsSupported() {
  return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let index = 0; index < rawData.length; index += 1) {
    output[index] = rawData.charCodeAt(index);
  }
  return output;
}

function getNotificationWords() {
  return MGA_SALITA.map(word => ({
    salita: word.salita,
    kahulugan: word.kahulugan,
    antas: getCardLevel(word)
  }));
}

async function getPushSubscription() {
  const registration = await navigator.serviceWorker.ready;
  return registration.pushManager.getSubscription();
}

async function syncNotificationSubscription(subscription) {
  const response = await fetch('api/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subscription: subscription.toJSON(),
      frequency: getNotificationFrequency(),
      profileId: currentProfileId,
      mgaSalita: getNotificationWords()
    })
  });
  if (!response.ok) {
    throw new Error('Hindi ma-imbak ang abiso.');
  }
}

function scheduleNotificationSync() {
  if (!pushNotificationsSupported() || window.Notification.permission !== 'granted') {
    return;
  }
  clearTimeout(notificationSyncTimer);
  notificationSyncTimer = setTimeout(async () => {
    try {
      const subscription = await getPushSubscription();
      if (subscription) {
        await syncNotificationSubscription(subscription);
      }
    } catch {
    }
  }, 1000);
}

async function renderNotificationSettings() {
  notificationFrequency.value = String(getNotificationFrequency());
  if (!pushNotificationsSupported()) {
    notificationEnable.disabled = true;
    notificationDisable.hidden = true;
    notificationStatus.textContent = 'Hindi suportado ang abiso sa aparatong ito.';
    return;
  }
  if (window.Notification.permission === 'denied') {
    notificationEnable.disabled = true;
    notificationDisable.hidden = true;
    notificationStatus.textContent = 'Kailangan munang payagan ang abiso sa mga setting ng aparatong ito.';
    return;
  }
  notificationEnable.disabled = false;
  try {
    const subscription = await getPushSubscription();
    notificationDisable.hidden = !subscription;
    notificationEnable.disabled = Boolean(subscription);
    notificationStatus.textContent = subscription ? 'Naka-bukas ang abiso.' : '';
  } catch {
    notificationDisable.hidden = true;
    notificationEnable.disabled = false;
    notificationStatus.textContent = 'Hindi masuri ang kasalukuyang abiso.';
  }
}

async function enableNotifications() {
  if (!pushNotificationsSupported()) {
    notificationStatus.textContent = 'Hindi suportado ang abiso sa aparatong ito.';
    return;
  }
  const frequency = getNotificationFrequency();
  if (!frequency) {
    notificationStatus.textContent = 'Piliin muna ang dalas ng abiso.';
    return;
  }
  notificationEnable.disabled = true;
  let activated = false;
  try {
    const permission = await window.Notification.requestPermission();
    if (permission !== 'granted') {
      notificationStatus.textContent = 'Kailangan munang payagan ang abiso.';
      return;
    }
    const configResponse = await fetch('api/notifications?action=config');
    if (!configResponse.ok) {
      notificationStatus.textContent = 'Hindi pa naka-configure ang server ng abiso.';
      return;
    }
    const config = await configResponse.json();
    if (!config.publicKey) {
      throw new Error('Walang public key.');
    }
    if (config.configuration) {
      if (!config.configuration.redis) {
        notificationStatus.textContent = 'Hindi nakatakda ang imbakan ng abiso.';
        return;
      }
      if (!config.configuration.vapid) {
        notificationStatus.textContent = 'Hindi kumpleto ang VAPID na setting.';
        return;
      }
      if (!config.configuration.cron) {
        notificationStatus.textContent = 'Hindi nakatakda ang iskedyul ng abiso.';
        return;
      }
    }
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(config.publicKey)
      });
    }
    await syncNotificationSubscription(subscription);
    saveNotificationFrequency(frequency);
    activated = true;
    notificationDisable.hidden = false;
    notificationStatus.textContent = 'Naka-bukas ang abiso.';
  } catch {
    notificationStatus.textContent = window.Notification.permission === 'denied'
      ? 'Kailangan munang payagan ang abiso sa mga setting ng aparatong ito.'
      : 'Hindi maitakda ang abiso. Subukang muli.';
    try {
      const subscription = await getPushSubscription();
      notificationDisable.hidden = !subscription;
    } catch {
    }
  } finally {
    notificationEnable.disabled = activated || !pushNotificationsSupported();
  }
}

async function disableNotifications() {
  let subscription = null;
  try {
    subscription = await getPushSubscription();
  } catch {
  }
  if (subscription) {
    try {
      await fetch('api/notifications', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: subscription.endpoint })
      });
    } catch {
    }
    try {
      await subscription.unsubscribe();
    } catch {
      notificationStatus.textContent = 'Hindi maitigil ang abiso. Subukang muli.';
      return;
    }
  }
  saveNotificationFrequency(0);
  notificationFrequency.value = '0';
  notificationDisable.hidden = true;
  notificationEnable.disabled = !pushNotificationsSupported();
  notificationStatus.textContent = 'Naka-patay na ang abiso.';
}

async function changeNotificationFrequency() {
  const frequency = Number(notificationFrequency.value);
  saveNotificationFrequency(frequency);
  if (!pushNotificationsSupported()) {
    return;
  }
  try {
    const subscription = await getPushSubscription();
    if (!subscription) {
      notificationStatus.textContent = frequency ? 'Naka-imbak ang dalas ng abiso.' : 'Naka-patay na ang abiso.';
      return;
    }
    if (!frequency) {
      await disableNotifications();
      return;
    }
    await syncNotificationSubscription(subscription);
    notificationStatus.textContent = 'Naitala ang bagong dalas.';
  } catch {
    notificationStatus.textContent = 'Hindi ma-update ang dalas ng abiso.';
  }
}

function openCardByWord(wordName) {
  const word = MGA_SALITA.find(item => item.salita === wordName);
  if (!word) {
    return false;
  }
  categoryIndex = kategories.indexOf(word.kategorya);
  lista = MGA_SALITA.filter(item => item.kategorya === word.kategorya);
  indeks = lista.findIndex(item => item.salita === word.salita);
  nakabaliktad = true;
  cardCategoryButton.textContent = `Kategorya: ${word.kategorya}`;
  cardCategoryList.hidden = true;
  cardCategoryButton.setAttribute('aria-expanded', 'false');
  switchView('cards');
  return true;
}

function loadInitialCard() {
  const search = window.location ? window.location.search : '';
  const linkedWord = new URLSearchParams(search).get('card');
  if (linkedWord && openCardByWord(linkedWord)) {
    return;
  }
  loadCategory(Math.floor(Math.random() * kategories.length), false, false, true);
}

function captureDictionaryReturn(view) {
  const scrollPosition = window.scrollY || document.documentElement.scrollTop || 0;
  const testAdvanceRemaining = testAdvanceTimer !== null
    ? Math.max(0, 800 - (Date.now() - testAdvanceStartedAt))
    : null;
  dictionaryReturnState = {
    view,
    scrollPosition,
    testAdvanceRemaining,
    returnFocus: document.activeElement?.classList?.contains('word-link') ? document.activeElement : null
  };
  dictionaryBack.textContent = `Bumalik sa ${VIEW_LABELS[view] || 'Nakaraan'}`;
}

function restoreDictionaryReturn() {
  const state = dictionaryReturnState;
  if (!state) {
    switchView('cards');
    return;
  }
  dictionaryReturnState = null;
  switchView(state.view, true);
  if (state.view === 'test' && state.testAdvanceRemaining !== null) {
    testAdvanceStartedAt = Date.now();
    testAdvanceTimer = setTimeout(() => {
      testAdvanceTimer = null;
      testAdvanceStartedAt = 0;
      pickTestWord();
    }, state.testAdvanceRemaining);
  }
  const restore = () => {
    window.scrollTo(0, state.scrollPosition);
    if (state.returnFocus && typeof state.returnFocus.focus === 'function') {
      state.returnFocus.focus();
    }
  };
  if (typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(restore);
  } else {
    restore();
  }
}

function switchView(view, restoreState = false) {
  const previousView = currentView;
  if (view === 'dictionary' && previousView !== 'dictionary' && !restoreState) {
    captureDictionaryReturn(previousView);
  }
  if (previousView === 'dictionary' && view !== 'dictionary' && !restoreState) {
    dictionaryReturnState = null;
  }
  clearTestAdvance();
  const preserveCollection = view === 'collection' && previousView === 'word' && collectionList.children.length > 0;
  currentView = view;
  const isCards = view === 'cards';
  const isTest = view === 'test';
  const isProfiles = view === 'profiles';
  const isDictionary = view === 'dictionary';
  const isGrammar = view === 'grammar';
  const isReports = view === 'reports';
  const isCollection = view === 'collection';
  const isWord = view === 'word';
  const isNotifications = view === 'notifications';
  sectionMenu.value = isWord ? 'collection' : view;
  cardsView.hidden = !isCards;
  testView.hidden = !isTest;
  profileView.hidden = !isProfiles;
  dictionaryView.hidden = !isDictionary;
  grammarView.hidden = !isGrammar;
  reportsView.hidden = !isReports;
  collectionView.hidden = !isCollection;
  wordView.hidden = !isWord;
  notificationView.hidden = !isNotifications;
  if (restoreState) {
    return;
  }
  if (isCards) {
    render();
  } else if (isTest) {
    itigilPagsasalita();
    pickTestWord();
  } else if (isProfiles) {
    itigilPagsasalita();
    renderProfileList();
  } else if (isDictionary) {
    itigilPagsasalita();
    if (dictionaryInput.value.trim()) {
      performDictionarySearch();
    } else {
      dictionaryResults.replaceChildren();
      dictionaryStatus.textContent = 'Hanapin ang salita.';
    }
  } else if (isGrammar) {
    itigilPagsasalita();
    if (!grammarList.children.length) {
      renderGrammar();
    }
  } else if (isReports) {
    itigilPagsasalita();
    renderReports();
  } else if (isCollection) {
    itigilPagsasalita();
    if (preserveCollection) {
      const scrollPosition = collectionScrollPosition;
      const restoreScroll = () => window.scrollTo(0, scrollPosition);
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(restoreScroll);
      } else {
        restoreScroll();
      }
    } else {
      renderCollection();
    }
  } else if (isWord) {
    itigilPagsasalita();
  } else if (isNotifications) {
    itigilPagsasalita();
    renderNotificationSettings();
  }
}

function imageEvents() {
  larawan.addEventListener('load', () => {
    larawan.style.display = 'block';
  });
  larawan.addEventListener('error', () => {
    larawan.style.display = 'none';
  });
  testLarawan.addEventListener('load', () => {
    testLarawan.style.display = 'block';
  });
  testLarawan.addEventListener('error', () => {
    testLarawan.style.display = 'none';
  });
  wordImage.addEventListener('load', () => {
    wordImage.style.display = 'block';
  });
  wordImage.addEventListener('error', () => {
    wordImage.style.display = 'none';
  });
}

imageEvents();

kardElement.addEventListener('click', event => {
  if (event.target.closest('button, a')) {
    return;
  }
  if (!suppressClick) {
    toggleFlip();
    magsalita(lista[indeks].salita, kardElement, bundledSpeechPath(lista[indeks], 'words'));
  }
});

kardElement.addEventListener('keydown', event => {
  if (event.target !== kardElement) {
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (!suppressClick) {
      toggleFlip();
      magsalita(lista[indeks].salita, kardElement, bundledSpeechPath(lista[indeks], 'words'));
    }
  }
});

kardElement.addEventListener('touchstart', event => {
  const touch = event.changedTouches[0];
  touchStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

kardElement.addEventListener('touchend', event => {
  if (!touchStart) {
    return;
  }
  const touch = event.changedTouches[0];
  const dx = touch.clientX - touchStart.x;
  const dy = touch.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    suppressClick = true;
    if (dx < 0) {
      nextCard();
    } else {
      previousCard();
    }
    setTimeout(() => {
      suppressClick = false;
    }, 350);
  }
}, { passive: true });

kardElement.addEventListener('touchcancel', () => {
  touchStart = null;
}, { passive: true });

ipakitaButton.addEventListener('click', toggleFlip);
nakaraanButton.addEventListener('click', previousCard);
susunodButton.addEventListener('click', nextCard);
balasahinButton.addEventListener('click', shuffleCards);
pakingganButton.addEventListener('click', () => {
  magsalita(lista[indeks].salita, pakingganButton, bundledSpeechPath(lista[indeks], 'words'));
});
pakingganHalimbawaButton.addEventListener('click', () => {
  magsalita(lista[indeks].halimbawa, pakingganHalimbawaButton, bundledSpeechPath(lista[indeks], 'examples'));
});
salita.addEventListener('click', event => {
  event.stopPropagation();
  openDictionary(lista[indeks].salita);
});
cardCategoryButton.addEventListener('click', () => toggleCategoryList(cardCategoryButton, cardCategoryList));
testCategoryButton.addEventListener('click', () => toggleCategoryList(testCategoryButton, testCategoryList));
sectionMenu.addEventListener('change', () => switchView(sectionMenu.value));
grammarLevel.addEventListener('change', renderGrammar);
reportCardButton.addEventListener('click', () => openReport(lista[indeks]));
wordReportButton.addEventListener('click', () => openReport(collectionWord));
reportForm.addEventListener('submit', submitReport);
reportCancel.addEventListener('click', closeReport);
reportModal.addEventListener('click', event => {
  if (event.target === reportModal) {
    closeReport();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !reportModal.hidden) {
    closeReport();
  }
});
notificationEnable.addEventListener('click', enableNotifications);
notificationDisable.addEventListener('click', disableNotifications);
notificationFrequency.addEventListener('change', changeNotificationFrequency);
testCheck.addEventListener('click', checkTestAnswer);
testNext.addEventListener('click', pickTestWord);
testInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    checkTestAnswer();
  }
});
profileAdd.addEventListener('click', addProfile);
profileNameInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addProfile();
  }
});
dictionarySearch.addEventListener('click', performDictionarySearch);
dictionaryBack.addEventListener('click', restoreDictionaryReturn);
wordBack.addEventListener('click', () => switchView('collection'));
dictionaryInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    performDictionarySearch();
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data && event.data.type === 'open-card') {
      openCardByWord(event.data.word);
    }
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      statusElement.textContent = 'Hindi maitakda ang suportang walang internet.';
    });
  });
}

buildCategoryOptions(cardCategoryList, false, selectCardCategory);
buildCategoryOptions(testCategoryList, true, selectTestCategory);
testCategoryButton.textContent = 'Lahat ng Kategorya';
reports = loadReports();
renderGrammar();
renderReports();
initializeProfiles();
loadInitialCard();
renderNotificationSettings();
scheduleNotificationSync();

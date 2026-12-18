const KEY_NALALAMAN = 'tagalog-kard-nalaman-v1';
const KEY_ANTIAS = 'tagalog-kard-antias-v1';
const INTERVALS = [1, 1, 1, 2, 4, 7, 14, 28];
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
const nalalamanCount = document.getElementById('nalalaman');
const statusElement = document.getElementById('status');
const pinagmulan = document.getElementById('pinagmulan');
const ipakitaButton = document.getElementById('ipakita');
const nakaraanButton = document.getElementById('nakaraan');
const susunodButton = document.getElementById('susunod');
const balasahinButton = document.getElementById('balasahin');
const alamButton = document.getElementById('alam');
const pakingganButton = document.getElementById('pakinggan');
const pakingganHalimbawaButton = document.getElementById('pakinggan-halimbawa');
const cardsView = document.getElementById('cards-view');
const testView = document.getElementById('test-view');
const tabCards = document.getElementById('tab-cards');
const tabTest = document.getElementById('tab-test');
const testImageWrap = document.getElementById('test-image-wrap');
const testSimbolo = document.getElementById('test-simbolo');
const testLarawan = document.getElementById('test-larawan');
const testCount = document.getElementById('test-count');
const testLevel = document.getElementById('test-level');
const testInput = document.getElementById('test-input');
const testCheck = document.getElementById('test-check');
const testFeedback = document.getElementById('test-feedback');
const testNext = document.getElementById('test-next');

const kategories = [...new Set(MGA_SALITA.map(word => word.kategorya))];
let lista = [];
let categoryIndex = 0;
let indeks = 0;
let nakabaliktad = false;
let nalalaman = loadLearned();
let antas = loadAntas();
let currentView = 'cards';
let testWord = null;
let testAnswered = false;
let touchStart = null;
let suppressClick = false;
let speechId = 0;

function loadLearned() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_NALALAMAN) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function saveLearned() {
  try {
    localStorage.setItem(KEY_NALALAMAN, JSON.stringify([...nalalaman]));
    return true;
  } catch {
    return false;
  }
}

function defaultRecord() {
  return { antas: 1, hulingAraw: null, araw: null, bilang: 0 };
}

function loadAntas() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY_ANTIAS) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

function saveAntas() {
  try {
    localStorage.setItem(KEY_ANTIAS, JSON.stringify(antas));
    return true;
  } catch {
    return false;
  }
}

function getRecord(word) {
  if (!antas[word]) {
    antas[word] = defaultRecord();
  }
  const record = antas[word];
  record.antas = Math.min(8, Math.max(1, Number(record.antas) || 1));
  record.bilang = Number(record.bilang) || 0;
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
  saveAntas();
  return { antas: record.antas, leveledUp };
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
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
    null;
}

function itigilPagsasalita() {
  speechId += 1;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  document.querySelectorAll('.nagsasalita').forEach(element => {
    element.classList.remove('nagsasalita');
  });
}

function magsalita(text, element) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    statusElement.textContent = 'Hindi suportado ang pagbigkas sa aparatong ito.';
    return;
  }
  itigilPagsasalita();
  const currentId = speechId;
  const Utterance = window.SpeechSynthesisUtterance;
  const utterance = new Utterance(text);
  const voice = piliinTinig();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = 'fil-PH';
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
  bilang.textContent = `${indeks + 1} / ${lista.length}`;
  pagUnlad.max = lista.length;
  pagUnlad.value = indeks + 1;
  nalalamanCount.textContent = `Nalaman na: ${nalalaman.size} / ${MGA_SALITA.length}`;
  kategorya.textContent = word.kategorya;
  kategoryaLikod.textContent = word.kategorya;
  simbolo.textContent = word.simbolo;
  larawan.style.display = 'block';
  larawan.alt = `Larawan ng ${word.kategorya}`;
  larawan.src = word.larawan;
  salita.textContent = capitalize(word.salita);
  bigkas.textContent = word.bigkas;
  kahulugan.textContent = word.kahulugan;
  halimbawa.textContent = word.halimbawa;
  pinagmulan.href = word.pinagmulan;
  const isLearned = nalalaman.has(word.salita);
  alamButton.classList.toggle('nalalaman', isLearned);
  alamButton.setAttribute('aria-pressed', String(isLearned));
  statusElement.textContent = '';
  updateFlip();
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

function loadCategory(newIndex, shouldShuffle = false, startAtEnd = false) {
  categoryIndex = (newIndex + kategories.length) % kategories.length;
  lista = MGA_SALITA.filter(word => word.kategorya === kategories[categoryIndex]);
  if (shouldShuffle) {
    shuffleArray(lista);
  }
  indeks = startAtEnd ? lista.length - 1 : 0;
  nakabaliktad = false;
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

function markLearned() {
  const word = lista[indeks];
  if (nalalaman.has(word.salita)) {
    statusElement.textContent = 'Nalaman na ito.';
    return;
  }
  nalalaman.add(word.salita);
  const saved = saveLearned();
  render();
  statusElement.textContent = saved ? `Nalaman na ang “${word.salita}”.` : 'Nalaman na, pero hindi ma-imbak sa aparatong ito.';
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

function renderTest() {
  if (!testWord) {
    testImageWrap.hidden = true;
    testInput.value = '';
    testInput.disabled = true;
    testCheck.disabled = true;
    testNext.hidden = true;
    testFeedback.textContent = 'Nakatapos ka na ng lahat para sa araw na ito.';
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
  const dueWords = MGA_SALITA.filter(isDue);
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
  testNext.hidden = false;
  if (isCorrect) {
    const result = recordCorrect(testWord);
    testFeedback.textContent = result.leveledUp ? `Tama! Antas na: ${result.antas}.` : 'Tama!';
  } else {
    testFeedback.textContent = `Ang tamang salita ay “${testWord.salita}”.`;
  }
  updateTestMeta();
}

function switchView(view) {
  currentView = view;
  const isCards = view === 'cards';
  cardsView.hidden = !isCards;
  testView.hidden = isCards;
  tabCards.classList.toggle('active', isCards);
  tabTest.classList.toggle('active', !isCards);
  tabCards.setAttribute('aria-selected', String(isCards));
  tabTest.setAttribute('aria-selected', String(!isCards));
  if (isCards) {
    render();
  } else {
    itigilPagsasalita();
    pickTestWord();
  }
}

function handleImageSpeak(event) {
  event.stopPropagation();
  if (!suppressClick && currentView === 'cards') {
    magsalita(lista[indeks].salita, event.currentTarget);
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
}

imageEvents();
larawan.addEventListener('click', handleImageSpeak);
simbolo.addEventListener('click', handleImageSpeak);

kardElement.addEventListener('click', event => {
  if (event.target.closest('button, a, img, .simbolo')) {
    return;
  }
  if (!suppressClick) {
    toggleFlip();
  }
});

kardElement.addEventListener('keydown', event => {
  if (event.target !== kardElement) {
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    toggleFlip();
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
alamButton.addEventListener('click', markLearned);
pakingganButton.addEventListener('click', () => {
  magsalita(lista[indeks].salita, pakingganButton);
});
pakingganHalimbawaButton.addEventListener('click', () => {
  magsalita(lista[indeks].halimbawa, pakingganHalimbawaButton);
});
tabCards.addEventListener('click', () => switchView('cards'));
tabTest.addEventListener('click', () => switchView('test'));
testCheck.addEventListener('click', checkTestAnswer);
testNext.addEventListener('click', pickTestWord);
testInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    checkTestAnswer();
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      statusElement.textContent = 'Hindi maitakda ang suportang walang internet.';
    });
  });
}

loadCategory(0, false);

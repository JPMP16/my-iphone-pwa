const KEY_NALALAMAN = 'tagalog-kard-nalaman-v1';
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

let lista = [...MGA_SALITA];
let indeks = 0;
let nakabaliktad = false;
let nalalaman = loadLearned();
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
  document.querySelectorAll('.nagsasalita').forEach(button => {
    button.classList.remove('nagsasalita');
  });
}

function magsalita(text, button) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    statusElement.textContent = 'Hindi suportado ang pagbigkas sa aparatong ito.';
    return;
  }
  itigilPagsasalita();
  const currentId = speechId;
  const utterance = new SpeechSynthesisUtterance(text);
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
      button.classList.add('nagsasalita');
    }
  };
  utterance.onend = () => {
    if (currentId === speechId) {
      button.classList.remove('nagsasalita');
    }
  };
  utterance.onerror = () => {
    if (currentId === speechId) {
      button.classList.remove('nagsasalita');
    }
  };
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
  nalalamanCount.textContent = `Nalaman na: ${nalalaman.size} / ${lista.length}`;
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

function showCard(newIndex) {
  indeks = (newIndex + lista.length) % lista.length;
  nakabaliktad = false;
  render();
}

function nextCard() {
  showCard(indeks + 1);
}

function previousCard() {
  showCard(indeks - 1);
}

function shuffleCards() {
  for (let i = lista.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  indeks = 0;
  nakabaliktad = false;
  render();
  statusElement.textContent = 'Na-balasahin na ang mga kard.';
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

imageEvents();

function imageEvents() {
  larawan.addEventListener('load', () => {
    larawan.style.display = 'block';
  });
  larawan.addEventListener('error', () => {
    larawan.style.display = 'none';
  });
}

kardElement.addEventListener('click', event => {
  if (event.target.closest('button, a')) {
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

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      statusElement.textContent = 'Hindi maitakda ang suportang walang internet.';
    });
  });
}

render();

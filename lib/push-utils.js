function normalizeFrequency(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const frequency = Number(value);
  if (frequency === 0) {
    return 0;
  }
  return Number.isInteger(frequency) && frequency >= 1 && frequency <= 365 ? frequency : null;
}

function normalizeWords(input) {
  if (!Array.isArray(input)) {
    return [];
  }
  const words = [];
  const seen = new Set();
  input.slice(0, 1000).forEach(item => {
    if (!item || typeof item.salita !== 'string' || typeof item.kahulugan !== 'string') {
      return;
    }
    const salita = item.salita.trim().slice(0, 100);
    const kahulugan = item.kahulugan.trim().slice(0, 1200);
    if (!salita || !kahulugan || seen.has(salita)) {
      return;
    }
    const numericLevel = Number(item.antas);
    const antas = Number.isFinite(numericLevel)
      ? Math.min(8, Math.max(1, Math.round(numericLevel)))
      : 1;
    seen.add(salita);
    words.push({ salita, kahulugan, antas });
  });
  return words;
}

function chooseWordOfTheDay(input, random = Math.random) {
  const words = normalizeWords(input);
  if (!words.length) {
    return null;
  }
  const lowestLevel = Math.min(...words.map(word => word.antas));
  const candidates = words.filter(word => word.antas === lowestLevel);
  const index = Math.max(0, Math.min(candidates.length - 1, Math.floor(random() * candidates.length)));
  return candidates[index];
}

function buildNotificationPayload(word, date) {
  return {
    title: 'Salita ng Araw',
    body: `${word.salita}: ${word.kahulugan}`,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: `salita-ng-araw-${date}`,
    data: {
      word: word.salita,
      url: `?card=${encodeURIComponent(word.salita)}`
    }
  };
}

function isNotificationDue(record, today = new Date()) {
  if (!record) {
    return false;
  }
  const frequency = Number(record.frequency);
  if (!Number.isInteger(frequency) || frequency < 1) {
    return false;
  }
  if (!record.lastSentDate) {
    return true;
  }
  const lastSent = new Date(`${record.lastSentDate}T00:00:00Z`);
  if (Number.isNaN(lastSent.getTime())) {
    return true;
  }
  const nextSend = new Date(lastSent);
  nextSend.setUTCDate(nextSend.getUTCDate() + frequency);
  return nextSend.getTime() <= today.getTime();
}

module.exports = {
  normalizeFrequency,
  normalizeWords,
  chooseWordOfTheDay,
  buildNotificationPayload,
  isNotificationDue
};

const DEFAULT_SPEECH_VOICE = 'fil-PH-AngeloNeural';
const MAX_SPEECH_LENGTH = 500;

function normalizeSpeechText(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/\s+/g, ' ').trim();
}

function isValidSpeechText(text) {
  return text.length > 0 && text.length <= MAX_SPEECH_LENGTH;
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSpeechSSML(text, voice = DEFAULT_SPEECH_VOICE) {
  const safeVoice = typeof voice === 'string' && /^[a-zA-Z0-9:-]+$/.test(voice)
    ? voice
    : DEFAULT_SPEECH_VOICE;
  return `<speak version="1.0" xml:lang="fil-PH"><voice xml:lang="fil-PH" name="${safeVoice}"><prosody rate="0.9">${escapeXml(text)}</prosody></voice></speak>`;
}

module.exports = {
  DEFAULT_SPEECH_VOICE,
  MAX_SPEECH_LENGTH,
  normalizeSpeechText,
  isValidSpeechText,
  buildSpeechSSML
};

const {
  DEFAULT_SPEECH_VOICE,
  normalizeSpeechText,
  isValidSpeechText,
  buildSpeechSSML
} = require('../lib/speech-utils');

function requestText(req) {
  if (req.query && typeof req.query.text === 'string') {
    return req.query.text;
  }
  try {
    return new URL(req.url, 'https://placeholder.local').searchParams.get('text') || '';
  } catch {
    return '';
  }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Hindi suportado ang paraan na ito.' });
  }
  const text = normalizeSpeechText(requestText(req));
  if (!isValidSpeechText(text)) {
    return res.status(400).json({ error: 'I-type ang tamang haba ng teksto.' });
  }
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region || !/^[a-z0-9-]+$/i.test(region)) {
    return res.status(503).json({ error: 'Hindi pa naka-configure ang online na boses.' });
  }
  const voice = process.env.AZURE_SPEECH_VOICE || DEFAULT_SPEECH_VOICE;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'TagalogPWA/1.0'
      },
      body: buildSpeechSSML(text, voice),
      signal: controller.signal
    });
    if (!response.ok) {
      console.error('speech-provider-error', JSON.stringify({ statusCode: response.status }));
      return res.status(502).json({ error: 'Hindi maalala ang online na boses.' });
    }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('audio/')) {
      return res.status(502).json({ error: 'Hindi maalala ang online na boses.' });
    }
    const audio = Buffer.from(await response.arrayBuffer());
    if (!audio.length) {
      return res.status(502).json({ error: 'Hindi maalala ang online na boses.' });
    }
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(audio.length));
    res.setHeader('Cache-Control', 'private, max-age=86400');
    return res.status(200).send(audio);
  } catch (error) {
    console.error('speech-provider-error', JSON.stringify({
      name: error && error.name ? error.name : 'Error'
    }));
    return res.status(502).json({ error: 'Hindi maalala ang online na boses.' });
  } finally {
    clearTimeout(timeout);
  }
};

const fs = require('fs');
const path = require('path');
const { buildSpeechSSML, DEFAULT_SPEECH_VOICE } = require('../lib/speech-utils');

const root = path.join(__dirname, '..');
const prefix = 'const MGA_SALITA = ';
const source = fs.readFileSync(path.join(root, 'words.js'), 'utf8');
const words = JSON.parse(source.slice(prefix.length).trim().replace(/;$/, ''));
const endpoint = process.env.SPEECH_API_URL;
const key = process.env.AZURE_SPEECH_KEY;
const region = process.env.AZURE_SPEECH_REGION;
const voice = process.env.AZURE_SPEECH_VOICE || DEFAULT_SPEECH_VOICE;

if (!endpoint && (!key || !region || !/^[a-z0-9-]+$/i.test(region))) {
  throw new Error('Set SPEECH_API_URL or AZURE_SPEECH_KEY and AZURE_SPEECH_REGION.');
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function audioPath(word, type) {
  return path.join('audio', type, `${slugify(word.salita)}.mp3`);
}

const tasks = words.flatMap((word, index) => [
  { text: word.salita, file: audioPath(word, 'words'), label: `word ${index + 1}` },
  { text: word.halimbawa, file: audioPath(word, 'examples'), label: `example ${index + 1}` }
]);

async function requestAudio(text) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    let response;
    if (endpoint) {
      const url = new URL(endpoint);
      url.searchParams.set('text', text);
      response = await fetch(url, { headers: { Accept: 'audio/mpeg' }, signal: controller.signal });
    } else {
      response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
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
    }
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('audio/')) {
      throw new Error(`Expected audio, received ${contentType || 'unknown content type'}`);
    }
    const audio = Buffer.from(await response.arrayBuffer());
    if (!audio.length) {
      throw new Error('Empty audio response');
    }
    return audio;
  } finally {
    clearTimeout(timeout);
  }
}

async function generate(task) {
  const destination = path.join(root, task.file);
  if (fs.existsSync(destination) && fs.statSync(destination).size > 0) {
    return true;
  }
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const audio = await requestAudio(task.text);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      const temporary = `${destination}.${process.pid}.tmp`;
      fs.writeFileSync(temporary, audio);
      fs.renameSync(temporary, destination);
      return false;
    } catch (error) {
      lastError = error;
      if (error.status && error.status >= 400 && error.status < 500 && error.status !== 429) {
        break;
      }
      if (attempt < 3) {
        await new Promise(resolve => setTimeout(resolve, attempt * 2000));
      }
    }
  }
  throw new Error(`${task.label}: ${lastError ? lastError.message : 'generation failed'}`);
}

async function main() {
  const failures = [];
  let cursor = 0;
  let completed = 0;
  async function worker() {
    while (cursor < tasks.length) {
      const task = tasks[cursor];
      cursor += 1;
      try {
        await generate(task);
        completed += 1;
        if (completed % 25 === 0 || completed === tasks.length) {
          console.log(`Processed ${completed}/${tasks.length}`);
        }
      } catch (error) {
        failures.push(error.message);
        console.error(error.message);
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, () => worker()));
  if (failures.length) {
    throw new Error(`${failures.length} clips failed. Rerun the script to resume.`);
  }
  const files = tasks.map(task => `./${task.file.split(path.sep).join('/')}`);
  fs.writeFileSync(path.join(root, 'audio-manifest.js'), `self.AUDIO_FILES = ${JSON.stringify(files, null, 2)};\n`);
  console.log(`Generated ${tasks.length} clips and audio-manifest.js`);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

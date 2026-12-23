const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const output = path.join(root, 'dist');
const files = [
  'index.html',
  'style.css',
  'app.js',
  'words.js',
  'grammar.js',
  'dictionary-data.js',
  'report-utils.js',
  'audio-manifest.js',
  'manifest.json',
  'sw.js',
  'icon.svg',
  'icon-192.png',
  'icon-512.png'
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
files.forEach(file => {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
});
fs.cpSync(path.join(root, 'audio'), path.join(output, 'audio'), { recursive: true });

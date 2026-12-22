const test = require('node:test');
const assert = require('node:assert/strict');
const {
  REPORT_REPOSITORY,
  reportFieldLabel,
  buildReportIssueUrl,
  normalizeReport,
  createCardReport
} = require('../report-utils');

const word = {
  salita: 'tinapay',
  kategorya: 'Pagkain 1',
  kahulugan: 'Pagkain na gawa sa harina at tubig.',
  larawan: 'https://openmoji.org/data/color/svg/1F35E.svg',
  pinagmulan: 'https://openmoji.org/library/emoji-1F35E/'
};

test('report field labels use Tagalog', () => {
  assert.equal(reportFieldLabel('image'), 'Larawan');
  assert.equal(reportFieldLabel('description'), 'Kahulugan');
  assert.equal(reportFieldLabel('other'), 'Bahagi');
});

test('createCardReport preserves card context and builds a prefilled GitHub URL', () => {
  const report = createCardReport(word, 'image', '  Palitan ang larawan.  ', 'report-1', '2026-12-18T12:00:00.000Z');
  assert.equal(report.id, 'report-1');
  assert.equal(report.salita, 'tinapay');
  assert.equal(report.kategorya, 'Pagkain 1');
  assert.equal(report.bahagi, 'image');
  assert.equal(report.detalye, 'Palitan ang larawan.');
  assert.equal(report.kahulugan, word.kahulugan);
  const url = new URL(report.issueUrl);
  assert.equal(url.origin + url.pathname, `https://github.com/${REPORT_REPOSITORY}/issues/new`);
  assert.equal(url.searchParams.get('title'), '[Ulat] tinapay: Larawan');
  const body = url.searchParams.get('body');
  assert.match(body, /Kard: tinapay/);
  assert.match(body, /Detalye: Palitan ang larawan\./);
  assert.match(body, /Larawan: https:\/\/openmoji\.org/);
  assert.match(body, /Naiulat: 2026-12-18T12:00:00\.000Z/);
});

test('normalizeReport rejects invalid records and unsafe links', () => {
  assert.equal(normalizeReport(null), null);
  assert.equal(normalizeReport({ salita: 'tinapay' }), null);
  const report = normalizeReport({
    id: 'report-2',
    salita: 'tinapay',
    kategorya: 'Pagkain 1',
    bahagi: 'description',
    createdAt: '2026-12-18T12:00:00.000Z',
    larawan: 'javascript:alert(1)',
    pinagmulan: 'http://example.com',
    issueUrl: 'https://example.com/not-github'
  });
  assert.equal(report.larawan, '');
  assert.equal(report.pinagmulan, '');
  assert.ok(report.issueUrl.startsWith(`https://github.com/${REPORT_REPOSITORY}/issues/new?`));
  assert.doesNotMatch(report.issueUrl, /example\.com|javascript/);
});

test('buildReportIssueUrl handles missing optional details', () => {
  const url = new URL(buildReportIssueUrl({
    salita: 'tubig',
    kategorya: 'Pagkain 1',
    bahagi: 'description',
    createdAt: '2026-12-18T12:00:00.000Z'
  }));
  assert.match(url.searchParams.get('body'), /Detalye: Wala\./);
  assert.match(url.searchParams.get('body'), /Kahulugan: Wala\./);
});

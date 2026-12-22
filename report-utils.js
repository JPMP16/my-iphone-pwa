const REPORT_REPOSITORY = 'JPMP16/my-iphone-pwa';
const REPORT_ISSUE_BASE = `https://github.com/${REPORT_REPOSITORY}/issues/new`;

function reportFieldLabel(field) {
  if (field === 'image') {
    return 'Larawan';
  }
  if (field === 'description') {
    return 'Kahulugan';
  }
  return 'Bahagi';
}

function cleanReportText(value, maximum) {
  return typeof value === 'string' ? value.trim().slice(0, maximum) : '';
}

function safeReportUrl(value) {
  if (typeof value !== 'string') {
    return '';
  }
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function buildReportIssueUrl(report) {
  if (!report || typeof report !== 'object') {
    return '';
  }
  const salita = cleanReportText(report.salita, 100);
  const kategorya = cleanReportText(report.kategorya, 100);
  const bahagi = reportFieldLabel(report.bahagi);
  const detalye = cleanReportText(report.detalye, 1000) || 'Wala.';
  const kahulugan = cleanReportText(report.kahulugan, 1200) || 'Wala.';
  const larawan = safeReportUrl(report.larawan) || 'Wala.';
  const pinagmulan = safeReportUrl(report.pinagmulan) || 'Wala.';
  const createdAt = cleanReportText(report.createdAt, 100);
  const title = `[Ulat] ${salita}: ${bahagi}`;
  const body = [
    `Kard: ${salita}`,
    `Kategorya: ${kategorya}`,
    `Bahagi: ${bahagi}`,
    `Detalye: ${detalye}`,
    `Kahulugan: ${kahulugan}`,
    `Larawan: ${larawan}`,
    `Pinagmulan: ${pinagmulan}`,
    `Naiulat: ${createdAt}`
  ].join('\n');
  const params = new URLSearchParams();
  params.set('title', title);
  params.set('body', body);
  return `${REPORT_ISSUE_BASE}?${params.toString()}`;
}

function normalizeReport(report) {
  if (!report || typeof report !== 'object' || Array.isArray(report)) {
    return null;
  }
  const salita = cleanReportText(report.salita, 100);
  const kategorya = cleanReportText(report.kategorya, 100);
  const bahagi = report.bahagi === 'image' || report.bahagi === 'description' ? report.bahagi : '';
  const createdAt = cleanReportText(report.createdAt, 100);
  if (!salita || !kategorya || !bahagi || !createdAt || Number.isNaN(Date.parse(createdAt))) {
    return null;
  }
  const normalized = {
    id: cleanReportText(report.id, 100),
    salita,
    kategorya,
    bahagi,
    detalye: cleanReportText(report.detalye, 1000),
    kahulugan: cleanReportText(report.kahulugan, 1200),
    larawan: safeReportUrl(report.larawan),
    pinagmulan: safeReportUrl(report.pinagmulan),
    createdAt
  };
  normalized.issueUrl = buildReportIssueUrl(normalized);
  return normalized;
}

function createCardReport(word, bahagi, detalye, id, createdAt) {
  if (!word || typeof word !== 'object') {
    return null;
  }
  return normalizeReport({
    id,
    salita: word.salita,
    kategorya: word.kategorya,
    bahagi,
    detalye,
    kahulugan: word.kahulugan,
    larawan: word.larawan,
    pinagmulan: word.pinagmulan,
    createdAt
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    REPORT_REPOSITORY,
    reportFieldLabel,
    buildReportIssueUrl,
    normalizeReport,
    createCardReport
  };
}

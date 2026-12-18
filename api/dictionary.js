const SOURCE_ORIGIN = 'https://diksiyonaryo.ph';
const PARTS_OF_SPEECH = {
  png: 'Pangngalan',
  pnd: 'Pandiwa',
  pnr: 'Pang-uri',
  pnb: 'Pang-abay',
  pdd: 'Pandamdam'
};
const STRESS_CHARACTERS = {
  'á': 'a', 'à': 'a', 'â': 'a',
  'é': 'e', 'è': 'e', 'ê': 'e',
  'í': 'i', 'ì': 'i', 'î': 'i',
  'ó': 'o', 'ò': 'o', 'ô': 'o',
  'ú': 'u', 'ù': 'u', 'û': 'u',
  'Á': 'A', 'À': 'A', 'Â': 'A',
  'É': 'E', 'È': 'E', 'Ê': 'E',
  'Í': 'I', 'Ì': 'I', 'Î': 'I',
  'Ó': 'O', 'Ò': 'O', 'Ô': 'O',
  'Ú': 'U', 'Ù': 'U', 'Û': 'U'
};

function plainHeadword(name) {
  return name
    .replace(/[áàâéèêíìîóòôúùûÁÀÂÉÈÊÍÌÎÓÒÔÚÙÛ]/g, character => STRESS_CHARACTERS[character])
    .replace(/[•·]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function partOfSpeechLabel(code) {
  return PARTS_OF_SPEECH[code] || 'Diksyunaryo';
}

function entryFromJsonLd(item, query) {
  if (!item || !item.description) {
    return null;
  }
  const types = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
  if (!types.includes('DefinedTerm')) {
    return null;
  }
  const bigkas = String(item.name || query);
  const salita = plainHeadword(bigkas) || query;
  return {
    salita,
    bigkas,
    kategorya: partOfSpeechLabel(item.termCode),
    kahulugan: String(item.description),
    halimbawa: item.example ? String(item.example) : '',
    dictionarySource: `${SOURCE_ORIGIN}/word/${encodeURIComponent(salita)}`
  };
}

function parseDictionaryPage(html, query) {
  const entries = [];
  const seen = new Set();
  const scriptPattern = /<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptPattern.exec(html)) !== null) {
    let data;
    try {
      data = JSON.parse(match[1].trim());
    } catch {
      continue;
    }
    const items = Array.isArray(data)
      ? data
      : data && Array.isArray(data['@graph'])
        ? data['@graph']
        : [data];
    items.forEach(item => {
      const entry = entryFromJsonLd(item, query);
      if (!entry) {
        return;
      }
      const key = `${entry.salita}|${entry.kategorya}|${entry.kahulugan}`;
      if (!seen.has(key)) {
        seen.add(key);
        entries.push(entry);
      }
    });
  }
  return entries.slice(0, 20);
}

function requestQuery(req) {
  if (req.query && typeof req.query.query === 'string') {
    return req.query.query;
  }
  try {
    return new URL(req.url, 'https://placeholder.local').searchParams.get('query') || '';
  } catch {
    return '';
  }
}

module.exports = async (req, res) => {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Hindi suportado ang paraan na ito.' });
  }
  const query = requestQuery(req).trim();
  if (!query || query.length > 80) {
    return res.status(400).json({ error: 'I-type ang salita.' });
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${SOURCE_ORIGIN}/search/${encodeURIComponent(query)}`, {
      headers: {
        Accept: 'text/html',
        'User-Agent': 'Mozilla/5.0 (compatible; TagalogPWA/1.0)'
      },
      signal: controller.signal
    });
    if (!response.ok) {
      return res.status(502).json({ error: 'Hindi ma-access ang diksyunaryo.' });
    }
    const html = await response.text();
    const entries = parseDictionaryPage(html, query);
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ entries, source: SOURCE_ORIGIN });
  } catch {
    return res.status(502).json({ error: 'Hindi makakonekta sa diksyunaryo.' });
  } finally {
    clearTimeout(timeout);
  }
};

module.exports.parseDictionaryPage = parseDictionaryPage;

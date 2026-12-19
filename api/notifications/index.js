const {
  getSubscription,
  saveSubscription,
  deleteSubscription
} = require('../../lib/push-store');
const { normalizeFrequency, normalizeWords } = require('../../lib/push-utils');

async function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  if (req.readable && typeof req[Symbol.asyncIterator] === 'function') {
    let text = '';
    for await (const chunk of req) {
      text += chunk.toString();
    }
    try {
      return JSON.parse(text || '{}');
    } catch {
      return {};
    }
  }
  return {};
}

function validSubscription(subscription) {
  return Boolean(
    subscription &&
    typeof subscription.endpoint === 'string' &&
    subscription.endpoint.startsWith('https://') &&
    subscription.endpoint.length <= 4096 &&
    subscription.keys &&
    typeof subscription.keys.p256dh === 'string' &&
    subscription.keys.p256dh.length > 0 &&
    subscription.keys.p256dh.length <= 1024 &&
    typeof subscription.keys.auth === 'string' &&
    subscription.keys.auth.length > 0 &&
    subscription.keys.auth.length <= 1024
  );
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const publicKey = process.env.VAPID_PUBLIC_KEY;
      const configuration = {
        redis: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
        vapid: Boolean(publicKey && process.env.VAPID_PRIVATE_KEY && process.env.VAPID_SUBJECT),
        cron: Boolean(process.env.CRON_SECRET)
      };
      if (!publicKey) {
        return res.status(503).json({ error: 'Hindi pa naka-configure ang server ng abiso.', configuration });
      }
      return res.status(200).json({ publicKey, configuration });
    }
    if (req.method === 'POST') {
      const body = await readBody(req);
      const frequency = normalizeFrequency(body.frequency);
      if (frequency === null || !validSubscription(body.subscription)) {
        return res.status(400).json({ error: 'Di-wastong impormasyon ng abiso.' });
      }
      const words = normalizeWords(body.mgaSalita);
      if (!words.length) {
        return res.status(400).json({ error: 'Wala nang salita para sa abiso.' });
      }
      const existing = await getSubscription(body.subscription.endpoint);
      await saveSubscription({
        endpoint: body.subscription.endpoint,
        keys: {
          p256dh: body.subscription.keys.p256dh,
          auth: body.subscription.keys.auth
        },
        frequency,
        mgaSalita: words,
        profileId: String(body.profileId || 'default').slice(0, 100),
        lastSentDate: existing && existing.lastSentDate ? existing.lastSentDate : null,
        updatedAt: new Date().toISOString()
      });
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      const body = await readBody(req);
      const endpoint = body.endpoint || (body.subscription && body.subscription.endpoint);
      if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) {
        return res.status(400).json({ error: 'Di-wastong endpoint.' });
      }
      await deleteSubscription(endpoint);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Hindi suportado ang paraan na ito.' });
  } catch (error) {
    const statusCode = error && (error.statusCode || error.status);
    console.error('notification-subscription-error', JSON.stringify({
      name: error && error.name ? error.name : 'Error',
      statusCode: typeof statusCode === 'number' ? statusCode : null
    }));
    return res.status(503).json({ error: 'Hindi ma-access ang imbakan ng abiso.' });
  }
};

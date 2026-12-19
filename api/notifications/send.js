const {
  listSubscriptions,
  saveSubscription,
  deleteSubscription
} = require('../../lib/push-store');
const { chooseWordOfTheDay, buildNotificationPayload, isNotificationDue } = require('../../lib/push-utils');

function authorized(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return false;
  }
  const headers = req.headers || {};
  const cronHeader = headers['x-vercel-cron'];
  const authorization = headers.authorization || '';
  const bearer = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  return cronHeader === secret || bearer === secret;
}

function logError(event, error) {
  const statusCode = error && (error.statusCode || error.status);
  const code = error && typeof error.code === 'string' && /^[A-Z0-9_]+$/.test(error.code) ? error.code : null;
  console.error(event, JSON.stringify({
    name: error && error.name ? error.name : 'Error',
    statusCode: typeof statusCode === 'number' ? statusCode : null,
    code
  }));
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method && !['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Hindi suportado ang paraan na ito.' });
  }
  if (!process.env.CRON_SECRET) {
    return res.status(503).json({ error: 'Hindi naka-configure ang cron secret.' });
  }
  if (!authorized(req)) {
    return res.status(401).json({ error: 'Hindi awtorisado.' });
  }
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) {
    return res.status(503).json({ error: 'Hindi pa naka-configure ang VAPID.' });
  }
  try {
    const webpush = await import('web-push');
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    const records = await listSubscriptions();
    const today = new Date();
    const dueCount = records.filter(record => isNotificationDue(record, today)).length;
    console.log('word-of-day-send-started', JSON.stringify({ subscriptions: records.length, due: dueCount }));
    const date = today.toISOString().slice(0, 10);
    let sent = 0;
    let failed = 0;
    for (const record of records) {
      if (!isNotificationDue(record, today)) {
        continue;
      }
      const word = chooseWordOfTheDay(record.mgaSalita);
      if (!word) {
        continue;
      }
      const payload = buildNotificationPayload(word, date);
      try {
        await webpush.sendNotification(
          { endpoint: record.endpoint, keys: record.keys },
          JSON.stringify(payload),
          { TTL: 86400 }
        );
        await saveSubscription({
          ...record,
          lastSentDate: date,
          updatedAt: new Date().toISOString()
        });
        sent += 1;
      } catch (error) {
        failed += 1;
        logError('word-of-day-delivery-error', error);
        const statusCode = error.statusCode || error.status;
        if (statusCode === 404 || statusCode === 410) {
          try {
            await deleteSubscription(record.endpoint);
          } catch {
          }
        }
      }
    }
    console.log('word-of-day-send-completed', JSON.stringify({ sent, failed }));
    return res.status(200).json({ sent, failed });
  } catch (error) {
    logError('word-of-day-send-error', error);
    return res.status(503).json({ error: 'Hindi maipadala ang abiso.' });
  }
};

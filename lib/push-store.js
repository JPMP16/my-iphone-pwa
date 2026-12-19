const crypto = require('crypto');

const SUBSCRIPTIONS_KEY = 'tagalog-push:subscriptions';
let kvClient = null;

function getKv() {
  if (!kvClient) {
    const { Redis } = require('@upstash/redis');
    kvClient = Redis.fromEnv();
  }
  return kvClient;
}

function subscriptionId(endpoint) {
  return crypto.createHash('sha256').update(endpoint).digest('hex');
}

function storageKey(id) {
  return `tagalog-push:subscription:${id}`;
}

function parseStored(value) {
  if (!value) {
    return null;
  }
  if (typeof value !== 'string') {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

async function getSubscription(endpoint) {
  const value = await getKv().get(storageKey(subscriptionId(endpoint)));
  return parseStored(value);
}

async function saveSubscription(record) {
  const id = subscriptionId(record.endpoint);
  const stored = { ...record, id };
  const client = getKv();
  await client.set(storageKey(id), JSON.stringify(stored));
  await client.sadd(SUBSCRIPTIONS_KEY, id);
  return stored;
}

async function deleteSubscription(endpoint) {
  const id = subscriptionId(endpoint);
  const client = getKv();
  await client.del(storageKey(id));
  await client.srem(SUBSCRIPTIONS_KEY, id);
}

async function listSubscriptions() {
  const client = getKv();
  const ids = await client.smembers(SUBSCRIPTIONS_KEY);
  const values = await Promise.all(ids.map(id => client.get(storageKey(id))));
  return values.map(parseStored).filter(record => record && record.endpoint && record.keys);
}

module.exports = {
  subscriptionId,
  getSubscription,
  saveSubscription,
  deleteSubscription,
  listSubscriptions
};

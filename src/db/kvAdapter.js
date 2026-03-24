/**
 * Vercel KV Adapter (Redis-backed)
 *
 * Key schema:
 *   counter              → INCR  — auto-incrementing ID source
 *   url:{shortId}        → HASH  — { longUrl, shortId, clicks, createdAt }
 *   short:{longUrl}      → STRING — shortId (for deduplication lookup)
 */

const { kv } = require('@vercel/kv');
const { generateId } = require('../utils/base62');

async function connect() {
  // Vercel KV is connectionless — the SDK handles it transparently.
  console.log('Vercel KV adapter ready');
}

async function findByLongUrl(longUrl) {
  const shortId = await kv.get(`short:${longUrl}`);
  if (!shortId) return null;
  return kv.hgetall(`url:${shortId}`);
}

async function findByShortId(shortId) {
  return kv.hgetall(`url:${shortId}`);
}

async function create(longUrl) {
  // Atomic increment gives each link a unique, ever-increasing counter value
  const counter = await kv.incr('counter');
  const shortId = generateId(counter);
  const record = {
    longUrl,
    shortId,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  // Write both the record and the reverse-lookup key in parallel
  await Promise.all([
    kv.hset(`url:${shortId}`, record),
    kv.set(`short:${longUrl}`, shortId),
  ]);
  return record;
}

async function incrementClicks(shortId) {
  // Fire-and-forget — analytics, non-blocking
  kv.hincrby(`url:${shortId}`, 'clicks', 1);
}

module.exports = { connect, findByLongUrl, findByShortId, create, incrementClicks };

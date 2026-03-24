/**
 * DB adapter selector.
 *   DB_ADAPTER=kv    → Vercel KV (Redis) — production on Vercel
 *   DB_ADAPTER=mongo → MongoDB/Mongoose   — self-hosted / Atlas
 *   (default)        → JSON file          — local dev, zero config
 */

let adapter;
if (process.env.DB_ADAPTER === 'kv') {
  adapter = require('./kvAdapter');
} else if (process.env.DB_ADAPTER === 'mongo') {
  adapter = require('./mongoAdapter');
} else {
  adapter = require('./jsonAdapter');
}

module.exports = adapter;

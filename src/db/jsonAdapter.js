/**
 * JSON File Adapter — for local development without a MongoDB instance.
 * Stores all links in data/links.json as a simple JSON object:
 * {
 *   "counter": 5,
 *   "byShortId": { "000001": { longUrl, shortId, clicks, createdAt }, ... },
 *   "byLongUrl":  { "https://...": "000001", ... }
 * }
 */

const fs = require('fs');
const path = require('path');
const { generateId } = require('../utils/base62');

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'links.json');

function load() {
  if (!fs.existsSync(DATA_FILE)) {
    return { counter: 0, byShortId: {}, byLongUrl: {} };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function save(db) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
}

async function connect() {
  // Ensure the data directory exists on startup
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  console.log('JSON file adapter ready →', DATA_FILE);
}

async function findByLongUrl(longUrl) {
  const db = load();
  const shortId = db.byLongUrl[longUrl];
  return shortId ? db.byShortId[shortId] : null;
}

async function findByShortId(shortId) {
  const db = load();
  return db.byShortId[shortId] || null;
}

async function create(longUrl) {
  const db = load();
  db.counter += 1;
  const shortId = generateId(db.counter);
  const record = { longUrl, shortId, clicks: 0, createdAt: new Date().toISOString() };
  db.byShortId[shortId] = record;
  db.byLongUrl[longUrl] = shortId;
  save(db);
  return record;
}

async function incrementClicks(shortId) {
  // Async but not truly async — fine for a JSON file in local dev
  setImmediate(() => {
    const db = load();
    if (db.byShortId[shortId]) {
      db.byShortId[shortId].clicks += 1;
      save(db);
    }
  });
}

module.exports = { connect, findByLongUrl, findByShortId, create, incrementClicks };

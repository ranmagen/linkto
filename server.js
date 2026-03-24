require('dotenv').config();

const express = require('express');
const path = require('path');
const db = require('./src/db');
const apiRouter = require('./src/routes/api');
const redirectRouter = require('./src/routes/redirect');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Routes ────────────────────────────────────────────────────────────────────
// API: POST /api/shorten
app.use('/api', apiRouter);

// Redirect: GET /:shortId  (must come after /api to avoid conflicts)
app.use('/', redirectRouter);

// ── Start ─────────────────────────────────────────────────────────────────────
async function start() {
  await db.connect();
  app.listen(PORT, () => {
    console.log(`linkto running at ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
    console.log(`DB adapter: ${process.env.DB_ADAPTER || 'json'}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

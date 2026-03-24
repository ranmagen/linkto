require('dotenv').config();

const express = require('express');
const path = require('path');
const db = require('./src/db');
const apiRouter = require('./src/routes/api');
const redirectRouter = require('./src/routes/redirect');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Lazy DB connection — runs once on cold start, reused on warm invocations.
// Required for serverless environments (Vercel) where app.listen() is not called.
let dbReady = false;
app.use(async (req, res, next) => {
  if (!dbReady) {
    await db.connect();
    dbReady = true;
  }
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api', apiRouter);
app.use('/', redirectRouter);

// ── Export for Vercel (serverless handler) ────────────────────────────────────
module.exports = app;

// ── Local dev: start HTTP server when run directly ────────────────────────────
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`linkto running at ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
    console.log(`DB adapter: ${process.env.DB_ADAPTER || 'json'}`);
  });
}

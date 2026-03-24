const express = require('express');
const validUrl = require('valid-url');
const db = require('../db');

const router = express.Router();

/**
 * POST /api/shorten
 * Body: { "longUrl": "https://example.com/very/long/path" }
 * Returns: { shortUrl, shortId, longUrl }
 */
router.post('/shorten', async (req, res) => {
  const { longUrl } = req.body;

  // 1. Validate that longUrl is present and well-formed
  if (!longUrl) {
    return res.status(400).json({ error: 'longUrl is required.' });
  }
  if (!validUrl.isWebUri(longUrl)) {
    return res.status(400).json({ error: 'Invalid URL format. Must start with http:// or https://.' });
  }

  try {
    // 2. Check for an existing record (deduplication)
    const existing = await db.findByLongUrl(longUrl);
    if (existing) {
      const shortUrl = `${process.env.BASE_URL}/${existing.shortId}`;
      return res.json({ shortUrl, shortId: existing.shortId, longUrl, existing: true });
    }

    // 3. Create a new shortened link
    const record = await db.create(longUrl);
    const shortUrl = `${process.env.BASE_URL}/${record.shortId}`;
    return res.status(201).json({ shortUrl, shortId: record.shortId, longUrl, existing: false });
  } catch (err) {
    console.error('Error shortening URL:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;

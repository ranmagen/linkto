const express = require('express');
const db = require('../db');

const router = express.Router();

/**
 * GET /:shortId
 * Looks up the original URL and performs a 301 Permanent Redirect.
 * Also increments the click counter (analytics placeholder).
 */
router.get('/:shortId', async (req, res) => {
  const { shortId } = req.params;

  try {
    const record = await db.findByShortId(shortId);

    if (!record) {
      return res.status(404).json({ error: `Short ID "${shortId}" not found.` });
    }

    // Analytics placeholder: log the click asynchronously (non-blocking)
    db.incrementClicks(shortId);

    // 301 Permanent Redirect — browsers and search engines will cache this
    return res.redirect(301, record.longUrl);
  } catch (err) {
    console.error('Error during redirect:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;

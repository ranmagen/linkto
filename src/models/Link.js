const mongoose = require('mongoose');

const linkSchema = new mongoose.Schema({
  longUrl: {
    type: String,
    required: true,
    index: true,        // fast lookup by original URL (deduplication)
  },
  shortId: {
    type: String,
    required: true,
    unique: true,
    index: true,        // fast lookup by short ID (redirect)
  },
  clicks: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Link', linkSchema);

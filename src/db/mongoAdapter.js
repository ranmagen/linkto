const mongoose = require('mongoose');
const Link = require('../models/Link');
const { generateId } = require('../utils/base62');

async function connect() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
}

async function findByLongUrl(longUrl) {
  return Link.findOne({ longUrl });
}

async function findByShortId(shortId) {
  return Link.findOne({ shortId });
}

async function create(longUrl) {
  // Use the document count as a simple counter for ID generation.
  // For production, use a dedicated atomic counter collection.
  const count = await Link.countDocuments();
  const shortId = generateId(count + 1);
  const link = await Link.create({ longUrl, shortId });
  return link;
}

async function incrementClicks(shortId) {
  // Fire-and-forget — caller does not need to await this
  Link.updateOne({ shortId }, { $inc: { clicks: 1 } }).exec();
}

module.exports = { connect, findByLongUrl, findByShortId, create, incrementClicks };

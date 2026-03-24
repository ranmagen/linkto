/**
 * DB adapter selector.
 * Set DB_ADAPTER=mongo in .env for production (MongoDB/Mongoose).
 * Set DB_ADAPTER=json  in .env for local dev (flat JSON file, no DB needed).
 */

const adapter = process.env.DB_ADAPTER === 'mongo'
  ? require('./mongoAdapter')
  : require('./jsonAdapter');

module.exports = adapter;

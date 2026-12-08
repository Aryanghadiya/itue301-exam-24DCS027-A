const NodeCache = require('node-cache');

// Shared in-memory cache with 60-second TTL
const hubCache = new NodeCache({ stdTTL: 60 });

module.exports = hubCache;

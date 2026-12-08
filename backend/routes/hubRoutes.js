const express = require('express');
const Hub = require('../models/Hub');
const hubCache = require('../config/cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const HUBS_CACHE_KEY = 'hubs:all';

// 3. GET /api/v1/hubs (Public, cached with node-cache TTL 60s)
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    next(err);
  }
});

// 4. PATCH /api/v1/hubs/:id (Agent only - toggle isOperational and invalidate cache)
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cached hub list so the next GET fetches fresh data
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: `Hub status updated to ${hub.isOperational ? 'operational' : 'non-operational'}.`,
      hub,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const siteController = require('../controllers/siteController');
const { requireAuth } = require('../middleware/auth');

router.get('/', siteController.getSiteContent);
router.put('/', requireAuth, siteController.updateSiteContent);
router.get('/dashboard/summary', requireAuth, siteController.getDashboardSummary);

module.exports = router;

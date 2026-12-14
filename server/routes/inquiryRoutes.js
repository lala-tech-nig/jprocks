const express = require('express');
const router = express.Router();
const inquiryController = require('../controllers/inquiryController');
const { requireAuth } = require('../middleware/auth');

router.post('/', inquiryController.createInquiry);
router.get('/', requireAuth, inquiryController.listInquiries);
router.put('/:id', requireAuth, inquiryController.updateInquiry);
router.delete('/:id', requireAuth, inquiryController.deleteInquiry);

module.exports = router;

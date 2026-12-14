const express = require('express');
const router = express.Router();
const Partner = require('../models/Partner');
const createCrudController = require('../controllers/crudFactory');
const { requireAuth } = require('../middleware/auth');

const partnerCtrl = createCrudController(Partner, {
  defaultSort: { order: 1, createdAt: 1 },
  filterFields: ['category'],
});

router.get('/', partnerCtrl.list);
router.get('/:id', partnerCtrl.getOne);
router.post('/', requireAuth, partnerCtrl.create);
router.put('/:id', requireAuth, partnerCtrl.update);
router.delete('/:id', requireAuth, partnerCtrl.remove);

module.exports = router;

const express = require('express');
const router = express.Router();
const Staff = require('../models/Staff');
const createCrudController = require('../controllers/crudFactory');
const { requireAuth } = require('../middleware/auth');

const staffCtrl = createCrudController(Staff, { defaultSort: { order: 1, createdAt: 1 } });

router.get('/', staffCtrl.list);
router.get('/:id', staffCtrl.getOne);
router.post('/', requireAuth, staffCtrl.create);
router.put('/:id', requireAuth, staffCtrl.update);
router.delete('/:id', requireAuth, staffCtrl.remove);

module.exports = router;

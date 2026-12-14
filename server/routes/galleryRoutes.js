const express = require('express');
const router = express.Router();
const GalleryItem = require('../models/GalleryItem');
const createCrudController = require('../controllers/crudFactory');
const { requireAuth } = require('../middleware/auth');

const galleryCtrl = createCrudController(GalleryItem, {
  defaultSort: { order: 1, createdAt: -1 },
  filterFields: ['category'],
});

router.get('/', galleryCtrl.list);
router.get('/:id', galleryCtrl.getOne);
router.post('/', requireAuth, galleryCtrl.create);
router.put('/:id', requireAuth, galleryCtrl.update);
router.delete('/:id', requireAuth, galleryCtrl.remove);

module.exports = router;

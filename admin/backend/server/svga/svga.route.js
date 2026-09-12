const express = require('express');
const router = express.Router();
const multer = require('multer');
const { svga } = require('../../util/multer');

const SvgaController = require('./svga.controller');
const upload = multer({
  storage: svga,
});

const checkAccessWithKey = require('../../checkAccess');

// Catalog reads: Android Retrofit and the public phone-panel only send the
// static `key` header. JWT-only here 401s the backpack / store lists.
router.get('/all', checkAccessWithKey({ allowAppKey: true }), SvgaController.index);
router.get('/get', checkAccessWithKey({ allowAppKey: true }), SvgaController.get);

//create (admin only)
router.post(
  '/create',
  checkAccessWithKey({ requireAdmin: true }),
  upload.fields([{ name: 'imageVideo' }, { name: 'thumbnail' }]),
  SvgaController.store
);

//create frame (admin only)
router.post(
  '/createFrame',
  checkAccessWithKey({ requireAdmin: true }),
  upload.any(),
  SvgaController.frameStore
);

// update (admin only)
router.patch(
  '/:Id',
  checkAccessWithKey({ requireAdmin: true }),
  upload.fields([{ name: 'imageVideo' }, { name: 'thumbnail' }]),
  SvgaController.update
);

// delete (admin only)
router.delete('/:Id', checkAccessWithKey({ requireAdmin: true }), SvgaController.destroy);

// purchase (Android app + phone simulator send the static key header)
router.post('/purchase', checkAccessWithKey({ allowAppKey: true }), SvgaController.purchase);

//user select the svga or frame (Android app + phone simulator)
router.post('/select', checkAccessWithKey({ allowAppKey: true }), SvgaController.select);

// Android MyBadgesActivity calls this with only the key header
router.get('/user-purchases', checkAccessWithKey({ allowAppKey: true }), SvgaController.getUserPurchases);

// POST /frame/:Id/assign (admin only - exclusive frame assignment)
router.post(
  '/frame/:Id/assign',
  checkAccessWithKey({ requireAdmin: true }),
  SvgaController.assignFrameExclusive
);

module.exports = router;

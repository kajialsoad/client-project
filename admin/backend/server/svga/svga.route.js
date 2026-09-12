const express = require('express');
const router = express.Router();
const multer = require('multer');
const { svga } = require('../../util/multer');

const SvgaController = require('./svga.controller');
const upload = multer({
  storage: svga,
});

const checkAccessWithKey = require('../../checkAccess');

// get all svga or frame (requires authentication for security)
router.get('/all', checkAccessWithKey({ allowAppKey: false }), SvgaController.index);

//get all svga or frame for android (requires authentication)
router.get('/get', checkAccessWithKey({ allowAppKey: false }), SvgaController.get);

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

// purchase (authenticated user)
router.post('/purchase', checkAccessWithKey({ allowAppKey: false }), SvgaController.purchase);

//user select the svga or frame (authenticated user)
router.post('/select', checkAccessWithKey({ allowAppKey: false }), SvgaController.select);

// get all purchases of a user (authenticated user)
router.get('/user-purchases', checkAccessWithKey({ allowAppKey: false }), SvgaController.getUserPurchases);

// POST /frame/:Id/assign (admin only - exclusive frame assignment)
router.post(
  '/frame/:Id/assign',
  checkAccessWithKey({ requireAdmin: true }),
  SvgaController.assignFrameExclusive
);

module.exports = router;

const express = require('express');
const router = express.Router();
const multer = require('multer');
const { svga } = require('../../util/multer');

const SvgaController = require('./svga.controller');
const upload = multer({
  storage: svga,
});

const checkAccessWithKey = require('../../checkAccess');

// get all svga or frame
router.get('/all', SvgaController.index);

//get all svga or frame for android
router.get('/get', SvgaController.get);

//create
router.post(
  '/create',
  checkAccessWithKey(),
  upload.fields([{ name: 'imageVideo' }, { name: 'thumbnail' }]),
  SvgaController.store
);
//create
router.post(
  '/createFrame',
  checkAccessWithKey(),
  upload.any(),
  SvgaController.frameStore
);
// update
router.patch(
  '/:Id',
  checkAccessWithKey(),
  upload.fields([{ name: 'imageVideo' }, { name: 'thumbnail' }]),
  SvgaController.update
);

// delete
router.delete('/:Id', checkAccessWithKey(), SvgaController.destroy);

// purchase
router.post('/purchase', checkAccessWithKey(), SvgaController.purchase);

//user select the svga or frame
router.post('/select', checkAccessWithKey(), SvgaController.select);
// get all purchases of a user
router.get('/user-purchases', SvgaController.getUserPurchases);

// POST /frame/:Id/assign
// body: { uniqueId: "10722148" }
router.post(
  '/frame/:Id/assign',
  checkAccessWithKey(),
  SvgaController.assignFrameExclusive
);

module.exports = router;

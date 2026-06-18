const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');
const {
  createItem,
  getItems,
  getItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');

router.route('/').get(getItems).post(upload.single('image'), createItem);

router
  .route('/:id')
  .get(getItem)
  .put(upload.single('image'), updateItem)
  .delete(deleteItem);

module.exports = router;

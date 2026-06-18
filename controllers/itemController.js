const cloudinary = require('../config/cloudinary');
const Item = require('../models/Item');

// Helper: upload a buffer to Cloudinary via stream
const streamUpload = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'mern-boilerplate' },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );
    stream.end(buffer);
  });
};

// @desc    Create a new item (with optional image upload)
// @route   POST /api/items
// @access  Public
const createItem = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    let imageUrl = '';
    let imagePublicId = '';

    if (req.file) {
      const result = await streamUpload(req.file.buffer);
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
    }

    const item = await Item.create({ title, description, imageUrl, imagePublicId });

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all items
// @route   GET /api/items
// @access  Public
const getItems = async (req, res, next) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single item
// @route   GET /api/items/:id
// @access  Public
const getItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an item (optionally replacing the image)
// @route   PUT /api/items/:id
// @access  Public
const updateItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    const { title, description } = req.body;

    if (req.file) {
      // Remove old image from Cloudinary before uploading the new one
      if (item.imagePublicId) {
        await cloudinary.uploader.destroy(item.imagePublicId);
      }
      const result = await streamUpload(req.file.buffer);
      item.imageUrl = result.secure_url;
      item.imagePublicId = result.public_id;
    }

    if (title !== undefined) item.title = title;
    if (description !== undefined) item.description = description;

    await item.save();

    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an item (and its Cloudinary image)
// @route   DELETE /api/items/:id
// @access  Public
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.imagePublicId) {
      await cloudinary.uploader.destroy(item.imagePublicId);
    }

    await item.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

module.exports = { createItem, getItems, getItem, updateItem, deleteItem };

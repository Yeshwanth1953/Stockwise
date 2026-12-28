import asyncHandler from 'express-async-handler';
import InventoryItem from '../models/InventoryItem.js';

export const getItems = asyncHandler(async (req, res) => {
  const { category, status, search, lowStock } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (status) filter.status = status;
  if (search) filter.name = { $regex: search, $options: 'i' };
  if (lowStock === 'true') filter.$expr = { $lte: ['$quantity', '$minThreshold'] };

  const items = await InventoryItem.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: items.length, data: items });
});

export const getItem = asyncHandler(async (req, res) => {
  const item = await InventoryItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }
  res.json({ success: true, data: item });
});

export const createItem = asyncHandler(async (req, res) => {
  const item = await InventoryItem.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: item });
});

export const updateItem = asyncHandler(async (req, res) => {
  const item = await InventoryItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }
  res.json({ success: true, data: item });
});

export const deleteItem = asyncHandler(async (req, res) => {
  const item = await InventoryItem.findByIdAndDelete(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }
  res.json({ success: true, data: {} });
});

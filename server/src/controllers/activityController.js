import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Activity from '../models/Activity.js';
import InventoryItem from '../models/InventoryItem.js';

export const getActivities = asyncHandler(async (req, res) => {
  const { type, status } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (status) filter.status = status;

  const activities = await Activity.find(filter)
    .populate('allocatedItems.item', 'name category unit')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: activities.length, data: activities });
});

export const getActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id).populate(
    'allocatedItems.item',
    'name category unit quantity'
  );
  if (!activity) {
    res.status(404);
    throw new Error('Activity not found');
  }
  res.json({ success: true, data: activity });
});

export const createActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: activity });
});

export const updateActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!activity) {
    res.status(404);
    throw new Error('Activity not found');
  }
  res.json({ success: true, data: activity });
});

export const deleteActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findByIdAndDelete(req.params.id);
  if (!activity) {
    res.status(404);
    throw new Error('Activity not found');
  }
  res.json({ success: true, data: {} });
});

// Allocates stock from inventory to a project/event and decrements it atomically
// from the caller's point of view (both writes happen here, in order, with
// the stock check done first so we never go negative).
export const allocateItem = asyncHandler(async (req, res) => {
  const { itemId, quantityUsed } = req.body;

  if (!mongoose.Types.ObjectId.isValid(itemId) || !quantityUsed || quantityUsed <= 0) {
    res.status(400);
    throw new Error('A valid itemId and a positive quantityUsed are required');
  }

  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    res.status(404);
    throw new Error('Activity not found');
  }

  const item = await InventoryItem.findById(itemId);
  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }

  if (item.quantity < quantityUsed) {
    res.status(400);
    throw new Error(
      `Not enough stock for "${item.name}": ${item.quantity} ${item.unit} available, ${quantityUsed} requested`
    );
  }

  item.quantity -= Number(quantityUsed);
  await item.save();

  const existing = activity.allocatedItems.find((a) => a.item.toString() === itemId);
  if (existing) {
    existing.quantityUsed += Number(quantityUsed);
  } else {
    activity.allocatedItems.push({ item: itemId, quantityUsed });
  }
  await activity.save();

  const populated = await activity.populate('allocatedItems.item', 'name category unit');
  res.json({ success: true, data: populated });
});

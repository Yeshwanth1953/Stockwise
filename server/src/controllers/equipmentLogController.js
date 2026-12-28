import asyncHandler from 'express-async-handler';
import EquipmentLog from '../models/EquipmentLog.js';
import InventoryItem from '../models/InventoryItem.js';

export const getLogs = asyncHandler(async (req, res) => {
  const { status, item } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (item) filter.item = item;

  const logs = await EquipmentLog.find(filter)
    .populate('item', 'name category status')
    .populate('activity', 'name type')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: logs.length, data: logs });
});

export const issueEquipment = asyncHandler(async (req, res) => {
  const { item: itemId, activity, issuedTo, expectedReturnDate } = req.body;

  const item = await InventoryItem.findById(itemId);
  if (!item) {
    res.status(404);
    throw new Error('Inventory item not found');
  }
  if (item.category !== 'equipment') {
    res.status(400);
    throw new Error('Only equipment-category items can be issued');
  }
  if (item.status !== 'available') {
    res.status(400);
    throw new Error(`"${item.name}" is currently marked as "${item.status}" and cannot be issued`);
  }

  const log = await EquipmentLog.create({
    item: itemId,
    activity,
    issuedTo,
    expectedReturnDate,
    createdBy: req.user._id,
  });

  item.status = 'issued';
  await item.save();

  res.status(201).json({ success: true, data: log });
});

export const returnEquipment = asyncHandler(async (req, res) => {
  const { condition, status } = req.body; // status: 'returned' | 'damaged' | 'missing'

  const log = await EquipmentLog.findById(req.params.id);
  if (!log) {
    res.status(404);
    throw new Error('Equipment log not found');
  }
  if (log.status !== 'issued') {
    res.status(400);
    throw new Error(`This log is already marked as "${log.status}"`);
  }

  const finalStatus = ['returned', 'damaged', 'missing'].includes(status) ? status : 'returned';

  log.returnDate = new Date();
  log.condition = condition;
  log.status = finalStatus;
  await log.save();

  const item = await InventoryItem.findById(log.item);
  if (item) {
    item.status = finalStatus === 'returned' ? 'available' : finalStatus;
    await item.save();
  }

  res.json({ success: true, data: log });
});

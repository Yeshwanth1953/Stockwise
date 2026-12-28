import asyncHandler from 'express-async-handler';
import Transaction from '../models/Transaction.js';

export const getTransactions = asyncHandler(async (req, res) => {
  const { type, category, activity, from, to } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (activity) filter.activity = activity;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }

  const transactions = await Transaction.find(filter)
    .populate('activity', 'name type')
    .populate('item', 'name')
    .sort({ date: -1 });
  res.json({ success: true, count: transactions.length, data: transactions });
});

export const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id)
    .populate('activity', 'name type')
    .populate('item', 'name');
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }
  res.json({ success: true, data: transaction });
});

export const createTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: transaction });
});

export const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }
  res.json({ success: true, data: transaction });
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findByIdAndDelete(req.params.id);
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }
  res.json({ success: true, data: {} });
});

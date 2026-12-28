import asyncHandler from 'express-async-handler';
import InventoryItem from '../models/InventoryItem.js';
import Transaction from '../models/Transaction.js';
import { toCSV } from '../utils/csv.js';

export const exportInventoryCSV = asyncHandler(async (req, res) => {
  const items = await InventoryItem.find().sort({ category: 1, name: 1 });
  const csv = toCSV(items, [
    { label: 'Name', value: 'name' },
    { label: 'Category', value: 'category' },
    { label: 'Quantity', value: 'quantity' },
    { label: 'Unit', value: 'unit' },
    { label: 'Min Threshold', value: 'minThreshold' },
    { label: 'Status', value: 'status' },
    { label: 'Purchase Price', value: 'purchasePrice' },
    { label: 'Supplier', value: 'supplier' },
    {
      label: 'Purchase Date',
      value: (row) => (row.purchaseDate ? row.purchaseDate.toISOString().split('T')[0] : ''),
    },
  ]);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="inventory-report.csv"');
  res.send(csv);
});

export const exportTransactionsCSV = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find()
    .populate('activity', 'name')
    .populate('item', 'name')
    .sort({ date: -1 });
  const csv = toCSV(transactions, [
    { label: 'Date', value: (row) => row.date.toISOString().split('T')[0] },
    { label: 'Type', value: 'type' },
    { label: 'Category', value: 'category' },
    { label: 'Amount', value: 'amount' },
    { label: 'Activity', value: (row) => row.activity?.name || '' },
    { label: 'Item', value: (row) => row.item?.name || '' },
    { label: 'Description', value: 'description' },
  ]);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="transactions-report.csv"');
  res.send(csv);
});

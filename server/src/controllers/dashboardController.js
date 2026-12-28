import asyncHandler from 'express-async-handler';
import InventoryItem from '../models/InventoryItem.js';
import Activity from '../models/Activity.js';
import Transaction from '../models/Transaction.js';

// Every number here comes from a live aggregation/query against the current
// data - nothing is hardcoded, so the dashboard always reflects real state.
export const getSummary = asyncHandler(async (req, res) => {
  const [inventoryStats] = await InventoryItem.aggregate([
    {
      $group: {
        _id: null,
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        inventoryValue: { $sum: { $multiply: ['$quantity', '$purchasePrice'] } },
        lowStockCount: {
          $sum: { $cond: [{ $lte: ['$quantity', '$minThreshold'] }, 1, 0] },
        },
      },
    },
  ]);

  const equipmentStatusAgg = await InventoryItem.aggregate([
    { $match: { category: 'equipment' } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const equipmentStatus = equipmentStatusAgg.reduce(
    (acc, cur) => ({ ...acc, [cur._id]: cur.count }),
    { available: 0, issued: 0, damaged: 0, missing: 0 }
  );

  const transactionAgg = await Transaction.aggregate([
    { $group: { _id: '$type', total: { $sum: '$amount' } } },
  ]);
  const totals = transactionAgg.reduce(
    (acc, cur) => ({ ...acc, [cur._id]: cur.total }),
    { budget: 0, income: 0, expense: 0, purchase: 0 }
  );

  const totalExpenditure = totals.expense + totals.purchase;
  const totalInflow = totals.budget + totals.income;
  const remainingBudget = totalInflow - totalExpenditure;

  const activityCounts = await Activity.aggregate([
    { $group: { _id: { type: '$type', status: '$status' }, count: { $sum: 1 } } },
  ]);

  const recentTransactions = await Transaction.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('activity', 'name')
    .populate('item', 'name');

  const recentActivities = await Activity.find().sort({ createdAt: -1 }).limit(5);

  const lowStockItems = await InventoryItem.find({
    $expr: { $lte: ['$quantity', '$minThreshold'] },
  }).limit(10);

  res.json({
    success: true,
    data: {
      inventory: {
        totalItems: inventoryStats?.totalItems || 0,
        totalQuantity: inventoryStats?.totalQuantity || 0,
        inventoryValue: inventoryStats?.inventoryValue || 0,
        lowStockCount: inventoryStats?.lowStockCount || 0,
        equipmentStatus,
      },
      finance: {
        totalBudget: totals.budget,
        totalIncome: totals.income,
        totalExpense: totals.expense,
        totalPurchase: totals.purchase,
        totalExpenditure,
        totalInflow,
        remainingBudget,
      },
      activities: {
        counts: activityCounts,
        recent: recentActivities,
      },
      recentTransactions,
      lowStockItems,
    },
  });
});

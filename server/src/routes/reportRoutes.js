import express from 'express';
import { exportInventoryCSV, exportTransactionsCSV } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/inventory.csv', protect, exportInventoryCSV);
router.get('/transactions.csv', protect, exportTransactionsCSV);

export default router;

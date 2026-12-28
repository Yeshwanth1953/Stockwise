import express from 'express';
import { body } from 'express-validator';
import {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transactionController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const transactionValidation = [
  body('type').isIn(['budget', 'income', 'expense', 'purchase']).withMessage('Invalid transaction type'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('category').notEmpty().withMessage('Category is required'),
];

router.use(protect);

router
  .route('/')
  .get(getTransactions)
  .post(authorize('admin'), transactionValidation, validate, createTransaction);

router
  .route('/:id')
  .get(getTransaction)
  .put(authorize('admin'), transactionValidation, validate, updateTransaction)
  .delete(authorize('admin'), deleteTransaction);

export default router;

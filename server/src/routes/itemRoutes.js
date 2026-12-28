import express from 'express';
import { body } from 'express-validator';
import { getItems, getItem, createItem, updateItem, deleteItem } from '../controllers/itemController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const itemValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('category')
    .isIn(['consumable', 'equipment'])
    .withMessage('Category must be consumable or equipment'),
  body('quantity').isFloat({ min: 0 }).withMessage('Quantity must be a non-negative number'),
  body('minThreshold').optional().isFloat({ min: 0 }),
  body('purchasePrice').optional().isFloat({ min: 0 }),
  body('status').optional().isIn(['available', 'issued', 'damaged', 'missing']),
];

router.use(protect);

router.route('/').get(getItems).post(authorize('admin'), itemValidation, validate, createItem);

router
  .route('/:id')
  .get(getItem)
  .put(authorize('admin'), itemValidation, validate, updateItem)
  .delete(authorize('admin'), deleteItem);

export default router;

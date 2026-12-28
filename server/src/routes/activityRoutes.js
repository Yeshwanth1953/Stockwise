import express from 'express';
import { body } from 'express-validator';
import {
  getActivities,
  getActivity,
  createActivity,
  updateActivity,
  deleteActivity,
  allocateItem,
} from '../controllers/activityController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const activityValidation = [
  body('type').isIn(['project', 'event']).withMessage('Type must be project or event'),
  body('name').notEmpty().withMessage('Name is required'),
  body('status').optional().isIn(['planned', 'ongoing', 'completed']),
];

router.use(protect);

router.route('/').get(getActivities).post(authorize('admin'), activityValidation, validate, createActivity);

router
  .route('/:id')
  .get(getActivity)
  .put(authorize('admin'), activityValidation, validate, updateActivity)
  .delete(authorize('admin'), deleteActivity);

router.post(
  '/:id/allocate',
  authorize('admin'),
  [body('itemId').notEmpty(), body('quantityUsed').isFloat({ gt: 0 })],
  validate,
  allocateItem
);

export default router;

import express from 'express';
import { body } from 'express-validator';
import { getLogs, issueEquipment, returnEquipment } from '../controllers/equipmentLogController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', getLogs);

router.post(
  '/',
  authorize('admin'),
  [body('item').notEmpty(), body('issuedTo').notEmpty().withMessage('issuedTo is required')],
  validate,
  issueEquipment
);

router.put(
  '/:id/return',
  authorize('admin'),
  [body('status').optional().isIn(['returned', 'damaged', 'missing'])],
  validate,
  returnEquipment
);

export default router;

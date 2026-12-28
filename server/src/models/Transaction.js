import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['budget', 'income', 'expense', 'purchase'], required: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    activity: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity' },
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' },
    date: { type: Date, default: Date.now },
    description: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Transaction', transactionSchema);

import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: ['consumable', 'equipment'], required: true },
    unit: { type: String, default: 'pcs', trim: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    minThreshold: { type: Number, min: 0, default: 0 },
    purchasePrice: { type: Number, min: 0, default: 0 },
    supplier: { type: String, trim: true },
    purchaseDate: { type: Date },
    status: {
      type: String,
      enum: ['available', 'issued', 'damaged', 'missing'],
      default: 'available',
    },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

inventoryItemSchema.virtual('isLowStock').get(function isLowStock() {
  return this.quantity <= this.minThreshold;
});

inventoryItemSchema.set('toJSON', { virtuals: true });
inventoryItemSchema.set('toObject', { virtuals: true });

export default mongoose.model('InventoryItem', inventoryItemSchema);

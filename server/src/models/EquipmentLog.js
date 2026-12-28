import mongoose from 'mongoose';

const equipmentLogSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
    activity: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity' },
    issuedTo: { type: String, required: true, trim: true },
    issueDate: { type: Date, default: Date.now },
    expectedReturnDate: { type: Date },
    returnDate: { type: Date },
    condition: { type: String, trim: true },
    status: {
      type: String,
      enum: ['issued', 'returned', 'damaged', 'missing'],
      default: 'issued',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('EquipmentLog', equipmentLogSchema);

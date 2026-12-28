import mongoose from 'mongoose';

const allocatedItemSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
    quantityUsed: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['project', 'event'], required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: { type: String, enum: ['planned', 'ongoing', 'completed'], default: 'planned' },
    startDate: { type: Date },
    endDate: { type: Date },
    teamMembers: [{ type: String, trim: true }],
    allocatedItems: [allocatedItemSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Activity', activitySchema);

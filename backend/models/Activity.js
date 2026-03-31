import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    action: {
      type: String,
      required: true,
      // e.g., 'CREATED_PRODUCT', 'UPDATED_PRODUCT', 'DELETED_PRODUCT', 'LOGIN'
    },
    details: {
      type: String,
      required: true,
      // e.g., 'Updated stock from 10 to 20'
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Activity', activitySchema);

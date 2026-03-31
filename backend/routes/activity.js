import express from 'express';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/activity
// @desc    Get all recent activity
router.get('/', protect, async (req, res) => {
  try {
    const activities = await Activity.find({})
      .populate('user', 'name')
      .populate('product', 'name sku')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

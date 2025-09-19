import express from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getDashboardStats,
  getRecentPosts,
  getRecentOrders,
  getProductStats
} from '../controllers/dashboardController.js';

const router = express.Router();

// Rate limiting for dashboard endpoints
const dashboardLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many dashboard requests from this IP, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiting to all dashboard routes
router.use(dashboardLimit);

// Apply authentication and role-based access control to all dashboard routes
router.use(authenticate);
router.use(authorize('admin', 'editor'));

/**
 * @route   GET /api/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private (Admin, Editor)
 */
router.get('/stats', getDashboardStats);

/**
 * @route   GET /api/dashboard/recent-posts
 * @desc    Get recent posts for dashboard
 * @access  Private (Admin, Editor)
 */
router.get('/recent-posts', getRecentPosts);

/**
 * @route   GET /api/dashboard/recent-orders
 * @desc    Get recent orders for dashboard
 * @access  Private (Admin, Editor)
 */
router.get('/recent-orders', getRecentOrders);

/**
 * @route   GET /api/dashboard/product-stats
 * @desc    Get product statistics for dashboard
 * @access  Private (Admin, Editor)
 */
router.get('/product-stats', getProductStats);

export default router;
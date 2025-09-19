import express from 'express';
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getOrderStats
} from '../controllers/ordersController.js';
import { authenticateToken, authorizeRoles } from '../utils/auth.js';
import {
  validateOrder,
  validatePagination
} from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   GET /api/orders
 * @desc    Get all orders with pagination and filtering
 * @access  Private (Admin/Editor see all, Users see their own)
 */
router.get('/', 
  authenticateToken, 
  validatePagination, 
  getOrders
);

/**
 * @route   GET /api/orders/stats
 * @desc    Get order statistics
 * @access  Private (Admin, Editor)
 */
router.get('/stats', 
  authenticateToken, 
  authorizeRoles(['admin', 'editor']), 
  getOrderStats
);

/**
 * @route   GET /api/orders/:id
 * @desc    Get single order by ID
 * @access  Private (Admin/Editor see all, Users see their own)
 */
router.get('/:id', 
  authenticateToken, 
  getOrder
);

/**
 * @route   POST /api/orders
 * @desc    Create a new order
 * @access  Private (Authenticated users)
 */
router.post('/', 
  authenticateToken, 
  validateOrder, 
  createOrder
);

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status
 * @access  Private (Admin, Editor)
 */
router.put('/:id/status', 
  authenticateToken, 
  authorizeRoles(['admin', 'editor']), 
  updateOrderStatus
);

/**
 * @route   PUT /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  Private (Order owner, Admin, Editor)
 */
router.put('/:id/cancel', 
  authenticateToken, 
  cancelOrder
);

export default router;
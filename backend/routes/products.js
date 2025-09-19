import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
  getFeaturedProducts,
  updateStock
} from '../controllers/productsController.js';
import { authenticateToken, authorizeRoles } from '../utils/auth.js';
import {
  validateProduct,
  validatePagination
} from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   GET /api/products
 * @desc    Get all products with pagination and filtering
 * @access  Public
 */
router.get('/', validatePagination, getProducts);

/**
 * @route   GET /api/products/featured
 * @desc    Get featured products
 * @access  Public
 */
router.get('/featured', getFeaturedProducts);

/**
 * @route   GET /api/products/:id
 * @desc    Get single product by ID or slug
 * @access  Public
 */
router.get('/:id', getProduct);

/**
 * @route   POST /api/products
 * @desc    Create a new product
 * @access  Private (Editor, Admin)
 */
router.post('/', 
  authenticateToken, 
  authorizeRoles(['editor', 'admin']), 
  validateProduct, 
  createProduct
);

/**
 * @route   PUT /api/products/:id
 * @desc    Update a product
 * @access  Private (Editor, Admin)
 */
router.put('/:id', 
  authenticateToken, 
  authorizeRoles(['editor', 'admin']), 
  validateProduct, 
  updateProduct
);

/**
 * @route   PUT /api/products/:id/stock
 * @desc    Update product stock
 * @access  Private (Editor, Admin)
 */
router.put('/:id/stock', 
  authenticateToken, 
  authorizeRoles(['editor', 'admin']), 
  updateStock
);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete a product
 * @access  Private (Admin)
 */
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles(['admin']), 
  deleteProduct
);

/**
 * @route   POST /api/products/:id/reviews
 * @desc    Add a review to a product
 * @access  Private (Authenticated users)
 */
router.post('/:id/reviews', 
  authenticateToken, 
  addReview
);

export default router;
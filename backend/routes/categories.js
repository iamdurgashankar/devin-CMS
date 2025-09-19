import express from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryTree,
  getCategoryBreadcrumb
} from '../controllers/categoriesController.js';
import { authenticateToken, authorizeRoles } from '../utils/auth.js';
import {
  validateCategory,
  validatePagination
} from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   GET /api/categories
 * @desc    Get all categories with pagination and filtering
 * @access  Public
 */
router.get('/', validatePagination, getCategories);

/**
 * @route   GET /api/categories/tree
 * @desc    Get category tree structure
 * @access  Public
 */
router.get('/tree', getCategoryTree);

/**
 * @route   GET /api/categories/:id
 * @desc    Get single category by ID or slug
 * @access  Public
 */
router.get('/:id', getCategory);

/**
 * @route   GET /api/categories/:id/breadcrumb
 * @desc    Get category breadcrumb
 * @access  Public
 */
router.get('/:id/breadcrumb', getCategoryBreadcrumb);

/**
 * @route   POST /api/categories
 * @desc    Create a new category
 * @access  Private (Editor, Admin)
 */
router.post('/', 
  authenticateToken, 
  authorizeRoles(['editor', 'admin']), 
  validateCategory, 
  createCategory
);

/**
 * @route   PUT /api/categories/:id
 * @desc    Update a category
 * @access  Private (Editor, Admin)
 */
router.put('/:id', 
  authenticateToken, 
  authorizeRoles(['editor', 'admin']), 
  validateCategory, 
  updateCategory
);

/**
 * @route   DELETE /api/categories/:id
 * @desc    Delete a category
 * @access  Private (Admin)
 */
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles(['admin']), 
  deleteCategory
);

export default router;
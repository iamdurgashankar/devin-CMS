import express from 'express';
import {
  getPages,
  getPage,
  createPage,
  updatePage,
  deletePage,
  addComment,
  getPageTree,
  getNavigationPages
} from '../controllers/pagesController.js';
import { authenticateToken, authorizeRoles } from '../utils/auth.js';
import {
  validatePage,
  validatePagination
} from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   GET /api/pages
 * @desc    Get all pages with pagination and filtering
 * @access  Public
 */
router.get('/', validatePagination, getPages);

/**
 * @route   GET /api/pages/navigation
 * @desc    Get pages for navigation menu
 * @access  Public
 */
router.get('/navigation', getNavigationPages);

/**
 * @route   GET /api/pages/tree
 * @desc    Get page tree structure
 * @access  Public
 */
router.get('/tree', getPageTree);

/**
 * @route   GET /api/pages/:id
 * @desc    Get single page by ID or slug
 * @access  Public
 */
router.get('/:id', getPage);

/**
 * @route   POST /api/pages
 * @desc    Create a new page
 * @access  Private (Author, Editor, Admin)
 */
router.post('/', 
  authenticateToken, 
  authorizeRoles(['author', 'editor', 'admin']), 
  validatePage, 
  createPage
);

/**
 * @route   PUT /api/pages/:id
 * @desc    Update a page
 * @access  Private (Author of page, Editor, Admin)
 */
router.put('/:id', 
  authenticateToken, 
  authorizeRoles(['author', 'editor', 'admin']), 
  validatePage, 
  updatePage
);

/**
 * @route   DELETE /api/pages/:id
 * @desc    Delete a page
 * @access  Private (Author of page, Editor, Admin)
 */
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles(['author', 'editor', 'admin']), 
  deletePage
);

/**
 * @route   POST /api/pages/:id/comments
 * @desc    Add a comment to a page
 * @access  Private (Authenticated users)
 */
router.post('/:id/comments', 
  authenticateToken, 
  addComment
);

export default router
import express from 'express';
import {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  addComment,
  getFeaturedPosts
} from '../controllers/postsController.js';
import { authenticateToken, authorizeRoles } from '../utils/auth.js';
import {
  validatePost,
  validatePagination
} from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   GET /api/posts
 * @desc    Get all posts with pagination and filtering
 * @access  Public
 */
router.get('/', validatePagination, getPosts);

/**
 * @route   GET /api/posts/featured
 * @desc    Get featured posts
 * @access  Public
 */
router.get('/featured', getFeaturedPosts);

/**
 * @route   GET /api/posts/:id
 * @desc    Get single post by ID or slug
 * @access  Public
 */
router.get('/:id', getPost);

/**
 * @route   POST /api/posts
 * @desc    Create a new post
 * @access  Private (Author, Editor, Admin)
 */
router.post('/', 
  authenticateToken, 
  authorizeRoles(['author', 'editor', 'admin']), 
  validatePost, 
  createPost
);

/**
 * @route   PUT /api/posts/:id
 * @desc    Update a post
 * @access  Private (Author of post, Editor, Admin)
 */
router.put('/:id', 
  authenticateToken, 
  authorizeRoles(['author', 'editor', 'admin']), 
  validatePost, 
  updatePost
);

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete a post
 * @access  Private (Author of post, Editor, Admin)
 */
router.delete('/:id', 
  authenticateToken, 
  authorizeRoles(['author', 'editor', 'admin']), 
  deletePost
);

/**
 * @route   POST /api/posts/:id/comments
 * @desc    Add a comment to a post
 * @access  Private (Authenticated users)
 */
router.post('/:id/comments', 
  authenticateToken, 
  addComment
);

export default router;
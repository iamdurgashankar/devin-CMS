import { Post, Category, User } from '../models/index.js';
import { validationResult } from 'express-validator';
import mongoose from 'mongoose';

/**
 * Get all posts with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPosts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      status,
      category,
      author,
      q: searchQuery,
      featured
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) {
      filter.status = status;
    } else if (!req.user || req.user.role === 'subscriber') {
      // Non-authenticated users or subscribers can only see published posts
      filter.status = 'published';
    }
    
    if (category) {
      filter.categories = { $in: [category] };
    }
    
    if (author) {
      filter.author = author;
    }
    
    if (featured !== undefined) {
      filter.featured = featured === 'true';
    }
    
    if (searchQuery) {
      filter.$or = [
        { title: { $regex: searchQuery, $options: 'i' } },
        { content: { $regex: searchQuery, $options: 'i' } },
        { excerpt: { $regex: searchQuery, $options: 'i' } },
        { tags: { $in: [new RegExp(searchQuery, 'i')] } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with population
    const posts = await Post.find(filter)
      .populate('author', 'firstName lastName email avatar')
      .populate('categories', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Post.countDocuments(filter);
    
    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalPosts: total,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get a single post by ID or slug
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPost = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if id is a valid ObjectId or treat as slug
    let query;
    if (mongoose.Types.ObjectId.isValid(id)) {
      query = { _id: id };
    } else {
      query = { slug: id };
    }
    
    // Add status filter for non-authenticated users
    if (!req.user || req.user.role === 'subscriber') {
      query.status = 'published';
    }

    const post = await Post.findOne(query)
      .populate('author', 'firstName lastName email avatar bio')
      .populate('categories', 'name slug description')
      .populate('comments.author', 'firstName lastName avatar');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Increment view count
    await Post.findByIdAndUpdate(post._id, { $inc: { views: 1 } });

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Create a new post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createPost = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      title,
      content,
      excerpt,
      status = 'draft',
      categories = [],
      tags = [],
      featuredImage,
      seo = {},
      customFields = {},
      featured = false
    } = req.body;

    // Validate categories exist
    if (categories.length > 0) {
      const validCategories = await Category.find({
        _id: { $in: categories },
        type: 'post',
        status: 'active'
      });
      
      if (validCategories.length !== categories.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more categories are invalid'
        });
      }
    }

    // Create post
    const post = new Post({
      title,
      content,
      excerpt,
      status,
      author: req.user._id,
      categories,
      tags,
      featuredImage,
      seo,
      customFields,
      featured
    });

    await post.save();

    // Populate the created post
    await post.populate('author', 'firstName lastName email avatar');
    await post.populate('categories', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: { post }
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updatePost = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updateData = req.body;

    // Find the post
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check permissions
    if (req.user.role !== 'admin' && req.user.role !== 'editor' && 
        post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }

    // Validate categories if provided
    if (updateData.categories && updateData.categories.length > 0) {
      const validCategories = await Category.find({
        _id: { $in: updateData.categories },
        type: 'post',
        status: 'active'
      });
      
      if (validCategories.length !== updateData.categories.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more categories are invalid'
        });
      }
    }

    // Update the post
    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate('author', 'firstName lastName email avatar')
      .populate('categories', 'name slug');

    res.json({
      success: true,
      message: 'Post updated successfully',
      data: { post: updatedPost }
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Delete a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the post
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check permissions
    if (req.user.role !== 'admin' && req.user.role !== 'editor' && 
        post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }

    await Post.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Add a comment to a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, parentComment } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Comment content is required'
      });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    if (!post.allowComments) {
      return res.status(403).json({
        success: false,
        message: 'Comments are not allowed on this post'
      });
    }

    // Create comment object
    const comment = {
      author: req.user._id,
      content: content.trim(),
      parentComment: parentComment || null,
      createdAt: new Date()
    };

    // Add comment to post
    post.comments.push(comment);
    await post.save();

    // Populate the new comment
    await post.populate('comments.author', 'firstName lastName avatar');
    
    const newComment = post.comments[post.comments.length - 1];

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: { comment: newComment }
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get featured posts
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getFeaturedPosts = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const posts = await Post.find({
      status: 'published',
      featured: true
    })
      .populate('author', 'firstName lastName avatar')
      .populate('categories', 'name slug')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: { posts }
    });
  } catch (error) {
    console.error('Get featured posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export default {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  addComment,
  getFeaturedPosts
};
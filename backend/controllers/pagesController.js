import { Page, User } from '../models/index.js';
import { validationResult } from 'express-validator';
import mongoose from 'mongoose';

/**
 * Get all pages with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPages = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      status,
      type,
      parent,
      q: searchQuery
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) {
      filter.status = status;
    } else if (!req.user || req.user.role === 'subscriber') {
      // Non-authenticated users or subscribers can only see published pages
      filter.status = 'published';
    }
    
    if (type) {
      filter.type = type;
    }
    
    if (parent !== undefined) {
      if (parent === 'null' || parent === '') {
        filter.parent = null;
      } else {
        filter.parent = parent;
      }
    }
    
    if (searchQuery) {
      filter.$or = [
        { title: { $regex: searchQuery, $options: 'i' } },
        { content: { $regex: searchQuery, $options: 'i' } },
        { excerpt: { $regex: searchQuery, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with population
    const pages = await Page.find(filter)
      .populate('author', 'firstName lastName email avatar')
      .populate('parent', 'title slug')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Page.countDocuments(filter);
    
    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        pages,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalPages: total,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get pages error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get a single page by ID or slug
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPage = async (req, res) => {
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

    const page = await Page.findOne(query)
      .populate('author', 'firstName lastName email avatar bio')
      .populate('parent', 'title slug')
      .populate('children', 'title slug excerpt featuredImage')
      .populate('comments.author', 'firstName lastName avatar');

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    // Increment view count
    await Page.findByIdAndUpdate(page._id, { $inc: { views: 1 } });

    res.json({
      success: true,
      data: { page }
    });
  } catch (error) {
    console.error('Get page error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Create a new page
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createPage = async (req, res) => {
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
      type = 'page',
      parent,
      featuredImage,
      seo = {},
      navigation = {},
      accessControl = {},
      customFields = {},
      allowComments = false
    } = req.body;

    // Validate parent page if provided
    if (parent) {
      const parentPage = await Page.findById(parent);
      if (!parentPage) {
        return res.status(400).json({
          success: false,
          message: 'Parent page not found'
        });
      }
    }

    // Create page
    const page = new Page({
      title,
      content,
      excerpt,
      status,
      type,
      author: req.user._id,
      parent,
      featuredImage,
      seo,
      navigation,
      accessControl,
      customFields,
      allowComments
    });

    await page.save();

    // Populate the created page
    await page.populate('author', 'firstName lastName email avatar');
    await page.populate('parent', 'title slug');

    res.status(201).json({
      success: true,
      message: 'Page created successfully',
      data: { page }
    });
  } catch (error) {
    console.error('Create page error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Page with this slug already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update a page
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updatePage = async (req, res) => {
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

    // Find the page
    const page = await Page.findById(id);
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    // Check permissions
    if (req.user.role !== 'admin' && req.user.role !== 'editor' && 
        page.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this page'
      });
    }

    // Validate parent page if being updated
    if (updateData.parent) {
      // Prevent circular reference
      if (updateData.parent === id) {
        return res.status(400).json({
          success: false,
          message: 'Page cannot be its own parent'
        });
      }
      
      const parentPage = await Page.findById(updateData.parent);
      if (!parentPage) {
        return res.status(400).json({
          success: false,
          message: 'Parent page not found'
        });
      }
      
      // Check if the new parent would create a circular reference
      const descendants = await page.getDescendants();
      if (descendants.some(desc => desc._id.toString() === updateData.parent)) {
        return res.status(400).json({
          success: false,
          message: 'Cannot set a descendant as parent (circular reference)'
        });
      }
    }

    // Update the page
    const updatedPage = await Page.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate('author', 'firstName lastName email avatar')
      .populate('parent', 'title slug')
      .populate('children', 'title slug');

    res.json({
      success: true,
      message: 'Page updated successfully',
      data: { page: updatedPage }
    });
  } catch (error) {
    console.error('Update page error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Page with this slug already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Delete a page
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const deletePage = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the page
    const page = await Page.findById(id);
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    // Check permissions
    if (req.user.role !== 'admin' && req.user.role !== 'editor' && 
        page.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this page'
      });
    }

    // Check if page has children
    const childrenCount = await Page.countDocuments({ parent: id });
    if (childrenCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete page with child pages. Please delete or reassign child pages first.'
      });
    }

    await Page.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Page deleted successfully'
    });
  } catch (error) {
    console.error('Delete page error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Add a comment to a page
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

    const page = await Page.findById(id);
    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    if (!page.allowComments) {
      return res.status(403).json({
        success: false,
        message: 'Comments are not allowed on this page'
      });
    }

    // Create comment object
    const comment = {
      author: req.user._id,
      content: content.trim(),
      parentComment: parentComment || null,
      createdAt: new Date()
    };

    // Add comment to page
    page.comments.push(comment);
    await page.save();

    // Populate the new comment
    await page.populate('comments.author', 'firstName lastName avatar');
    
    const newComment = page.comments[page.comments.length - 1];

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
 * Get page hierarchy/tree
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPageTree = async (req, res) => {
  try {
    const { type = 'page' } = req.query;
    
    const tree = await Page.buildTree({ type, status: 'published' });
    
    res.json({
      success: true,
      data: { tree }
    });
  } catch (error) {
    console.error('Get page tree error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get navigation menu pages
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getNavigationPages = async (req, res) => {
  try {
    const { menu = 'main' } = req.query;
    
    const pages = await Page.find({
      status: 'published',
      'navigation.showInMenu': true,
      'navigation.menuLocation': menu
    })
      .select('title slug navigation.menuOrder navigation.menuLabel')
      .sort('navigation.menuOrder title')
      .lean();
    
    res.json({
      success: true,
      data: { pages }
    });
  } catch (error) {
    console.error('Get navigation pages error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export default {
  getPages,
  getPage,
  createPage,
  updatePage,
  deletePage,
  addComment,
  getPageTree,
  getNavigationPages
};
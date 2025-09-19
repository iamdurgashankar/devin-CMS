import { Category, Post, Product } from '../models/index.js';
import { validationResult } from 'express-validator';
import mongoose from 'mongoose';

/**
 * Get all categories with optional filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getCategories = async (req, res) => {
  try {
    const {
      type,
      status = 'active',
      parent,
      featured,
      tree = false,
      page = 1,
      limit = 50
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (type) {
      filter.type = type;
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (parent !== undefined) {
      if (parent === 'null' || parent === '') {
        filter.parent = null;
      } else {
        filter.parent = parent;
      }
    }
    
    if (featured !== undefined) {
      filter.featured = featured === 'true';
    }

    let categories;
    
    if (tree === 'true') {
      // Return hierarchical tree structure
      categories = await Category.buildTree(filter);
    } else {
      // Return flat list with pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      categories = await Category.find(filter)
        .populate('parent', 'name slug')
        .sort('order name')
        .skip(skip)
        .limit(parseInt(limit))
        .lean();
    }

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get a single category by ID or slug
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getCategory = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if id is a valid ObjectId or treat as slug
    let query;
    if (mongoose.Types.ObjectId.isValid(id)) {
      query = { _id: id };
    } else {
      query = { slug: id };
    }

    const category = await Category.findOne(query)
      .populate('parent', 'name slug')
      .populate('children', 'name slug description image');

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      data: { category }
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Create a new category
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createCategory = async (req, res) => {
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
      name,
      description,
      type = 'post',
      parent,
      image,
      color,
      icon,
      order = 0,
      status = 'active',
      visibility = 'public',
      featured = false,
      seo = {},
      settings = {},
      customFields = {}
    } = req.body;

    // Validate parent category if provided
    if (parent) {
      const parentCategory = await Category.findById(parent);
      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found'
        });
      }
      
      if (parentCategory.type !== type) {
        return res.status(400).json({
          success: false,
          message: 'Parent category must be of the same type'
        });
      }
    }

    // Create category
    const category = new Category({
      name,
      description,
      type,
      parent,
      image,
      color,
      icon,
      order,
      status,
      visibility,
      featured,
      seo,
      settings,
      customFields
    });

    await category.save();

    // Populate the created category
    await category.populate('parent', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category }
    });
  } catch (error) {
    console.error('Create category error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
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
 * Update a category
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateCategory = async (req, res) => {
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

    // Find the category
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Validate parent category if being updated
    if (updateData.parent) {
      // Prevent circular reference
      if (updateData.parent === id) {
        return res.status(400).json({
          success: false,
          message: 'Category cannot be its own parent'
        });
      }
      
      const parentCategory = await Category.findById(updateData.parent);
      if (!parentCategory) {
        return res.status(400).json({
          success: false,
          message: 'Parent category not found'
        });
      }
      
      if (parentCategory.type !== category.type) {
        return res.status(400).json({
          success: false,
          message: 'Parent category must be of the same type'
        });
      }
      
      // Check if the new parent would create a circular reference
      const descendants = await category.getDescendants();
      if (descendants.some(desc => desc._id.toString() === updateData.parent)) {
        return res.status(400).json({
          success: false,
          message: 'Cannot set a descendant as parent (circular reference)'
        });
      }
    }

    // Update the category
    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate('parent', 'name slug')
      .populate('children', 'name slug');

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: { category: updatedCategory }
    });
  } catch (error) {
    console.error('Update category error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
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
 * Delete a category
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { reassignTo } = req.query;

    // Find the category
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has children
    const childrenCount = await Category.countDocuments({ parent: id });
    if (childrenCount > 0 && !reassignTo) {
      return res.status(400).json({
        success: false,
        message: 'Category has subcategories. Please reassign them first or provide reassignTo parameter'
      });
    }

    // Check if category is being used by posts or products
    let usageCount = 0;
    if (category.type === 'post') {
      usageCount = await Post.countDocuments({ categories: id });
    } else if (category.type === 'product') {
      usageCount = await Product.countDocuments({ categories: id });
    }

    if (usageCount > 0 && !reassignTo) {
      return res.status(400).json({
        success: false,
        message: `Category is being used by ${usageCount} ${category.type}(s). Please reassign them first or provide reassignTo parameter`
      });
    }

    // If reassignTo is provided, validate it
    if (reassignTo) {
      const reassignCategory = await Category.findById(reassignTo);
      if (!reassignCategory) {
        return res.status(400).json({
          success: false,
          message: 'Reassign target category not found'
        });
      }
      
      if (reassignCategory.type !== category.type) {
        return res.status(400).json({
          success: false,
          message: 'Reassign target must be of the same type'
        });
      }
    }

    // Start transaction for data consistency
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Reassign children categories
      if (childrenCount > 0) {
        await Category.updateMany(
          { parent: id },
          { parent: reassignTo || null },
          { session }
        );
      }

      // Reassign posts/products
      if (usageCount > 0) {
        if (category.type === 'post') {
          if (reassignTo) {
            await Post.updateMany(
              { categories: id },
              { $set: { 'categories.$': reassignTo } },
              { session }
            );
          } else {
            await Post.updateMany(
              { categories: id },
              { $pull: { categories: id } },
              { session }
            );
          }
        } else if (category.type === 'product') {
          if (reassignTo) {
            await Product.updateMany(
              { categories: id },
              { $set: { 'categories.$': reassignTo } },
              { session }
            );
          } else {
            await Product.updateMany(
              { categories: id },
              { $pull: { categories: id } },
              { session }
            );
          }
        }
      }

      // Delete the category
      await Category.findByIdAndDelete(id, { session });

      await session.commitTransaction();

      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get category tree structure
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getCategoryTree = async (req, res) => {
  try {
    const { type = 'post' } = req.query;
    
    const tree = await Category.buildTree({ type, status: 'active' });
    
    res.json({
      success: true,
      data: { tree }
    });
  } catch (error) {
    console.error('Get category tree error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get category breadcrumb
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getCategoryBreadcrumb = async (req, res) => {
  try {
    const { id } = req.params;
    
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    const breadcrumb = await category.getBreadcrumb();
    
    res.json({
      success: true,
      data: { breadcrumb }
    });
  } catch (error) {
    console.error('Get category breadcrumb error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export default {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryTree,
  getCategoryBreadcrumb
};
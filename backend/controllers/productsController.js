import { Product, Category, Order } from '../models/index.js';
import { validationResult } from 'express-validator';
import mongoose from 'mongoose';

/**
 * Get all products with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      sort = '-createdAt',
      status,
      category,
      minPrice,
      maxPrice,
      inStock,
      featured,
      digital,
      q: searchQuery
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) {
      filter.status = status;
    } else {
      // Only show active products for public access
      filter.status = 'active';
    }
    
    if (category) {
      filter.categories = { $in: [category] };
    }
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    
    if (inStock === 'true') {
      filter.$or = [
        { 'inventory.trackQuantity': false },
        { 
          'inventory.trackQuantity': true,
          'inventory.quantity': { $gt: 0 }
        }
      ];
    }
    
    if (featured !== undefined) {
      filter.featured = featured === 'true';
    }
    
    if (digital !== undefined) {
      filter.digital = digital === 'true';
    }
    
    if (searchQuery) {
      filter.$or = [
        { name: { $regex: searchQuery, $options: 'i' } },
        { description: { $regex: searchQuery, $options: 'i' } },
        { shortDescription: { $regex: searchQuery, $options: 'i' } },
        { tags: { $in: [new RegExp(searchQuery, 'i')] } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with population
    const products = await Product.find(filter)
      .populate('categories', 'name slug')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Product.countDocuments(filter);
    
    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts: total,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get a single product by ID or slug
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if id is a valid ObjectId or treat as slug
    let query;
    if (mongoose.Types.ObjectId.isValid(id)) {
      query = { _id: id };
    } else {
      query = { slug: id };
    }
    
    // Add status filter for public access
    if (!req.user || req.user.role === 'subscriber') {
      query.status = 'active';
    }

    const product = await Product.findOne(query)
      .populate('categories', 'name slug description')
      .populate('relatedProducts', 'name slug price images.url')
      .populate('reviews.customer', 'firstName lastName avatar');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Increment view count
    await Product.findByIdAndUpdate(product._id, { $inc: { views: 1 } });

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Create a new product
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createProduct = async (req, res) => {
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
      shortDescription,
      price,
      salePrice,
      sku,
      inventory = {},
      categories = [],
      images = [],
      attributes = [],
      variations = [],
      dimensions = {},
      shipping = {},
      seo = {},
      status = 'draft',
      visibility = 'visible',
      featured = false,
      digital = false,
      downloadable = false,
      customFields = {}
    } = req.body;

    // Validate categories exist
    if (categories.length > 0) {
      const validCategories = await Category.find({
        _id: { $in: categories },
        type: 'product',
        status: 'active'
      });
      
      if (validCategories.length !== categories.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more categories are invalid'
        });
      }
    }

    // Validate SKU uniqueness
    if (sku) {
      const existingProduct = await Product.findOne({ sku });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'Product with this SKU already exists'
        });
      }
    }

    // Create product
    const product = new Product({
      name,
      description,
      shortDescription,
      price,
      salePrice,
      sku,
      inventory,
      categories,
      images,
      attributes,
      variations,
      dimensions,
      shipping,
      seo,
      status,
      visibility,
      featured,
      digital,
      downloadable,
      customFields
    });

    await product.save();

    // Populate the created product
    await product.populate('categories', 'name slug');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Create product error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Product with this SKU or slug already exists'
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
 * Update a product
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateProduct = async (req, res) => {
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

    // Find the product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Validate categories if provided
    if (updateData.categories && updateData.categories.length > 0) {
      const validCategories = await Category.find({
        _id: { $in: updateData.categories },
        type: 'product',
        status: 'active'
      });
      
      if (validCategories.length !== updateData.categories.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more categories are invalid'
        });
      }
    }

    // Validate SKU uniqueness if being updated
    if (updateData.sku && updateData.sku !== product.sku) {
      const existingProduct = await Product.findOne({ sku: updateData.sku });
      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'Product with this SKU already exists'
        });
      }
    }

    // Update the product
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate('categories', 'name slug');

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product: updatedProduct }
    });
  } catch (error) {
    console.error('Update product error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Product with this SKU or slug already exists'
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
 * Delete a product
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if product is in any orders
    const orderCount = await Order.countDocuments({
      'items.product': id
    });

    if (orderCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete product that has been ordered. Consider deactivating it instead.'
      });
    }

    await Product.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Add a review to a product
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, title, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if user already reviewed this product
    const existingReview = product.reviews.find(
      review => review.customer.toString() === req.user._id.toString()
    );

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product'
      });
    }

    // Add review
    const review = {
      customer: req.user._id,
      rating: parseInt(rating),
      title: title?.trim(),
      comment: comment?.trim(),
      createdAt: new Date()
    };

    product.reviews.push(review);
    await product.save();

    // Populate the new review
    await product.populate('reviews.customer', 'firstName lastName avatar');
    
    const newReview = product.reviews[product.reviews.length - 1];

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: { review: newReview }
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get featured products
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getFeaturedProducts = async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const products = await Product.find({
      status: 'active',
      featured: true
    })
      .populate('categories', 'name slug')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update product stock
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation = 'set' } = req.body;

    if (typeof quantity !== 'number' || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a non-negative number'
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (!product.inventory.trackQuantity) {
      return res.status(400).json({
        success: false,
        message: 'This product does not track inventory'
      });
    }

    let newQuantity;
    switch (operation) {
      case 'add':
        newQuantity = product.inventory.quantity + quantity;
        break;
      case 'subtract':
        newQuantity = Math.max(0, product.inventory.quantity - quantity);
        break;
      case 'set':
      default:
        newQuantity = quantity;
        break;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { 'inventory.quantity': newQuantity },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: { 
        product: {
          _id: updatedProduct._id,
          name: updatedProduct.name,
          inventory: updatedProduct.inventory
        }
      }
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export default {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
  getFeaturedProducts,
  updateStock
};
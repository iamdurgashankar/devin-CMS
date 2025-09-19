import { Order, Product, User } from '../models/index.js';
import { validationResult } from 'express-validator';
import mongoose from 'mongoose';

/**
 * Get all orders with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = '-createdAt',
      status,
      paymentStatus,
      fulfillmentStatus,
      customer,
      dateFrom,
      dateTo
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Role-based filtering
    if (req.user.role === 'subscriber') {
      // Customers can only see their own orders
      filter.customer = req.user._id;
    } else if (customer && (req.user.role === 'admin' || req.user.role === 'editor')) {
      // Admin/Editor can filter by customer
      filter.customer = customer;
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }
    
    if (fulfillmentStatus) {
      filter.fulfillmentStatus = fulfillmentStatus;
    }
    
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with population
    const orders = await Order.find(filter)
      .populate('customer', 'firstName lastName email')
      .populate('items.product', 'name slug images price')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const total = await Order.countDocuments(filter);
    
    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalOrders: total,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get a single order by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('customer', 'firstName lastName email phone')
      .populate('items.product', 'name slug images price sku');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check permissions
    if (req.user.role === 'subscriber' && 
        order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Create a new order
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createOrder = async (req, res) => {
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
      items,
      billingAddress,
      shippingAddress,
      paymentMethod,
      couponCode,
      notes
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    // Validate and process items
    const processedItems = [];
    let subtotal = 0;
    let totalWeight = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product ${item.product} not found`
        });
      }

      if (product.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: `Product ${product.name} is not available`
        });
      }

      // Check stock availability
      if (product.inventory.trackQuantity && 
          product.inventory.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.inventory.quantity}`
        });
      }

      const price = product.salePrice || product.price;
      const itemTotal = price * item.quantity;
      subtotal += itemTotal;
      
      if (product.dimensions?.weight) {
        totalWeight += product.dimensions.weight * item.quantity;
      }

      processedItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        price: price,
        quantity: item.quantity,
        total: itemTotal,
        variation: item.variation || null
      });
    }

    // Calculate totals (simplified - you might want to add tax calculation)
    const tax = 0; // Implement tax calculation based on your requirements
    const shipping = 0; // Implement shipping calculation
    const discount = 0; // Implement coupon discount calculation
    const total = subtotal + tax + shipping - discount;

    // Generate order number
    const orderCount = await Order.countDocuments();
    const orderNumber = `ORD-${Date.now()}-${String(orderCount + 1).padStart(4, '0')}`;

    // Create order
    const order = new Order({
      orderNumber,
      customer: req.user._id,
      items: processedItems,
      status: 'pending',
      paymentStatus: 'pending',
      fulfillmentStatus: 'unfulfilled',
      totals: {
        subtotal,
        tax,
        shipping,
        discount,
        total
      },
      currency: 'USD', // You might want to make this configurable
      billing: billingAddress,
      shipping: shippingAddress || billingAddress,
      payment: {
        method: paymentMethod,
        status: 'pending'
      },
      coupon: couponCode ? { code: couponCode, discount } : null,
      notes: notes || '',
      timeline: [{
        status: 'pending',
        timestamp: new Date(),
        note: 'Order created'
      }]
    });

    await order.save();

    // Update product stock
    for (const item of processedItems) {
      const product = await Product.findById(item.product);
      if (product.inventory.trackQuantity) {
        await Product.findByIdAndUpdate(
          item.product,
          { 
            $inc: { 
              'inventory.quantity': -item.quantity,
              totalSales: item.quantity,
              totalRevenue: item.total
            }
          }
        );
      }
    }

    // Populate the created order
    await order.populate('customer', 'firstName lastName email');
    await order.populate('items.product', 'name slug images');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update order status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus, fulfillmentStatus, note } = req.body;

    // Only admin and editors can update order status
    if (req.user.role !== 'admin' && req.user.role !== 'editor') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update order status'
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const updateData = {};
    const timelineEntry = {
      timestamp: new Date(),
      updatedBy: req.user._id
    };

    if (status && status !== order.status) {
      updateData.status = status;
      timelineEntry.status = status;
      timelineEntry.note = note || `Order status changed to ${status}`;
    }

    if (paymentStatus && paymentStatus !== order.paymentStatus) {
      updateData.paymentStatus = paymentStatus;
      updateData['payment.status'] = paymentStatus;
      if (paymentStatus === 'paid') {
        updateData['payment.paidAt'] = new Date();
      }
      timelineEntry.note = (timelineEntry.note || '') + ` Payment status: ${paymentStatus}`;
    }

    if (fulfillmentStatus && fulfillmentStatus !== order.fulfillmentStatus) {
      updateData.fulfillmentStatus = fulfillmentStatus;
      if (fulfillmentStatus === 'fulfilled') {
        updateData.fulfilledAt = new Date();
      }
      timelineEntry.note = (timelineEntry.note || '') + ` Fulfillment status: ${fulfillmentStatus}`;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid status updates provided'
      });
    }

    // Add timeline entry
    updateData.$push = { timeline: timelineEntry };
    updateData.updatedAt = new Date();

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    )
      .populate('customer', 'firstName lastName email')
      .populate('items.product', 'name slug images');

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: { order: updatedOrder }
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Cancel an order
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check permissions
    const isOwner = order.customer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin' || req.user.role === 'editor';
    
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order'
      });
    }

    // Check if order can be cancelled
    if (order.status === 'cancelled' || order.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status: ${order.status}`
      });
    }

    if (order.fulfillmentStatus === 'fulfilled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel fulfilled order'
      });
    }

    // Restore product stock
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product && product.inventory.trackQuantity) {
        await Product.findByIdAndUpdate(
          item.product,
          { 
            $inc: { 
              'inventory.quantity': item.quantity,
              totalSales: -item.quantity,
              totalRevenue: -item.total
            }
          }
        );
      }
    }

    // Update order
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      {
        status: 'cancelled',
        cancelledAt: new Date(),
        $push: {
          timeline: {
            status: 'cancelled',
            timestamp: new Date(),
            note: reason || 'Order cancelled',
            updatedBy: req.user._id
          }
        }
      },
      { new: true }
    )
      .populate('customer', 'firstName lastName email')
      .populate('items.product', 'name slug images');

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order: updatedOrder }
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get order statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getOrderStats = async (req, res) => {
  try {
    // Only admin and editors can view stats
    if (req.user.role !== 'admin' && req.user.role !== 'editor') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view order statistics'
      });
    }

    const { period = '30d' } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const stats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$totals.total' },
          averageOrderValue: { $avg: '$totals.total' },
          pendingOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    const result = stats[0] || {
      totalOrders: 0,
      totalRevenue: 0,
      averageOrderValue: 0,
      pendingOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0
    };

    res.json({
      success: true,
      data: {
        period,
        stats: result
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export default {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  cancelOrder,
  getOrderStats
};
import { User, Post, Product, Order } from '../models/index.js';

/**
 * Get dashboard statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getDashboardStats = async (req, res) => {
  try {
    // Get current date and date 30 days ago for comparison
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Get total counts
    const [totalPosts, totalProducts, totalOrders, totalUsers] = await Promise.all([
      Post.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      User.countDocuments({ isActive: true })
    ]);

    // Get counts from last 30 days for comparison
    const [postsLast30, productsLast30, ordersLast30, usersLast30] = await Promise.all([
      Post.countDocuments({ 
        isActive: true, 
        createdAt: { $gte: thirtyDaysAgo } 
      }),
      Product.countDocuments({ 
        isActive: true, 
        createdAt: { $gte: thirtyDaysAgo } 
      }),
      Order.countDocuments({ 
        createdAt: { $gte: thirtyDaysAgo } 
      }),
      User.countDocuments({ 
        isActive: true, 
        createdAt: { $gte: thirtyDaysAgo } 
      })
    ]);

    // Get counts from 30-60 days ago for percentage calculation
    const [postsPrevious30, productsPrevious30, ordersPrevious30, usersPrevious30] = await Promise.all([
      Post.countDocuments({ 
        isActive: true, 
        createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } 
      }),
      Product.countDocuments({ 
        isActive: true, 
        createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } 
      }),
      Order.countDocuments({ 
        createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } 
      }),
      User.countDocuments({ 
        isActive: true, 
        createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } 
      })
    ]);

    // Calculate percentage changes
    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? '+100%' : '0%';
      const change = ((current - previous) / previous) * 100;
      return change >= 0 ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`;
    };

    const stats = {
      totalPosts,
      totalProducts,
      totalOrders,
      totalUsers,
      postsChange: calculateChange(postsLast30, postsPrevious30),
      productsChange: calculateChange(productsLast30, productsPrevious30),
      ordersChange: calculateChange(ordersLast30, ordersPrevious30),
      usersChange: calculateChange(usersLast30, usersPrevious30)
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get recent posts for dashboard
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getRecentPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    
    const recentPosts = await Post.find({ isActive: true })
      .populate('author', 'firstName lastName email')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('title slug status createdAt updatedAt author category');

    res.json({
      success: true,
      data: recentPosts
    });
  } catch (error) {
    console.error('Error fetching recent posts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent posts',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get recent orders for dashboard
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getRecentOrders = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    
    const recentOrders = await Order.find()
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('orderNumber status totalAmount createdAt user');

    res.json({
      success: true,
      data: recentOrders
    });
  } catch (error) {
    console.error('Error fetching recent orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent orders',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get product statistics for dashboard
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProductStats = async (req, res) => {
  try {
    // Get product statistics
    const [totalProducts, activeProducts, outOfStockProducts] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ stock: { $lte: 0 }, isActive: true })
    ]);

    // Get top selling products (based on orders)
    const topProducts = await Product.aggregate([
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'items.product',
          as: 'orders'
        }
      },
      {
        $addFields: {
          totalSold: {
            $sum: {
              $map: {
                input: '$orders',
                as: 'order',
                in: {
                  $sum: {
                    $map: {
                      input: '$$order.items',
                      as: 'item',
                      in: {
                        $cond: {
                          if: { $eq: ['$$item.product', '$_id'] },
                          then: '$$item.quantity',
                          else: 0
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      {
        $sort: { totalSold: -1 }
      },
      {
        $limit: 5
      },
      {
        $project: {
          name: 1,
          price: 1,
          stock: 1,
          totalSold: 1
        }
      }
    ]);

    const stats = {
      totalProducts,
      activeProducts,
      outOfStockProducts,
      topProducts
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching product stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching product statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};
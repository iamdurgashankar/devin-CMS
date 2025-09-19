import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// Import route modules
import authRoutes from './auth.js';
import postsRoutes from './posts.js';
import productsRoutes from './products.js';
import pagesRoutes from './pages.js';
import categoriesRoutes from './categories.js';
import ordersRoutes from './orders.js';
import dashboardRoutes from './dashboard.js';

const router = express.Router();

// Global rate limiting
const globalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks and static assets
    return req.path === '/health' || req.path.startsWith('/static/');
  }
});

// Apply global middleware
router.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://api.stripe.com"]
    }
  }
}));

router.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

router.use(globalLimit);

// API Health Check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'CMS API is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Info endpoint
router.get('/info', (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'Devin CMS API',
      version: process.env.API_VERSION || '1.0.0',
      description: 'A comprehensive Content Management System with e-commerce capabilities',
      endpoints: {
        auth: '/api/auth',
        posts: '/api/posts',
        products: '/api/products',
        pages: '/api/pages',
        categories: '/api/categories',
        orders: '/api/orders',
        dashboard: '/api/dashboard'
      },
      features: [
        'User Authentication & Authorization',
        'Content Management (Posts, Pages)',
        'E-commerce (Products, Orders)',
        'Category Management',
        'Visual Page Builder',
        'Role-based Access Control',
        'RESTful API',
        'Rate Limiting',
        'Security Headers'
      ],
      documentation: '/api/docs'
    }
  });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/posts', postsRoutes);
router.use('/products', productsRoutes);
router.use('/pages', pagesRoutes);
router.use('/categories', categoriesRoutes);
router.use('/orders', ordersRoutes);
router.use('/dashboard', dashboardRoutes);

// API Documentation endpoint (placeholder)
router.get('/docs', (req, res) => {
  res.json({
    success: true,
    message: 'API Documentation',
    data: {
      baseUrl: req.protocol + '://' + req.get('host') + '/api',
      authentication: {
        type: 'Bearer Token (JWT)',
        header: 'Authorization: Bearer <token>',
        endpoints: {
          register: 'POST /auth/register',
          login: 'POST /auth/login',
          refresh: 'POST /auth/refresh-token',
          logout: 'POST /auth/logout'
        }
      },
      resources: {
        posts: {
          description: 'Content management for blog posts and articles',
          endpoints: {
            list: 'GET /posts',
            create: 'POST /posts',
            read: 'GET /posts/:id',
            update: 'PUT /posts/:id',
            delete: 'DELETE /posts/:id'
          }
        },
        products: {
          description: 'E-commerce product management',
          endpoints: {
            list: 'GET /products',
            create: 'POST /products',
            read: 'GET /products/:id',
            update: 'PUT /products/:id',
            delete: 'DELETE /products/:id'
          }
        },
        pages: {
          description: 'Visual page builder and static page management',
          endpoints: {
            list: 'GET /pages',
            create: 'POST /pages',
            read: 'GET /pages/:id',
            update: 'PUT /pages/:id',
            delete: 'DELETE /pages/:id'
          }
        },
        categories: {
          description: 'Hierarchical category management for posts and products',
          endpoints: {
            list: 'GET /categories',
            create: 'POST /categories',
            read: 'GET /categories/:id',
            update: 'PUT /categories/:id',
            delete: 'DELETE /categories/:id'
          }
        },
        orders: {
          description: 'E-commerce order management and processing',
          endpoints: {
            list: 'GET /orders',
            create: 'POST /orders',
            read: 'GET /orders/:id',
            updateStatus: 'PATCH /orders/:id/status',
            cancel: 'PATCH /orders/:id/cancel'
          }
        }
      },
      rateLimiting: {
        global: '1000 requests per 15 minutes',
        write: '20 requests per 15 minutes',
        read: '100 requests per 15 minutes'
      },
      errorCodes: {
        400: 'Bad Request - Invalid input data',
        401: 'Unauthorized - Authentication required',
        403: 'Forbidden - Insufficient permissions',
        404: 'Not Found - Resource not found',
        429: 'Too Many Requests - Rate limit exceeded',
        500: 'Internal Server Error - Server error'
      }
    }
  });
});

// Catch-all route for undefined API endpoints
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    availableEndpoints: {
        auth: '/api/auth',
        posts: '/api/posts',
        products: '/api/products',
        pages: '/api/pages',
        categories: '/api/categories',
        orders: '/api/orders',
        dashboard: '/api/dashboard',
        health: '/api/health',
        info: '/api/info',
        docs: '/api/docs'
      }
  });
});

// Global error handler for API routes
router.use((error, req, res, next) => {
  console.error('API Error:', error);
  
  // Handle different types of errors
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }
  
  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }
  
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    });
  }
  
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
  
  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired'
    });
  }
  
  // Default server error
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

export default router;
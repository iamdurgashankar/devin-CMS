import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { AppError } from '../utils/errors.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import jwtUtils from '../utils/jwt.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';

/**
 * Authentication middleware to verify JWT tokens
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const authenticate = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = jwtUtils.extractTokenFromHeader(authHeader);

    if (!token) {
      return next(new AppError('Access token is required', 401));
    }

    // Verify the token using JWT utilities
    const decoded = jwtUtils.verifyAccessToken(token);

    // Check if user still exists
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      throw new AppError('User no longer exists', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      throw new AppError('User account is deactivated', 401);
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      throw new AppError('Invalid access token: ' + error.message, 401);
    } else if (error.name === 'TokenExpiredError') {
      throw new AppError('Access token has expired', 401);
    } else {
      throw error;
    }
  }
};

/**
 * Optional authentication middleware - doesn't fail if no token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = jwtUtils.extractTokenFromHeader(authHeader);

    if (!token) {
      return next();
    }

    const decoded = jwtUtils.verifyAccessToken(token);
    const user = await User.findById(decoded.userId).select('-password -refreshTokens');

    if (user && user.status === 'active') {
      req.user = user;
      req.token = token;
      req.tokenPayload = decoded;
    }

    next();
  } catch (error) {
    // Silently continue without authentication
    next();
  }
};

/**
 * Role-based authorization middleware
 * @param {...String} roles - Allowed roles
 * @returns {Function} Middleware function
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }

    next();
  };
};

/**
 * Permission-based authorization middleware
 * @param {String} permission - Required permission
 * @returns {Function} Middleware function
 */
export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    // Super admin has all permissions
    if (req.user.role === 'super_admin') {
      return next();
    }

    // Check if user has the required permission
    if (!req.user.permissions || !req.user.permissions.includes(permission)) {
      return next(new AppError(`Permission '${permission}' required`, 403));
    }

    next();
  };
};

/**
 * Owner or admin authorization middleware
 * @param {String} resourceField - Field name to check ownership (default: 'author')
 * @returns {Function} Middleware function
 */
export const authorizeOwnerOrAdmin = (resourceField = 'author') => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    // Admin and super admin can access any resource
    if (['admin', 'super_admin'].includes(req.user.role)) {
      return next();
    }

    // Check if user owns the resource
    const resourceId = req.params.id;
    if (!resourceId) {
      return next(new AppError('Resource ID required', 400));
    }

    // This middleware should be used after fetching the resource
    // The resource should be attached to req.resource
    if (!req.resource) {
      return next(new AppError('Resource not found', 404));
    }

    const ownerId = req.resource[resourceField];
    if (!ownerId || ownerId.toString() !== req.user._id.toString()) {
      return next(new AppError('Access denied', 403));
    }

    next();
  };
};

/**
 * Email verification required middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const requireEmailVerification = (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  if (!req.user.emailVerified) {
    return next(new AppError('Email verification required', 403));
  }

  next();
};

/**
 * Rate limiting by user middleware
 * @param {Number} maxRequests - Maximum requests per window
 * @param {Number} windowMs - Time window in milliseconds
 * @returns {Function} Middleware function
 */
export const rateLimitByUser = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const userRequests = new Map();

  return (req, res, next) => {
    if (!req.user) {
      return next();
    }

    const userId = req.user._id.toString();
    const now = Date.now();
    const windowStart = now - windowMs;

    // Get or create user request history
    if (!userRequests.has(userId)) {
      userRequests.set(userId, []);
    }

    const requests = userRequests.get(userId);
    
    // Remove old requests outside the window
    const validRequests = requests.filter(timestamp => timestamp > windowStart);
    
    // Check if user exceeded the limit
    if (validRequests.length >= maxRequests) {
      return next(new AppError('Too many requests. Please try again later.', 429));
    }

    // Add current request
    validRequests.push(now);
    userRequests.set(userId, validRequests);

    // Clean up old entries periodically
    if (Math.random() < 0.01) { // 1% chance
      for (const [key, timestamps] of userRequests.entries()) {
        const validTimestamps = timestamps.filter(t => t > windowStart);
        if (validTimestamps.length === 0) {
          userRequests.delete(key);
        } else {
          userRequests.set(key, validTimestamps);
        }
      }
    }

    next();
  };
};

/**
 * API key authentication middleware (for external integrations)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
export const authenticateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'] || req.query.api_key;

    if (!apiKey) {
      return next(new AppError('API key is required', 401));
    }

    // Find user by API key
    const user = await User.findOne({ 
      'apiKeys.key': apiKey,
      'apiKeys.isActive': true
    }).select('-password -refreshTokens');

    if (!user) {
      return next(new AppError('Invalid API key', 401));
    }

    if (user.status !== 'active') {
      return next(new AppError('User account is not active', 401));
    }

    // Update API key last used
    const apiKeyObj = user.apiKeys.find(key => key.key === apiKey);
    if (apiKeyObj) {
      apiKeyObj.lastUsed = new Date();
      await user.save();
    }

    req.user = user;
    req.apiKey = apiKey;

    next();
  } catch (error) {
    next(new AppError(error.message, 401));
  }
};

/**
 * Middleware to check if user can perform action on specific resource
 * @param {String} action - Action to perform (create, read, update, delete)
 * @param {String} resource - Resource type
 * @returns {Function} Middleware function
 */
export const canPerformAction = (action, resource) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    // Super admin can do everything
    if (req.user.role === 'super_admin') {
      return next();
    }

    // Check role-based permissions
    const rolePermissions = {
      admin: ['create', 'read', 'update', 'delete'],
      editor: ['create', 'read', 'update'],
      author: ['create', 'read', 'update'], // own content only
      subscriber: ['read']
    };

    const userRole = req.user.role;
    const allowedActions = rolePermissions[userRole] || [];

    if (!allowedActions.includes(action)) {
      return next(new AppError(`Cannot perform '${action}' on '${resource}'`, 403));
    }

    // For authors, additional checks might be needed for ownership
    if (userRole === 'author' && ['update', 'delete'].includes(action)) {
      // This should be combined with authorizeOwnerOrAdmin middleware
      req.requireOwnership = true;
    }

    next();
  };
};

export default {
  authenticate,
  optionalAuth,
  authorize,
  requirePermission,
  authorizeOwnerOrAdmin,
  requireEmailVerification,
  rateLimitByUser,
  authenticateApiKey,
  canPerformAction
};
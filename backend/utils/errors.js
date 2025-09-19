/**
 * Custom Application Error class
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = isOperational;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error class
 */
export class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

/**
 * Authentication Error class
 */
export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

/**
 * Authorization Error class
 */
export class AuthorizationError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403);
    this.name = 'AuthorizationError';
  }
}

/**
 * Not Found Error class
 */
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

/**
 * Conflict Error class
 */
export class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409);
    this.name = 'ConflictError';
  }
}

/**
 * Rate Limit Error class
 */
export class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429);
    this.name = 'RateLimitError';
  }
}

/**
 * Database Error class
 */
export class DatabaseError extends AppError {
  constructor(message = 'Database operation failed', originalError = null) {
    super(message, 500);
    this.name = 'DatabaseError';
    this.originalError = originalError;
  }
}

/**
 * External Service Error class
 */
export class ExternalServiceError extends AppError {
  constructor(service, message = 'External service error', statusCode = 502) {
    super(`${service}: ${message}`, statusCode);
    this.name = 'ExternalServiceError';
    this.service = service;
  }
}

/**
 * File Upload Error class
 */
export class FileUploadError extends AppError {
  constructor(message = 'File upload failed') {
    super(message, 400);
    this.name = 'FileUploadError';
  }
}

/**
 * Payment Error class
 */
export class PaymentError extends AppError {
  constructor(message = 'Payment processing failed', code = null) {
    super(message, 402);
    this.name = 'PaymentError';
    this.code = code;
  }
}

/**
 * Error factory function
 * @param {String} type - Error type
 * @param {String} message - Error message
 * @param {*} extra - Additional error data
 * @returns {AppError} Error instance
 */
export const createError = (type, message, extra = null) => {
  const errorTypes = {
    validation: ValidationError,
    authentication: AuthenticationError,
    authorization: AuthorizationError,
    notFound: NotFoundError,
    conflict: ConflictError,
    rateLimit: RateLimitError,
    database: DatabaseError,
    externalService: ExternalServiceError,
    fileUpload: FileUploadError,
    payment: PaymentError
  };

  const ErrorClass = errorTypes[type] || AppError;
  
  if (type === 'validation' && Array.isArray(extra)) {
    return new ErrorClass(message, extra);
  }
  
  if (type === 'externalService' && extra) {
    return new ErrorClass(extra, message);
  }
  
  return new ErrorClass(message);
};

/**
 * Async error handler wrapper
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Wrapped function
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Handle Mongoose validation errors
 * @param {Object} error - Mongoose validation error
 * @returns {ValidationError} Formatted validation error
 */
export const handleValidationError = (error) => {
  const errors = Object.values(error.errors).map(err => ({
    field: err.path,
    message: err.message,
    value: err.value
  }));
  
  return new ValidationError('Validation failed', errors);
};

/**
 * Handle Mongoose duplicate key errors
 * @param {Object} error - Mongoose duplicate key error
 * @returns {ConflictError} Formatted conflict error
 */
export const handleDuplicateKeyError = (error) => {
  const field = Object.keys(error.keyValue)[0];
  const value = error.keyValue[field];
  
  return new ConflictError(`${field} '${value}' already exists`);
};

/**
 * Handle Mongoose cast errors
 * @param {Object} error - Mongoose cast error
 * @returns {ValidationError} Formatted validation error
 */
export const handleCastError = (error) => {
  return new ValidationError(`Invalid ${error.path}: ${error.value}`);
};

/**
 * Handle JWT errors
 * @param {Object} error - JWT error
 * @returns {AuthenticationError} Formatted authentication error
 */
export const handleJWTError = (error) => {
  if (error.name === 'JsonWebTokenError') {
    return new AuthenticationError('Invalid token');
  }
  
  if (error.name === 'TokenExpiredError') {
    return new AuthenticationError('Token has expired');
  }
  
  return new AuthenticationError('Authentication failed');
};

/**
 * Error response formatter
 * @param {Error} error - Error object
 * @param {Object} req - Express request object
 * @returns {Object} Formatted error response
 */
export const formatErrorResponse = (error, req) => {
  const response = {
    success: false,
    error: {
      message: error.message,
      status: error.status || 'error',
      statusCode: error.statusCode || 500
    }
  };

  // Add error code if available
  if (error.code) {
    response.error.code = error.code;
  }

  // Add validation errors if available
  if (error.errors && Array.isArray(error.errors)) {
    response.error.details = error.errors;
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.error.stack = error.stack;
    response.error.name = error.name;
  }

  // Add request info in development
  if (process.env.NODE_ENV === 'development' && req) {
    response.request = {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    };
  }

  return response;
};

/**
 * Log error with context
 * @param {Error} error - Error object
 * @param {Object} req - Express request object
 * @param {String} context - Additional context
 */
export const logError = (error, req = null, context = '') => {
  const logData = {
    message: error.message,
    name: error.name,
    statusCode: error.statusCode,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    context
  };

  if (req) {
    logData.request = {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id
    };
  }

  // Use appropriate log level based on error type
  if (error.statusCode >= 500) {
    console.error('Server Error:', logData);
  } else if (error.statusCode >= 400) {
    console.warn('Client Error:', logData);
  } else {
    console.info('Error:', logData);
  }
};

export default {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  DatabaseError,
  ExternalServiceError,
  FileUploadError,
  PaymentError,
  createError,
  asyncHandler,
  handleValidationError,
  handleDuplicateKeyError,
  handleCastError,
  handleJWTError,
  formatErrorResponse,
  logError
};
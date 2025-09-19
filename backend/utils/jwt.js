import jwt from 'jsonwebtoken';
import crypto from 'crypto';

class JWTUtils {
  constructor() {
    this.accessTokenSecret = process.env.JWT_ACCESS_SECRET || 'your-access-token-secret';
    this.refreshTokenSecret = process.env.JWT_REFRESH_SECRET || 'your-refresh-token-secret';
    this.accessTokenExpiry = process.env.JWT_ACCESS_EXPIRY || '15m';
    this.refreshTokenExpiry = process.env.JWT_REFRESH_EXPIRY || '7d';
  }

  /**
   * Generate access token
   * @param {Object} payload - User payload
   * @returns {String} JWT access token
   */
  generateAccessToken(payload) {
    return jwt.sign(
      {
        userId: payload.userId || payload._id,
        email: payload.email,
        role: payload.role,
        type: 'access'
      },
      this.accessTokenSecret,
      {
        expiresIn: this.accessTokenExpiry,
        issuer: 'devin-cms',
        audience: 'devin-cms-users'
      }
    );
  }

  /**
   * Generate refresh token
   * @param {Object} payload - User payload
   * @returns {String} JWT refresh token
   */
  generateRefreshToken(payload) {
    return jwt.sign(
      {
        userId: payload.userId || payload._id,
        email: payload.email,
        type: 'refresh',
        tokenId: crypto.randomUUID()
      },
      this.refreshTokenSecret,
      {
        expiresIn: this.refreshTokenExpiry,
        issuer: 'devin-cms',
        audience: 'devin-cms-users'
      }
    );
  }

  /**
   * Generate both access and refresh tokens
   * @param {Object} user - User object
   * @returns {Object} Token pair
   */
  generateTokenPair(user) {
    const payload = {
      userId: user._id,
      email: user.email,
      role: user.role
    };

    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
      expiresIn: this.getTokenExpiry(this.accessTokenExpiry)
    };
  }

  /**
   * Verify access token
   * @param {String} token - JWT token
   * @returns {Object} Decoded token payload
   */
  verifyAccessToken(token) {
    try {
      const decoded = jwt.verify(token, this.accessTokenSecret, {
        issuer: 'devin-cms',
        audience: 'devin-cms-users'
      });
      
      if (decoded.type !== 'access') {
        throw new Error('Invalid token type');
      }
      
      return decoded;
    } catch (error) {
      throw new Error(`Invalid access token: ${error.message}`);
    }
  }

  /**
   * Verify refresh token
   * @param {String} token - JWT refresh token
   * @returns {Object} Decoded token payload
   */
  verifyRefreshToken(token) {
    try {
      const decoded = jwt.verify(token, this.refreshTokenSecret, {
        issuer: 'devin-cms',
        audience: 'devin-cms-users'
      });
      
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }
      
      return decoded;
    } catch (error) {
      throw new Error(`Invalid refresh token: ${error.message}`);
    }
  }

  /**
   * Extract token from Authorization header
   * @param {String} authHeader - Authorization header value
   * @returns {String|null} JWT token
   */
  extractTokenFromHeader(authHeader) {
    if (!authHeader) return null;
    
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }
    
    return parts[1];
  }

  /**
   * Generate email verification token
   * @param {String} email - User email
   * @returns {String} Verification token
   */
  generateEmailVerificationToken(email) {
    return jwt.sign(
      {
        email,
        type: 'email_verification'
      },
      this.accessTokenSecret,
      {
        expiresIn: '24h',
        issuer: 'devin-cms'
      }
    );
  }

  /**
   * Generate password reset token
   * @param {String} userId - User ID
   * @param {String} email - User email
   * @returns {String} Reset token
   */
  generatePasswordResetToken(userId, email) {
    return jwt.sign(
      {
        userId,
        email,
        type: 'password_reset',
        resetId: crypto.randomUUID()
      },
      this.accessTokenSecret,
      {
        expiresIn: '1h',
        issuer: 'devin-cms'
      }
    );
  }

  /**
   * Verify email verification token
   * @param {String} token - Verification token
   * @returns {Object} Decoded token
   */
  verifyEmailVerificationToken(token) {
    try {
      const decoded = jwt.verify(token, this.accessTokenSecret, {
        issuer: 'devin-cms'
      });
      
      if (decoded.type !== 'email_verification') {
        throw new Error('Invalid token type');
      }
      
      return decoded;
    } catch (error) {
      throw new Error(`Invalid verification token: ${error.message}`);
    }
  }

  /**
   * Verify password reset token
   * @param {String} token - Reset token
   * @returns {Object} Decoded token
   */
  verifyPasswordResetToken(token) {
    try {
      const decoded = jwt.verify(token, this.accessTokenSecret, {
        issuer: 'devin-cms'
      });
      
      if (decoded.type !== 'password_reset') {
        throw new Error('Invalid token type');
      }
      
      return decoded;
    } catch (error) {
      throw new Error(`Invalid reset token: ${error.message}`);
    }
  }

  /**
   * Get token expiry in seconds
   * @param {String} expiry - Expiry string (e.g., '15m', '7d')
   * @returns {Number} Expiry in seconds
   */
  getTokenExpiry(expiry) {
    const units = {
      s: 1,
      m: 60,
      h: 3600,
      d: 86400
    };
    
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // Default 15 minutes
    
    const [, value, unit] = match;
    return parseInt(value) * units[unit];
  }

  /**
   * Check if token is expired
   * @param {Object} decoded - Decoded token
   * @returns {Boolean} Is expired
   */
  isTokenExpired(decoded) {
    if (!decoded.exp) return true;
    return Date.now() >= decoded.exp * 1000;
  }

  /**
   * Get token remaining time in seconds
   * @param {Object} decoded - Decoded token
   * @returns {Number} Remaining seconds
   */
  getTokenRemainingTime(decoded) {
    if (!decoded.exp) return 0;
    const remaining = decoded.exp * 1000 - Date.now();
    return Math.max(0, Math.floor(remaining / 1000));
  }

  /**
   * Decode token without verification (for debugging)
   * @param {String} token - JWT token
   * @returns {Object} Decoded token
   */
  decodeToken(token) {
    try {
      return jwt.decode(token, { complete: true });
    } catch (error) {
      throw new Error(`Failed to decode token: ${error.message}`);
    }
  }
}

// Create singleton instance
const jwtUtils = new JWTUtils();

export default jwtUtils;

// Named exports for convenience
export const {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  verifyAccessToken,
  verifyRefreshToken,
  extractTokenFromHeader,
  generateEmailVerificationToken,
  generatePasswordResetToken,
  verifyEmailVerificationToken,
  verifyPasswordResetToken
} = jwtUtils;
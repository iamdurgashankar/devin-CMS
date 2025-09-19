import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  description: {
    type: String,
    required: [true, 'Product description is required']
  },
  shortDescription: {
    type: String,
    maxlength: [500, 'Short description cannot exceed 500 characters']
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  price: {
    regular: {
      type: Number,
      required: [true, 'Regular price is required'],
      min: [0, 'Price cannot be negative']
    },
    sale: {
      type: Number,
      min: [0, 'Sale price cannot be negative'],
      validate: {
        validator: function(value) {
          return !value || value < this.price.regular;
        },
        message: 'Sale price must be less than regular price'
      }
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true
    }
  },
  inventory: {
    quantity: {
      type: Number,
      required: [true, 'Inventory quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      default: 0
    },
    trackQuantity: {
      type: Boolean,
      default: true
    },
    allowBackorder: {
      type: Boolean,
      default: false
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: [0, 'Low stock threshold cannot be negative']
    }
  },
  categories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  attributes: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    value: {
      type: String,
      required: true,
      trim: true
    },
    isVariation: {
      type: Boolean,
      default: false
    }
  }],
  variations: [{
    name: {
      type: String,
      required: true
    },
    options: [{
      name: String,
      value: String,
      price: Number,
      sku: String,
      inventory: Number
    }]
  }],
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    weight: Number,
    unit: {
      type: String,
      enum: ['cm', 'in', 'kg', 'lb'],
      default: 'cm'
    }
  },
  shipping: {
    class: {
      type: String,
      enum: ['standard', 'express', 'overnight', 'free'],
      default: 'standard'
    },
    cost: {
      type: Number,
      min: [0, 'Shipping cost cannot be negative'],
      default: 0
    },
    freeShippingThreshold: {
      type: Number,
      min: [0, 'Free shipping threshold cannot be negative']
    }
  },
  seo: {
    metaTitle: {
      type: String,
      maxlength: [60, 'Meta title cannot exceed 60 characters']
    },
    metaDescription: {
      type: String,
      maxlength: [160, 'Meta description cannot exceed 160 characters']
    },
    keywords: [String],
    canonicalUrl: String
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'inactive', 'archived'],
    default: 'draft'
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'password'],
    default: 'public'
  },
  featured: {
    type: Boolean,
    default: false
  },
  digital: {
    type: Boolean,
    default: false
  },
  downloadable: {
    isDownloadable: {
      type: Boolean,
      default: false
    },
    files: [{
      name: String,
      url: String,
      downloadLimit: {
        type: Number,
        default: -1 // -1 means unlimited
      },
      expiryDays: {
        type: Number,
        default: 30
      }
    }]
  },
  reviews: [{
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    title: {
      type: String,
      maxlength: [100, 'Review title cannot exceed 100 characters']
    },
    comment: {
      type: String,
      maxlength: [1000, 'Review comment cannot exceed 1000 characters']
    },
    verified: {
      type: Boolean,
      default: false
    },
    helpful: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  relatedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  crossSellProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  upsellProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  totalSales: {
    type: Number,
    default: 0
  },
  totalRevenue: {
    type: Number,
    default: 0
  },
  customFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({ status: 1 });
productSchema.index({ visibility: 1 });
productSchema.index({ categories: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ 'price.regular': 1 });
productSchema.index({ 'price.sale': 1 });
productSchema.index({ 'inventory.quantity': 1 });
productSchema.index({ totalSales: -1 });
productSchema.index({ createdAt: -1 });

// Text search index
productSchema.index({
  name: 'text',
  description: 'text',
  shortDescription: 'text',
  tags: 'text'
});

// Virtual for current price (sale price if available, otherwise regular price)
productSchema.virtual('currentPrice').get(function() {
  return this.price.sale && this.price.sale > 0 ? this.price.sale : this.price.regular;
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (!this.price.sale || this.price.sale >= this.price.regular) return 0;
  return Math.round(((this.price.regular - this.price.sale) / this.price.regular) * 100);
});

// Virtual for stock status
productSchema.virtual('stockStatus').get(function() {
  if (!this.inventory.trackQuantity) return 'in-stock';
  if (this.inventory.quantity <= 0) {
    return this.inventory.allowBackorder ? 'backorder' : 'out-of-stock';
  }
  if (this.inventory.quantity <= this.inventory.lowStockThreshold) {
    return 'low-stock';
  }
  return 'in-stock';
});

// Virtual for average rating
productSchema.virtual('averageRating').get(function() {
  if (!this.reviews || this.reviews.length === 0) return 0;
  const approvedReviews = this.reviews.filter(review => review.status === 'approved');
  if (approvedReviews.length === 0) return 0;
  const sum = approvedReviews.reduce((acc, review) => acc + review.rating, 0);
  return Math.round((sum / approvedReviews.length) * 10) / 10;
});

// Virtual for review count
productSchema.virtual('reviewCount').get(function() {
  return this.reviews ? this.reviews.filter(review => review.status === 'approved').length : 0;
});

// Virtual for primary image
productSchema.virtual('primaryImage').get(function() {
  if (!this.images || this.images.length === 0) return null;
  const primary = this.images.find(img => img.isPrimary);
  return primary || this.images[0];
});

// Pre-save middleware to generate slug from name
productSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  next();
});

// Pre-save middleware to ensure only one primary image
productSchema.pre('save', function(next) {
  if (this.isModified('images') && this.images.length > 0) {
    let primaryCount = 0;
    this.images.forEach((img, index) => {
      if (img.isPrimary) {
        primaryCount++;
        if (primaryCount > 1) {
          img.isPrimary = false;
        }
      }
    });
    // If no primary image is set, make the first one primary
    if (primaryCount === 0) {
      this.images[0].isPrimary = true;
    }
  }
  next();
});

// Static method to find active products
productSchema.statics.findActive = function() {
  return this.find({ status: 'active', visibility: 'public' });
};

// Static method to find by slug
productSchema.statics.findBySlug = function(slug) {
  return this.findOne({ slug, status: 'active' });
};

// Static method to find featured products
productSchema.statics.findFeatured = function() {
  return this.find({ featured: true, status: 'active', visibility: 'public' });
};

// Instance method to check if in stock
productSchema.methods.isInStock = function(quantity = 1) {
  if (!this.inventory.trackQuantity) return true;
  if (this.inventory.quantity >= quantity) return true;
  return this.inventory.allowBackorder;
};

// Instance method to reduce stock
productSchema.methods.reduceStock = function(quantity) {
  if (this.inventory.trackQuantity) {
    this.inventory.quantity = Math.max(0, this.inventory.quantity - quantity);
  }
  this.totalSales += quantity;
  this.totalRevenue += (this.currentPrice * quantity);
  return this.save();
};

// Instance method to add review
productSchema.methods.addReview = function(customerId, rating, title, comment) {
  this.reviews.push({
    customer: customerId,
    rating,
    title,
    comment,
    status: 'pending'
  });
  return this.save();
};

const Product = mongoose.model('Product', productSchema);

export default Product;
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [100, 'Category name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    required: false,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  type: {
    type: String,
    enum: ['post', 'product', 'both'],
    default: 'both'
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  image: {
    url: String,
    alt: String,
    caption: String
  },
  color: {
    type: String,
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Color must be a valid hex color']
  },
  icon: {
    type: String,
    trim: true
  },
  order: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  visibility: {
    type: String,
    enum: ['public', 'private'],
    default: 'public'
  },
  featured: {
    type: Boolean,
    default: false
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
  settings: {
    showInMenu: {
      type: Boolean,
      default: true
    },
    showInSidebar: {
      type: Boolean,
      default: true
    },
    showPostCount: {
      type: Boolean,
      default: true
    },
    showProductCount: {
      type: Boolean,
      default: true
    }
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
categorySchema.index({ slug: 1 }, { unique: true });
categorySchema.index({ type: 1 });
categorySchema.index({ status: 1 });
categorySchema.index({ visibility: 1 });
categorySchema.index({ parent: 1 });
categorySchema.index({ order: 1 });
categorySchema.index({ featured: 1 });
categorySchema.index({ createdAt: -1 });

// Text search index
categorySchema.index({
  name: 'text',
  description: 'text'
});

// Virtual for full path (breadcrumb)
categorySchema.virtual('fullPath').get(function() {
  // This would need to be populated with parent data
  return this.name;
});

// Virtual for level (depth in hierarchy)
categorySchema.virtual('level').get(function() {
  let level = 0;
  let current = this;
  while (current.parent) {
    level++;
    current = current.parent;
  }
  return level;
});

// Virtual for post count
categorySchema.virtual('postCount', {
  ref: 'Post',
  localField: '_id',
  foreignField: 'categories',
  count: true,
  match: { status: 'published' }
});

// Virtual for product count
categorySchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'categories',
  count: true,
  match: { status: 'active' }
});

// Pre-save middleware to generate slug from name
categorySchema.pre('save', function(next) {
  if (this.isNew || (this.isModified('name') && (!this.slug || this.slug.trim() === ''))) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  next();
});

// Pre-save middleware to prevent circular references
categorySchema.pre('save', async function(next) {
  if (this.isModified('parent') && this.parent) {
    // Check if the parent is not the same as this category
    if (this.parent.toString() === this._id.toString()) {
      return next(new Error('Category cannot be its own parent'));
    }
    
    // Check for circular reference by traversing up the parent chain
    let currentParent = await this.constructor.findById(this.parent);
    const visited = new Set([this._id.toString()]);
    
    while (currentParent) {
      if (visited.has(currentParent._id.toString())) {
        return next(new Error('Circular reference detected in category hierarchy'));
      }
      visited.add(currentParent._id.toString());
      
      if (currentParent.parent) {
        currentParent = await this.constructor.findById(currentParent.parent);
      } else {
        break;
      }
    }
  }
  next();
});

// Post-save middleware to update parent's children array
categorySchema.post('save', async function(doc) {
  if (doc.parent) {
    await this.constructor.findByIdAndUpdate(
      doc.parent,
      { $addToSet: { children: doc._id } }
    );
  }
});

// Pre-remove middleware to handle children and update parent
categorySchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  try {
    // Move children to parent or make them root categories
    if (this.children && this.children.length > 0) {
      await this.constructor.updateMany(
        { _id: { $in: this.children } },
        { parent: this.parent || null }
      );
    }
    
    // Remove this category from parent's children array
    if (this.parent) {
      await this.constructor.findByIdAndUpdate(
        this.parent,
        { $pull: { children: this._id } }
      );
    }
    
    // Remove category from posts and products
    await mongoose.model('Post').updateMany(
      { categories: this._id },
      { $pull: { categories: this._id } }
    );
    
    await mongoose.model('Product').updateMany(
      { categories: this._id },
      { $pull: { categories: this._id } }
    );
    
    next();
  } catch (error) {
    next(error);
  }
});

// Static method to find root categories (no parent)
categorySchema.statics.findRoots = function(type = null) {
  const query = { parent: null, status: 'active', visibility: 'public' };
  if (type) {
    query.$or = [{ type: type }, { type: 'both' }];
  }
  return this.find(query).sort({ order: 1, name: 1 });
};

// Static method to find by slug
categorySchema.statics.findBySlug = function(slug) {
  return this.findOne({ slug, status: 'active' });
};

// Static method to find featured categories
categorySchema.statics.findFeatured = function(type = null) {
  const query = { featured: true, status: 'active', visibility: 'public' };
  if (type) {
    query.$or = [{ type: type }, { type: 'both' }];
  }
  return this.find(query).sort({ order: 1, name: 1 });
};

// Static method to build category tree
categorySchema.statics.buildTree = async function(type = null) {
  const query = { status: 'active', visibility: 'public' };
  if (type) {
    query.$or = [{ type: type }, { type: 'both' }];
  }
  
  const categories = await this.find(query).sort({ order: 1, name: 1 }).lean();
  const categoryMap = new Map();
  const tree = [];
  
  // Create a map for quick lookup
  categories.forEach(cat => {
    categoryMap.set(cat._id.toString(), { ...cat, children: [] });
  });
  
  // Build the tree structure
  categories.forEach(cat => {
    const category = categoryMap.get(cat._id.toString());
    if (cat.parent) {
      const parent = categoryMap.get(cat.parent.toString());
      if (parent) {
        parent.children.push(category);
      } else {
        tree.push(category); // Parent not found, treat as root
      }
    } else {
      tree.push(category);
    }
  });
  
  return tree;
};

// Instance method to get all descendants
categorySchema.methods.getDescendants = async function() {
  const descendants = [];
  const queue = [...this.children];
  
  while (queue.length > 0) {
    const childId = queue.shift();
    const child = await this.constructor.findById(childId);
    if (child) {
      descendants.push(child);
      queue.push(...child.children);
    }
  }
  
  return descendants;
};

// Instance method to get all ancestors
categorySchema.methods.getAncestors = async function() {
  const ancestors = [];
  let current = this;
  
  while (current.parent) {
    const parent = await this.constructor.findById(current.parent);
    if (parent) {
      ancestors.unshift(parent); // Add to beginning to maintain order
      current = parent;
    } else {
      break;
    }
  }
  
  return ancestors;
};

// Instance method to get breadcrumb path
categorySchema.methods.getBreadcrumb = async function() {
  const ancestors = await this.getAncestors();
  return [...ancestors, this].map(cat => ({
    _id: cat._id,
    name: cat.name,
    slug: cat.slug
  }));
};

const Category = mongoose.model('Category', categorySchema);

export default Category;
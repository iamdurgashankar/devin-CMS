import mongoose from 'mongoose';

const pageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Page title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-\/]+$/, 'Slug can only contain lowercase letters, numbers, hyphens, and forward slashes']
  },
  content: {
    type: String,
    default: ''
  },
  excerpt: {
    type: String,
    maxlength: [500, 'Excerpt cannot exceed 500 characters']
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'private', 'archived'],
    default: 'draft'
  },
  type: {
    type: String,
    enum: ['page', 'landing', 'template'],
    default: 'page'
  },
  template: {
    type: String,
    enum: ['default', 'full-width', 'sidebar-left', 'sidebar-right', 'custom'],
    default: 'default'
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Page author is required']
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Page',
    default: null
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Page'
  }],
  order: {
    type: Number,
    default: 0
  },
  featuredImage: {
    url: String,
    alt: String,
    caption: String
  },
  images: [{
    url: String,
    alt: String,
    caption: String
  }],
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
    canonicalUrl: String,
    noIndex: {
      type: Boolean,
      default: false
    },
    noFollow: {
      type: Boolean,
      default: false
    }
  },
  publishedAt: {
    type: Date,
    default: null
  },
  scheduledAt: {
    type: Date,
    default: null
  },
  views: {
    type: Number,
    default: 0
  },
  // Page Builder specific fields
  builder: {
    enabled: {
      type: Boolean,
      default: false
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    css: {
      type: String,
      default: ''
    },
    js: {
      type: String,
      default: ''
    },
    components: [{
      id: String,
      type: String,
      name: String,
      content: mongoose.Schema.Types.Mixed,
      styles: mongoose.Schema.Types.Mixed,
      attributes: mongoose.Schema.Types.Mixed,
      children: [mongoose.Schema.Types.Mixed]
    }]
  },
  // Navigation and menu settings
  navigation: {
    showInMenu: {
      type: Boolean,
      default: true
    },
    showInSitemap: {
      type: Boolean,
      default: true
    },
    showInBreadcrumb: {
      type: Boolean,
      default: true
    },
    menuTitle: {
      type: String,
      trim: true
    },
    menuOrder: {
      type: Number,
      default: 0
    }
  },
  // Access control
  access: {
    requireLogin: {
      type: Boolean,
      default: false
    },
    allowedRoles: [{
      type: String,
      enum: ['admin', 'editor', 'author', 'subscriber']
    }],
    password: {
      type: String,
      select: false
    }
  },
  // Comments (if enabled for pages)
  comments: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters']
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
  settings: {
    allowComments: {
      type: Boolean,
      default: false
    },
    requireApproval: {
      type: Boolean,
      default: true
    },
    showTitle: {
      type: Boolean,
      default: true
    },
    showDate: {
      type: Boolean,
      default: false
    },
    showAuthor: {
      type: Boolean,
      default: false
    }
  },
  // Custom fields for flexibility
  customFields: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  // Revision history
  revisions: [{
    content: String,
    builderData: mongoose.Schema.Types.Mixed,
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    note: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
pageSchema.index({ slug: 1 }, { unique: true });
pageSchema.index({ status: 1 });
pageSchema.index({ type: 1 });
pageSchema.index({ author: 1 });
pageSchema.index({ parent: 1 });
pageSchema.index({ publishedAt: -1 });
pageSchema.index({ order: 1 });
pageSchema.index({ 'navigation.showInMenu': 1 });
pageSchema.index({ 'navigation.menuOrder': 1 });
pageSchema.index({ createdAt: -1 });

// Text search index
pageSchema.index({
  title: 'text',
  content: 'text',
  excerpt: 'text'
});

// Virtual for full path (breadcrumb)
pageSchema.virtual('fullPath').get(function() {
  return this.slug;
});

// Virtual for level (depth in hierarchy)
pageSchema.virtual('level').get(function() {
  let level = 0;
  let current = this;
  while (current.parent) {
    level++;
    current = current.parent;
  }
  return level;
});

// Virtual for comment count
pageSchema.virtual('commentCount').get(function() {
  return this.comments ? this.comments.length : 0;
});

// Virtual for approved comment count
pageSchema.virtual('approvedCommentCount').get(function() {
  return this.comments ? this.comments.filter(comment => comment.status === 'approved').length : 0;
});

// Virtual for reading time (assuming 200 words per minute)
pageSchema.virtual('readingTime').get(function() {
  if (!this.content) return 0;
  const wordCount = this.content.split(/\s+/).length;
  return Math.ceil(wordCount / 200);
});

// Pre-save middleware to generate slug from title
pageSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  next();
});

// Pre-save middleware to set publishedAt when status changes to published
pageSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Pre-save middleware to generate excerpt from content if not provided
pageSchema.pre('save', function(next) {
  if (this.isModified('content') && !this.excerpt && this.content) {
    // Strip HTML tags and get first 150 characters
    const plainText = this.content.replace(/<[^>]*>/g, '');
    this.excerpt = plainText.substring(0, 150) + (plainText.length > 150 ? '...' : '');
  }
  next();
});

// Pre-save middleware to prevent circular references in parent-child relationship
pageSchema.pre('save', async function(next) {
  if (this.isModified('parent') && this.parent) {
    // Check if the parent is not the same as this page
    if (this.parent.toString() === this._id.toString()) {
      return next(new Error('Page cannot be its own parent'));
    }
    
    // Check for circular reference by traversing up the parent chain
    let currentParent = await this.constructor.findById(this.parent);
    const visited = new Set([this._id.toString()]);
    
    while (currentParent) {
      if (visited.has(currentParent._id.toString())) {
        return next(new Error('Circular reference detected in page hierarchy'));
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

// Pre-save middleware to create revision
pageSchema.pre('save', function(next) {
  if (this.isModified('content') || this.isModified('builder.data')) {
    // Only keep last 10 revisions
    if (this.revisions.length >= 10) {
      this.revisions = this.revisions.slice(-9);
    }
    
    this.revisions.push({
      content: this.content,
      builderData: this.builder.data,
      author: this.author,
      note: 'Auto-saved revision'
    });
  }
  next();
});

// Post-save middleware to update parent's children array
pageSchema.post('save', async function(doc) {
  if (doc.parent) {
    await this.constructor.findByIdAndUpdate(
      doc.parent,
      { $addToSet: { children: doc._id } }
    );
  }
});

// Pre-remove middleware to handle children and update parent
pageSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  try {
    // Move children to parent or make them root pages
    if (this.children && this.children.length > 0) {
      await this.constructor.updateMany(
        { _id: { $in: this.children } },
        { parent: this.parent || null }
      );
    }
    
    // Remove this page from parent's children array
    if (this.parent) {
      await this.constructor.findByIdAndUpdate(
        this.parent,
        { $pull: { children: this._id } }
      );
    }
    
    next();
  } catch (error) {
    next(error);
  }
});

// Static method to find published pages
pageSchema.statics.findPublished = function() {
  return this.find({ 
    status: 'published',
    $or: [
      { publishedAt: { $lte: new Date() } },
      { publishedAt: null }
    ]
  }).sort({ order: 1, title: 1 });
};

// Static method to find by slug
pageSchema.statics.findBySlug = function(slug) {
  return this.findOne({ slug });
};

// Static method to find root pages (no parent)
pageSchema.statics.findRoots = function() {
  return this.find({ 
    parent: null, 
    status: 'published',
    'navigation.showInMenu': true
  }).sort({ 'navigation.menuOrder': 1, order: 1, title: 1 });
};

// Static method to build page tree for navigation
pageSchema.statics.buildNavigationTree = async function() {
  const pages = await this.find({ 
    status: 'published',
    'navigation.showInMenu': true
  }).sort({ 'navigation.menuOrder': 1, order: 1, title: 1 }).lean();
  
  const pageMap = new Map();
  const tree = [];
  
  // Create a map for quick lookup
  pages.forEach(page => {
    pageMap.set(page._id.toString(), { ...page, children: [] });
  });
  
  // Build the tree structure
  pages.forEach(page => {
    const pageNode = pageMap.get(page._id.toString());
    if (page.parent) {
      const parent = pageMap.get(page.parent.toString());
      if (parent) {
        parent.children.push(pageNode);
      } else {
        tree.push(pageNode); // Parent not found, treat as root
      }
    } else {
      tree.push(pageNode);
    }
  });
  
  return tree;
};

// Instance method to increment views
pageSchema.methods.incrementViews = function() {
  return this.updateOne({ $inc: { views: 1 } });
};

// Instance method to add comment
pageSchema.methods.addComment = function(authorId, content) {
  if (!this.settings.allowComments) {
    throw new Error('Comments are not allowed on this page');
  }
  
  this.comments.push({
    author: authorId,
    content: content,
    status: this.settings.requireApproval ? 'pending' : 'approved'
  });
  return this.save();
};

// Instance method to get breadcrumb path
pageSchema.methods.getBreadcrumb = async function() {
  const ancestors = [];
  let current = this;
  
  while (current.parent) {
    const parent = await this.constructor.findById(current.parent);
    if (parent) {
      ancestors.unshift(parent);
      current = parent;
    } else {
      break;
    }
  }
  
  return [...ancestors, this].map(page => ({
    _id: page._id,
    title: page.title,
    slug: page.slug
  }));
};

// Instance method to check access permissions
pageSchema.methods.canAccess = function(user) {
  // Public pages
  if (!this.access.requireLogin && !this.access.password) {
    return true;
  }
  
  // Password protected pages (handled separately)
  if (this.access.password) {
    return false; // Requires password verification
  }
  
  // Login required
  if (this.access.requireLogin) {
    if (!user) return false;
    
    // Check role permissions
    if (this.access.allowedRoles && this.access.allowedRoles.length > 0) {
      return this.access.allowedRoles.includes(user.role);
    }
    
    return true; // Any logged-in user
  }
  
  return true;
};

const Page = mongoose.model('Page', pageSchema);

export default Page;
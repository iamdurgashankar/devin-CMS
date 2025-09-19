import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer is required']
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    sku: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    },
    total: {
      type: Number,
      required: true,
      min: [0, 'Total cannot be negative']
    },
    variation: {
      name: String,
      options: [{
        name: String,
        value: String
      }]
    },
    image: {
      url: String,
      alt: String
    },
    digitalDownload: {
      isDigital: {
        type: Boolean,
        default: false
      },
      downloadUrl: String,
      downloadLimit: {
        type: Number,
        default: -1 // -1 means unlimited
      },
      downloadCount: {
        type: Number,
        default: 0
      },
      expiryDate: Date
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', 'failed'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  fulfillmentStatus: {
    type: String,
    enum: ['unfulfilled', 'partial', 'fulfilled'],
    default: 'unfulfilled'
  },
  totals: {
    subtotal: {
      type: Number,
      required: true,
      min: [0, 'Subtotal cannot be negative']
    },
    tax: {
      type: Number,
      default: 0,
      min: [0, 'Tax cannot be negative']
    },
    shipping: {
      type: Number,
      default: 0,
      min: [0, 'Shipping cannot be negative']
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative']
    },
    total: {
      type: Number,
      required: true,
      min: [0, 'Total cannot be negative']
    }
  },
  currency: {
    type: String,
    default: 'USD',
    uppercase: true
  },
  billing: {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    company: {
      type: String,
      trim: true
    },
    address: {
      line1: {
        type: String,
        required: true,
        trim: true
      },
      line2: {
        type: String,
        trim: true
      },
      city: {
        type: String,
        required: true,
        trim: true
      },
      state: {
        type: String,
        required: true,
        trim: true
      },
      postalCode: {
        type: String,
        required: true,
        trim: true
      },
      country: {
        type: String,
        required: true,
        trim: true
      }
    }
  },
  shipping: {
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    company: {
      type: String,
      trim: true
    },
    address: {
      line1: {
        type: String,
        required: true,
        trim: true
      },
      line2: {
        type: String,
        trim: true
      },
      city: {
        type: String,
        required: true,
        trim: true
      },
      state: {
        type: String,
        required: true,
        trim: true
      },
      postalCode: {
        type: String,
        required: true,
        trim: true
      },
      country: {
        type: String,
        required: true,
        trim: true
      }
    },
    method: {
      type: String,
      enum: ['standard', 'express', 'overnight', 'pickup'],
      default: 'standard'
    },
    cost: {
      type: Number,
      default: 0,
      min: [0, 'Shipping cost cannot be negative']
    },
    estimatedDelivery: Date,
    trackingNumber: String,
    carrier: String
  },
  payment: {
    method: {
      type: String,
      enum: ['credit_card', 'debit_card', 'paypal', 'stripe', 'bank_transfer', 'cash_on_delivery'],
      required: true
    },
    transactionId: String,
    paymentIntentId: String, // For Stripe
    paymentMethodId: String, // For Stripe
    last4: String, // Last 4 digits of card
    brand: String, // Card brand (visa, mastercard, etc.)
    paidAt: Date,
    refundedAt: Date,
    refundAmount: {
      type: Number,
      default: 0,
      min: [0, 'Refund amount cannot be negative']
    }
  },
  coupon: {
    code: String,
    type: {
      type: String,
      enum: ['percentage', 'fixed']
    },
    value: Number,
    discountAmount: {
      type: Number,
      default: 0
    }
  },
  notes: {
    customer: {
      type: String,
      maxlength: [500, 'Customer notes cannot exceed 500 characters']
    },
    admin: {
      type: String,
      maxlength: [1000, 'Admin notes cannot exceed 1000 characters']
    }
  },
  timeline: [{
    status: {
      type: String,
      required: true
    },
    note: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  metadata: {
    source: {
      type: String,
      enum: ['web', 'mobile', 'admin', 'api'],
      default: 'web'
    },
    userAgent: String,
    ipAddress: String,
    referrer: String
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
orderSchema.index({ orderNumber: 1 }, { unique: true });
orderSchema.index({ customer: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ fulfillmentStatus: 1 });
orderSchema.index({ 'payment.transactionId': 1 });
orderSchema.index({ 'payment.paymentIntentId': 1 });
orderSchema.index({ 'shipping.trackingNumber': 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'totals.total': -1 });

// Virtual for full customer name
orderSchema.virtual('customerName').get(function() {
  return `${this.billing.firstName} ${this.billing.lastName}`;
});

// Virtual for item count
orderSchema.virtual('itemCount').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for is paid
orderSchema.virtual('isPaid').get(function() {
  return this.paymentStatus === 'paid';
});

// Virtual for is fulfilled
orderSchema.virtual('isFulfilled').get(function() {
  return this.fulfillmentStatus === 'fulfilled';
});

// Virtual for can be cancelled
orderSchema.virtual('canBeCancelled').get(function() {
  return ['pending', 'processing'].includes(this.status);
});

// Virtual for can be refunded
orderSchema.virtual('canBeRefunded').get(function() {
  return this.paymentStatus === 'paid' && ['delivered', 'shipped'].includes(this.status);
});

// Pre-save middleware to generate order number
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Find the last order of the day
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    
    const lastOrder = await this.constructor.findOne({
      createdAt: { $gte: startOfDay, $lt: endOfDay }
    }).sort({ createdAt: -1 });
    
    let sequence = 1;
    if (lastOrder && lastOrder.orderNumber) {
      const lastSequence = parseInt(lastOrder.orderNumber.slice(-4));
      sequence = lastSequence + 1;
    }
    
    this.orderNumber = `ORD${year}${month}${day}${sequence.toString().padStart(4, '0')}`;
  }
  next();
});

// Pre-save middleware to calculate totals
orderSchema.pre('save', function(next) {
  if (this.isModified('items') || this.isModified('totals.tax') || this.isModified('totals.shipping') || this.isModified('totals.discount')) {
    // Calculate subtotal from items
    this.totals.subtotal = this.items.reduce((sum, item) => sum + item.total, 0);
    
    // Calculate final total
    this.totals.total = this.totals.subtotal + this.totals.tax + this.totals.shipping - this.totals.discount;
    
    // Ensure total is not negative
    this.totals.total = Math.max(0, this.totals.total);
  }
  next();
});

// Pre-save middleware to add timeline entry on status change
orderSchema.pre('save', function(next) {
  if (this.isModified('status') && !this.isNew) {
    this.timeline.push({
      status: this.status,
      note: `Order status changed to ${this.status}`
    });
  }
  next();
});

// Pre-save middleware to set payment date
orderSchema.pre('save', function(next) {
  if (this.isModified('paymentStatus') && this.paymentStatus === 'paid' && !this.payment.paidAt) {
    this.payment.paidAt = new Date();
  }
  next();
});

// Static method to find by order number
orderSchema.statics.findByOrderNumber = function(orderNumber) {
  return this.findOne({ orderNumber: orderNumber.toUpperCase() });
};

// Static method to find by customer
orderSchema.statics.findByCustomer = function(customerId) {
  return this.find({ customer: customerId }).sort({ createdAt: -1 });
};

// Static method to find pending orders
orderSchema.statics.findPending = function() {
  return this.find({ status: 'pending' }).sort({ createdAt: -1 });
};

// Static method to find orders by date range
orderSchema.statics.findByDateRange = function(startDate, endDate) {
  return this.find({
    createdAt: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ createdAt: -1 });
};

// Static method to get sales statistics
orderSchema.statics.getSalesStats = async function(startDate, endDate) {
  const pipeline = [
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        paymentStatus: 'paid'
      }
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$totals.total' },
        averageOrderValue: { $avg: '$totals.total' },
        totalItems: { $sum: { $sum: '$items.quantity' } }
      }
    }
  ];
  
  const result = await this.aggregate(pipeline);
  return result[0] || {
    totalOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    totalItems: 0
  };
};

// Instance method to add timeline entry
orderSchema.methods.addTimelineEntry = function(status, note, userId = null) {
  this.timeline.push({
    status,
    note,
    createdBy: userId
  });
  return this.save();
};

// Instance method to update status
orderSchema.methods.updateStatus = function(newStatus, note = null, userId = null) {
  this.status = newStatus;
  if (note) {
    this.timeline.push({
      status: newStatus,
      note,
      createdBy: userId
    });
  }
  return this.save();
};

// Instance method to process payment
orderSchema.methods.processPayment = function(paymentData) {
  this.paymentStatus = 'paid';
  this.payment.transactionId = paymentData.transactionId;
  this.payment.paymentIntentId = paymentData.paymentIntentId;
  this.payment.paymentMethodId = paymentData.paymentMethodId;
  this.payment.last4 = paymentData.last4;
  this.payment.brand = paymentData.brand;
  this.payment.paidAt = new Date();
  
  if (this.status === 'pending') {
    this.status = 'processing';
  }
  
  return this.save();
};

// Instance method to process refund
orderSchema.methods.processRefund = function(refundAmount, reason = null) {
  const maxRefund = this.totals.total - this.payment.refundAmount;
  const actualRefundAmount = Math.min(refundAmount, maxRefund);
  
  this.payment.refundAmount += actualRefundAmount;
  
  if (this.payment.refundAmount >= this.totals.total) {
    this.paymentStatus = 'refunded';
    this.status = 'refunded';
  } else {
    this.paymentStatus = 'partially_refunded';
  }
  
  this.timeline.push({
    status: this.status,
    note: `Refund processed: $${actualRefundAmount}${reason ? ` - ${reason}` : ''}`
  });
  
  return this.save();
};

// Instance method to cancel order
orderSchema.methods.cancel = function(reason = null) {
  if (!this.canBeCancelled) {
    throw new Error('Order cannot be cancelled in current status');
  }
  
  this.status = 'cancelled';
  this.timeline.push({
    status: 'cancelled',
    note: `Order cancelled${reason ? ` - ${reason}` : ''}`
  });
  
  return this.save();
};

// Instance method to fulfill order
orderSchema.methods.fulfill = function(trackingNumber = null, carrier = null) {
  this.fulfillmentStatus = 'fulfilled';
  this.status = 'shipped';
  
  if (trackingNumber) {
    this.shipping.trackingNumber = trackingNumber;
  }
  if (carrier) {
    this.shipping.carrier = carrier;
  }
  
  this.timeline.push({
    status: 'shipped',
    note: `Order shipped${trackingNumber ? ` - Tracking: ${trackingNumber}` : ''}`
  });
  
  return this.save();
};

const Order = mongoose.model('Order', orderSchema);

export default Order;
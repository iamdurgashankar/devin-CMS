import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Products async thunks
export const fetchProducts = createAsyncThunk(
  'ecommerce/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/products?${queryString}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch products'
      );
    }
  }
);

export const fetchProduct = createAsyncThunk(
  'ecommerce/fetchProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/products/${id}`);
      return response.data.data.product;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product'
      );
    }
  }
);

export const createProduct = createAsyncThunk(
  'ecommerce/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/products', productData);
      return response.data.data.product;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create product'
      );
    }
  }
);

export const updateProduct = createAsyncThunk(
  'ecommerce/updateProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/products/${id}`, productData);
      return response.data.data.product;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update product'
      );
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'ecommerce/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/products/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete product'
      );
    }
  }
);

export const updateInventory = createAsyncThunk(
  'ecommerce/updateInventory',
  async ({ id, quantity }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`/products/${id}/inventory`, { quantity });
      return response.data.data.product;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update inventory'
      );
    }
  }
);

// Orders async thunks
export const fetchOrders = createAsyncThunk(
  'ecommerce/fetchOrders',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/orders?${queryString}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch orders'
      );
    }
  }
);

export const fetchOrder = createAsyncThunk(
  'ecommerce/fetchOrder',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/orders/${id}`);
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch order'
      );
    }
  }
);

export const createOrder = createAsyncThunk(
  'ecommerce/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/orders', orderData);
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create order'
      );
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'ecommerce/updateOrderStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`/orders/${id}/status`, { status });
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update order status'
      );
    }
  }
);

export const cancelOrder = createAsyncThunk(
  'ecommerce/cancelOrder',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`/orders/${id}/cancel`);
      return response.data.data.order;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to cancel order'
      );
    }
  }
);

// Cart management (local state)
export const addToCart = createAsyncThunk(
  'ecommerce/addToCart',
  async ({ productId, quantity = 1 }, { getState, rejectWithValue }) => {
    try {
      // Fetch product details to validate
      const response = await axios.get(`/products/${productId}`);
      const product = response.data.data.product;
      
      if (product.inventory < quantity) {
        return rejectWithValue('Insufficient inventory');
      }
      
      return { product, quantity };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to add to cart'
      );
    }
  }
);

// Analytics
export const fetchProductAnalytics = createAsyncThunk(
  'ecommerce/fetchProductAnalytics',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/products/analytics?${queryString}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product analytics'
      );
    }
  }
);

export const fetchProductStats = createAsyncThunk(
  'ecommerce/fetchProductStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/products/stats');
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch product stats'
      );
    }
  }
);

export const fetchOrderStats = createAsyncThunk(
  'ecommerce/fetchOrderStats',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/orders/stats?${queryString}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch order stats'
      );
    }
  }
);

// Initial state
const initialState = {
  // Products
  products: {
    items: [],
    currentProduct: null,
    featured: [],
    pagination: {
      page: 1,
      limit: 12,
      total: 0,
      totalPages: 0,
    },
    isLoading: false,
    error: null,
  },
  
  // Orders
  orders: {
    items: [],
    currentOrder: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
    isLoading: false,
    error: null,
  },
  
  // Shopping Cart (local state)
  cart: {
    items: JSON.parse(localStorage.getItem('cart') || '[]'),
    total: 0,
    itemCount: 0,
    isLoading: false,
    error: null,
  },
  
  // Analytics
  analytics: {
    products: null,
    orders: null,
    isLoading: false,
    error: null,
  },
  
  // General
  message: null,
};

// Calculate cart totals
const calculateCartTotals = (items) => {
  const total = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { total, itemCount };
};

// Update localStorage
const updateCartStorage = (items) => {
  localStorage.setItem('cart', JSON.stringify(items));
};

// Ecommerce slice
const ecommerceSlice = createSlice({
  name: 'ecommerce',
  initialState: {
    ...initialState,
    cart: {
      ...initialState.cart,
      ...calculateCartTotals(initialState.cart.items),
    },
  },
  reducers: {
    clearError: (state) => {
      state.products.error = null;
      state.orders.error = null;
      state.cart.error = null;
      state.analytics.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
    },
    setCurrentProduct: (state, action) => {
      state.products.currentProduct = action.payload;
    },
    setCurrentOrder: (state, action) => {
      state.orders.currentOrder = action.payload;
    },
    
    // Cart management
    updateCartQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.cart.items.find(item => item.product._id === productId);
      if (item) {
        if (quantity <= 0) {
          state.cart.items = state.cart.items.filter(item => item.product._id !== productId);
        } else {
          item.quantity = quantity;
        }
        const totals = calculateCartTotals(state.cart.items);
        state.cart.total = totals.total;
        state.cart.itemCount = totals.itemCount;
        updateCartStorage(state.cart.items);
      }
    },
    
    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.cart.items = state.cart.items.filter(item => item.product._id !== productId);
      const totals = calculateCartTotals(state.cart.items);
      state.cart.total = totals.total;
      state.cart.itemCount = totals.itemCount;
      updateCartStorage(state.cart.items);
    },
    
    clearCart: (state) => {
      state.cart.items = [];
      state.cart.total = 0;
      state.cart.itemCount = 0;
      updateCartStorage([]);
    },
    
    // Reset states
    resetProducts: (state) => {
      state.products.items = [];
      state.products.currentProduct = null;
      state.products.pagination = initialState.products.pagination;
    },
    resetOrders: (state) => {
      state.orders.items = [];
      state.orders.currentOrder = null;
      state.orders.pagination = initialState.orders.pagination;
    },
  },
  extraReducers: (builder) => {
    builder
      // Products
      .addCase(fetchProducts.pending, (state) => {
        state.products.isLoading = true;
        state.products.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.products.isLoading = false;
        state.products.items = action.payload.products;
        state.products.pagination = action.payload.pagination;
        if (action.payload.featured) {
          state.products.featured = action.payload.featured;
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.products.isLoading = false;
        state.products.error = action.payload;
      })
      
      .addCase(fetchProduct.pending, (state) => {
        state.products.isLoading = true;
        state.products.error = null;
      })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.products.isLoading = false;
        state.products.currentProduct = action.payload;
      })
      .addCase(fetchProduct.rejected, (state, action) => {
        state.products.isLoading = false;
        state.products.error = action.payload;
      })
      
      .addCase(createProduct.pending, (state) => {
        state.products.isLoading = true;
        state.products.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.isLoading = false;
        state.products.items.unshift(action.payload);
        state.message = 'Product created successfully';
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.products.isLoading = false;
        state.products.error = action.payload;
      })
      
      .addCase(updateProduct.pending, (state) => {
        state.products.isLoading = true;
        state.products.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.products.isLoading = false;
        const index = state.products.items.findIndex(product => product._id === action.payload._id);
        if (index !== -1) {
          state.products.items[index] = action.payload;
        }
        if (state.products.currentProduct?._id === action.payload._id) {
          state.products.currentProduct = action.payload;
        }
        state.message = 'Product updated successfully';
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.products.isLoading = false;
        state.products.error = action.payload;
      })
      
      .addCase(deleteProduct.pending, (state) => {
        state.products.isLoading = true;
        state.products.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products.isLoading = false;
        state.products.items = state.products.items.filter(product => product._id !== action.payload);
        if (state.products.currentProduct?._id === action.payload) {
          state.products.currentProduct = null;
        }
        state.message = 'Product deleted successfully';
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.products.isLoading = false;
        state.products.error = action.payload;
      })
      
      .addCase(updateInventory.pending, (state) => {
        state.products.isLoading = true;
        state.products.error = null;
      })
      .addCase(updateInventory.fulfilled, (state, action) => {
        state.products.isLoading = false;
        const index = state.products.items.findIndex(product => product._id === action.payload._id);
        if (index !== -1) {
          state.products.items[index] = action.payload;
        }
        if (state.products.currentProduct?._id === action.payload._id) {
          state.products.currentProduct = action.payload;
        }
        state.message = 'Inventory updated successfully';
      })
      .addCase(updateInventory.rejected, (state, action) => {
        state.products.isLoading = false;
        state.products.error = action.payload;
      })
      
      // Orders
      .addCase(fetchOrders.pending, (state) => {
        state.orders.isLoading = true;
        state.orders.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.orders.isLoading = false;
        state.orders.items = action.payload.orders;
        state.orders.pagination = action.payload.pagination;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.orders.isLoading = false;
        state.orders.error = action.payload;
      })
      
      .addCase(fetchOrder.pending, (state) => {
        state.orders.isLoading = true;
        state.orders.error = null;
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.orders.isLoading = false;
        state.orders.currentOrder = action.payload;
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.orders.isLoading = false;
        state.orders.error = action.payload;
      })
      
      .addCase(createOrder.pending, (state) => {
        state.orders.isLoading = true;
        state.orders.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orders.isLoading = false;
        state.orders.items.unshift(action.payload);
        // Clear cart after successful order
        state.cart.items = [];
        state.cart.total = 0;
        state.cart.itemCount = 0;
        updateCartStorage([]);
        state.message = 'Order created successfully';
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.orders.isLoading = false;
        state.orders.error = action.payload;
      })
      
      .addCase(updateOrderStatus.pending, (state) => {
        state.orders.isLoading = true;
        state.orders.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.orders.isLoading = false;
        const index = state.orders.items.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders.items[index] = action.payload;
        }
        if (state.orders.currentOrder?._id === action.payload._id) {
          state.orders.currentOrder = action.payload;
        }
        state.message = 'Order status updated successfully';
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.orders.isLoading = false;
        state.orders.error = action.payload;
      })
      
      .addCase(cancelOrder.pending, (state) => {
        state.orders.isLoading = true;
        state.orders.error = null;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.orders.isLoading = false;
        const index = state.orders.items.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders.items[index] = action.payload;
        }
        if (state.orders.currentOrder?._id === action.payload._id) {
          state.orders.currentOrder = action.payload;
        }
        state.message = 'Order cancelled successfully';
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.orders.isLoading = false;
        state.orders.error = action.payload;
      })
      
      // Cart
      .addCase(addToCart.pending, (state) => {
        state.cart.isLoading = true;
        state.cart.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.cart.isLoading = false;
        const { product, quantity } = action.payload;
        const existingItem = state.cart.items.find(item => item.product._id === product._id);
        
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          state.cart.items.push({ product, quantity });
        }
        
        const totals = calculateCartTotals(state.cart.items);
        state.cart.total = totals.total;
        state.cart.itemCount = totals.itemCount;
        updateCartStorage(state.cart.items);
        state.message = 'Product added to cart';
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.cart.isLoading = false;
        state.cart.error = action.payload;
      })
      
      // Analytics
      .addCase(fetchProductAnalytics.pending, (state) => {
        state.analytics.isLoading = true;
        state.analytics.error = null;
      })
      .addCase(fetchProductAnalytics.fulfilled, (state, action) => {
        state.analytics.isLoading = false;
        state.analytics.products = action.payload;
      })
      .addCase(fetchProductAnalytics.rejected, (state, action) => {
        state.analytics.isLoading = false;
        state.analytics.error = action.payload;
      })
      
      .addCase(fetchProductStats.pending, (state) => {
        state.analytics.isLoading = true;
        state.analytics.error = null;
      })
      .addCase(fetchProductStats.fulfilled, (state, action) => {
        state.analytics.isLoading = false;
        state.analytics.productStats = action.payload;
      })
      .addCase(fetchProductStats.rejected, (state, action) => {
        state.analytics.isLoading = false;
        state.analytics.error = action.payload;
      })
      
      .addCase(fetchOrderStats.pending, (state) => {
        state.analytics.isLoading = true;
        state.analytics.error = null;
      })
      .addCase(fetchOrderStats.fulfilled, (state, action) => {
        state.analytics.isLoading = false;
        state.analytics.orders = action.payload;
      })
      .addCase(fetchOrderStats.rejected, (state, action) => {
        state.analytics.isLoading = false;
        state.analytics.error = action.payload;
      });
  },
});

export const {
  clearError,
  clearMessage,
  setCurrentProduct,
  setCurrentOrder,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  resetProducts,
  resetOrders,
} = ecommerceSlice.actions;

export default ecommerceSlice.reducer;

// Selectors
export const selectProducts = (state) => state.ecommerce.products;
export const selectOrders = (state) => state.ecommerce.orders;
export const selectCart = (state) => state.ecommerce.cart;
export const selectAnalytics = (state) => state.ecommerce.analytics;
export const selectEcommerceMessage = (state) => state.ecommerce.message;
export const selectEcommerceLoading = (state) => state.ecommerce.products.isLoading || state.ecommerce.orders.isLoading || state.ecommerce.cart.isLoading || state.ecommerce.analytics.isLoading;
export const selectProductStats = (state) => state.ecommerce.analytics.productStats;
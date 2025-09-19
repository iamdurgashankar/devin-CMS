import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Posts async thunks
export const fetchPosts = createAsyncThunk(
  'content/fetchPosts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/posts?${queryString}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch posts'
      );
    }
  }
);

export const fetchPost = createAsyncThunk(
  'content/fetchPost',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts/${id}`);
      return response.data.data.post;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch post'
      );
    }
  }
);

export const createPost = createAsyncThunk(
  'content/createPost',
  async (postData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/posts', postData);
      return response.data.data.post;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create post'
      );
    }
  }
);

export const updatePost = createAsyncThunk(
  'content/updatePost',
  async ({ id, postData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/posts/${id}`, postData);
      return response.data.data.post;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update post'
      );
    }
  }
);

export const deletePost = createAsyncThunk(
  'content/deletePost',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/posts/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete post'
      );
    }
  }
);

// Pages async thunks
export const fetchPages = createAsyncThunk(
  'content/fetchPages',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/pages?${queryString}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch pages'
      );
    }
  }
);

export const fetchPage = createAsyncThunk(
  'content/fetchPage',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/pages/${id}`);
      return response.data.data.page;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch page'
      );
    }
  }
);

export const createPage = createAsyncThunk(
  'content/createPage',
  async (pageData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/pages', pageData);
      return response.data.data.page;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create page'
      );
    }
  }
);

export const updatePage = createAsyncThunk(
  'content/updatePage',
  async ({ id, pageData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/pages/${id}`, pageData);
      return response.data.data.page;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update page'
      );
    }
  }
);

export const deletePage = createAsyncThunk(
  'content/deletePage',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/pages/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete page'
      );
    }
  }
);

// Dashboard async thunks
export const fetchDashboardStats = createAsyncThunk(
  'content/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/dashboard/stats');
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch dashboard stats'
      );
    }
  }
);

export const fetchRecentPosts = createAsyncThunk(
  'content/fetchRecentPosts',
  async (limit = 5, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/posts?limit=${limit}&sort=-createdAt`);
      return response.data.data.posts;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch recent posts'
      );
    }
  }
);

export const fetchRecentOrders = createAsyncThunk(
  'content/fetchRecentOrders',
  async (limit = 5, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/orders?limit=${limit}&sort=-createdAt`);
      return response.data.data.orders;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch recent orders'
      );
    }
  }
);

// Categories async thunks
export const fetchCategories = createAsyncThunk(
  'content/fetchCategories',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await axios.get(`/categories?${queryString}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch categories'
      );
    }
  }
);

export const fetchCategory = createAsyncThunk(
  'content/fetchCategory',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/categories/${id}`);
      return response.data.data.category;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch category'
      );
    }
  }
);

export const createCategory = createAsyncThunk(
  'content/createCategory',
  async (categoryData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/categories', categoryData);
      return response.data.data.category;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create category'
      );
    }
  }
);

export const updateCategory = createAsyncThunk(
  'content/updateCategory',
  async ({ id, categoryData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/categories/${id}`, categoryData);
      return response.data.data.category;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update category'
      );
    }
  }
);

export const deleteCategory = createAsyncThunk(
  'content/deleteCategory',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/categories/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete category'
      );
    }
  }
);

// Initial state
const initialState = {
  // Posts
  posts: {
    items: [],
    currentPost: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
    isLoading: false,
    error: null,
  },
  
  // Pages
  pages: {
    items: [],
    currentPage: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
    isLoading: false,
    error: null,
  },
  
  // Categories
  categories: {
    items: [],
    currentCategory: null,
    hierarchy: [],
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
    isLoading: false,
    error: null,
  },
  
  // Dashboard
  dashboard: {
    stats: {
      totalPosts: 0,
      totalPages: 0,
      totalCategories: 0,
      totalOrders: 0,
      totalRevenue: 0,
      totalUsers: 0,
    },
    recentPosts: [],
    recentOrders: [],
    isLoading: false,
    error: null,
  },
  
  // General
  message: null,
};

// Content slice
const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    clearError: (state) => {
      state.posts.error = null;
      state.pages.error = null;
      state.categories.error = null;
    },
    clearMessage: (state) => {
      state.message = null;
    },
    setCurrentPost: (state, action) => {
      state.posts.currentPost = action.payload;
    },
    setCurrentPage: (state, action) => {
      state.pages.currentPage = action.payload;
    },
    setCurrentCategory: (state, action) => {
      state.categories.currentCategory = action.payload;
    },
    resetPosts: (state) => {
      state.posts.items = [];
      state.posts.currentPost = null;
      state.posts.pagination = initialState.posts.pagination;
    },
    resetPages: (state) => {
      state.pages.items = [];
      state.pages.currentPage = null;
      state.pages.pagination = initialState.pages.pagination;
    },
    resetCategories: (state) => {
      state.categories.items = [];
      state.categories.currentCategory = null;
      state.categories.pagination = initialState.categories.pagination;
    },
  },
  extraReducers: (builder) => {
    builder
      // Posts
      .addCase(fetchPosts.pending, (state) => {
        state.posts.isLoading = true;
        state.posts.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.posts.isLoading = false;
        state.posts.items = action.payload.posts;
        state.posts.pagination = action.payload.pagination;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.posts.isLoading = false;
        state.posts.error = action.payload;
      })
      
      .addCase(fetchPost.pending, (state) => {
        state.posts.isLoading = true;
        state.posts.error = null;
      })
      .addCase(fetchPost.fulfilled, (state, action) => {
        state.posts.isLoading = false;
        state.posts.currentPost = action.payload;
      })
      .addCase(fetchPost.rejected, (state, action) => {
        state.posts.isLoading = false;
        state.posts.error = action.payload;
      })
      
      .addCase(createPost.pending, (state) => {
        state.posts.isLoading = true;
        state.posts.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.posts.isLoading = false;
        state.posts.items.unshift(action.payload);
        state.message = 'Post created successfully';
      })
      .addCase(createPost.rejected, (state, action) => {
        state.posts.isLoading = false;
        state.posts.error = action.payload;
      })
      
      .addCase(updatePost.pending, (state) => {
        state.posts.isLoading = true;
        state.posts.error = null;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.posts.isLoading = false;
        const index = state.posts.items.findIndex(post => post._id === action.payload._id);
        if (index !== -1) {
          state.posts.items[index] = action.payload;
        }
        if (state.posts.currentPost?._id === action.payload._id) {
          state.posts.currentPost = action.payload;
        }
        state.message = 'Post updated successfully';
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.posts.isLoading = false;
        state.posts.error = action.payload;
      })
      
      .addCase(deletePost.pending, (state) => {
        state.posts.isLoading = true;
        state.posts.error = null;
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts.isLoading = false;
        state.posts.items = state.posts.items.filter(post => post._id !== action.payload);
        if (state.posts.currentPost?._id === action.payload) {
          state.posts.currentPost = null;
        }
        state.message = 'Post deleted successfully';
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.posts.isLoading = false;
        state.posts.error = action.payload;
      })
      
      // Pages
      .addCase(fetchPages.pending, (state) => {
        state.pages.isLoading = true;
        state.pages.error = null;
      })
      .addCase(fetchPages.fulfilled, (state, action) => {
        state.pages.isLoading = false;
        state.pages.items = action.payload.pages;
        state.pages.pagination = action.payload.pagination;
      })
      .addCase(fetchPages.rejected, (state, action) => {
        state.pages.isLoading = false;
        state.pages.error = action.payload;
      })
      
      .addCase(fetchPage.pending, (state) => {
        state.pages.isLoading = true;
        state.pages.error = null;
      })
      .addCase(fetchPage.fulfilled, (state, action) => {
        state.pages.isLoading = false;
        state.pages.currentPage = action.payload;
      })
      .addCase(fetchPage.rejected, (state, action) => {
        state.pages.isLoading = false;
        state.pages.error = action.payload;
      })
      
      .addCase(createPage.pending, (state) => {
        state.pages.isLoading = true;
        state.pages.error = null;
      })
      .addCase(createPage.fulfilled, (state, action) => {
        state.pages.isLoading = false;
        state.pages.items.unshift(action.payload);
        state.message = 'Page created successfully';
      })
      .addCase(createPage.rejected, (state, action) => {
        state.pages.isLoading = false;
        state.pages.error = action.payload;
      })
      
      .addCase(updatePage.pending, (state) => {
        state.pages.isLoading = true;
        state.pages.error = null;
      })
      .addCase(updatePage.fulfilled, (state, action) => {
        state.pages.isLoading = false;
        const index = state.pages.items.findIndex(page => page._id === action.payload._id);
        if (index !== -1) {
          state.pages.items[index] = action.payload;
        }
        if (state.pages.currentPage?._id === action.payload._id) {
          state.pages.currentPage = action.payload;
        }
        state.message = 'Page updated successfully';
      })
      .addCase(updatePage.rejected, (state, action) => {
        state.pages.isLoading = false;
        state.pages.error = action.payload;
      })
      
      .addCase(deletePage.pending, (state) => {
        state.pages.isLoading = true;
        state.pages.error = null;
      })
      .addCase(deletePage.fulfilled, (state, action) => {
        state.pages.isLoading = false;
        state.pages.items = state.pages.items.filter(page => page._id !== action.payload);
        if (state.pages.currentPage?._id === action.payload) {
          state.pages.currentPage = null;
        }
        state.message = 'Page deleted successfully';
      })
      .addCase(deletePage.rejected, (state, action) => {
        state.pages.isLoading = false;
        state.pages.error = action.payload;
      })
      
      // Categories
      .addCase(fetchCategories.pending, (state) => {
        state.categories.isLoading = true;
        state.categories.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories.isLoading = false;
        state.categories.items = action.payload.categories;
        state.categories.pagination = action.payload.pagination;
        if (action.payload.hierarchy) {
          state.categories.hierarchy = action.payload.hierarchy;
        }
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categories.isLoading = false;
        state.categories.error = action.payload;
      })
      
      .addCase(fetchCategory.pending, (state) => {
        state.categories.isLoading = true;
        state.categories.error = null;
      })
      .addCase(fetchCategory.fulfilled, (state, action) => {
        state.categories.isLoading = false;
        state.categories.currentCategory = action.payload;
      })
      .addCase(fetchCategory.rejected, (state, action) => {
        state.categories.isLoading = false;
        state.categories.error = action.payload;
      })
      
      .addCase(createCategory.pending, (state) => {
        state.categories.isLoading = true;
        state.categories.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.categories.isLoading = false;
        state.categories.items.unshift(action.payload);
        state.message = 'Category created successfully';
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.categories.isLoading = false;
        state.categories.error = action.payload;
      })
      
      .addCase(updateCategory.pending, (state) => {
        state.categories.isLoading = true;
        state.categories.error = null;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.categories.isLoading = false;
        const index = state.categories.items.findIndex(cat => cat._id === action.payload._id);
        if (index !== -1) {
          state.categories.items[index] = action.payload;
        }
        if (state.categories.currentCategory?._id === action.payload._id) {
          state.categories.currentCategory = action.payload;
        }
        state.message = 'Category updated successfully';
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.categories.isLoading = false;
        state.categories.error = action.payload;
      })
      
      .addCase(deleteCategory.pending, (state) => {
        state.categories.isLoading = true;
        state.categories.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.categories.isLoading = false;
        state.categories.items = state.categories.items.filter(cat => cat._id !== action.payload);
        if (state.categories.currentCategory?._id === action.payload) {
          state.categories.currentCategory = null;
        }
        state.message = 'Category deleted successfully';
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.categories.isLoading = false;
        state.categories.error = action.payload;
      })
      
      // Dashboard
      .addCase(fetchDashboardStats.pending, (state) => {
        state.dashboard.isLoading = true;
        state.dashboard.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.dashboard.isLoading = false;
        state.dashboard.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.dashboard.isLoading = false;
        state.dashboard.error = action.payload;
      })
      
      .addCase(fetchRecentPosts.pending, (state) => {
        state.dashboard.isLoading = true;
        state.dashboard.error = null;
      })
      .addCase(fetchRecentPosts.fulfilled, (state, action) => {
        state.dashboard.isLoading = false;
        state.dashboard.recentPosts = action.payload;
      })
      .addCase(fetchRecentPosts.rejected, (state, action) => {
        state.dashboard.isLoading = false;
        state.dashboard.error = action.payload;
      })
      
      .addCase(fetchRecentOrders.pending, (state) => {
        state.dashboard.isLoading = true;
        state.dashboard.error = null;
      })
      .addCase(fetchRecentOrders.fulfilled, (state, action) => {
        state.dashboard.isLoading = false;
        state.dashboard.recentOrders = action.payload;
      })
      .addCase(fetchRecentOrders.rejected, (state, action) => {
        state.dashboard.isLoading = false;
        state.dashboard.error = action.payload;
      });
  },
});

export const {
  clearError,
  clearMessage,
  setCurrentPost,
  setCurrentPage,
  setCurrentCategory,
  resetPosts,
  resetPages,
  resetCategories,
} = contentSlice.actions;

export default contentSlice.reducer;

// Selectors
export const selectPosts = (state) => state.content.posts;
export const selectPages = (state) => state.content.pages;
export const selectCategories = (state) => state.content.categories;
export const selectContentMessage = (state) => state.content.message;

// Dashboard selectors
export const selectDashboard = (state) => state.content.dashboard;
export const selectDashboardStats = (state) => state.content.dashboard.stats;
export const selectRecentPosts = (state) => state.content.dashboard.recentPosts;
export const selectRecentOrders = (state) => state.content.dashboard.recentOrders;
export const selectContentLoading = (state) => state.content.dashboard.isLoading || state.content.posts.isLoading || state.content.pages.isLoading || state.content.categories.isLoading;
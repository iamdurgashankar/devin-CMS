import { createSlice } from '@reduxjs/toolkit';

// Initial state
const initialState = {
  // Theme
  theme: {
    mode: localStorage.getItem('themeMode') || 'light',
    primaryColor: localStorage.getItem('primaryColor') || '#1976d2',
  },
  
  // Navigation
  navigation: {
    sidebarOpen: false,
    mobileMenuOpen: false,
    breadcrumbs: [],
    activeSection: 'dashboard',
  },
  
  // Modals
  modals: {
    confirmDialog: {
      open: false,
      title: '',
      message: '',
      onConfirm: null,
      onCancel: null,
    },
    createPostModal: false,
    createProductModal: false,
    createPageModal: false,
    createCategoryModal: false,
    userProfileModal: false,
    settingsModal: false,
  },
  
  // Notifications
  notifications: [],
  notificationSettings: {
    email: true,
    push: true,
    newUsers: true,
    contentUpdates: true,
    security: true,
  },
  
  // Loading states
  loading: {
    global: false,
    page: false,
    component: {},
  },
  
  // Filters and search
  filters: {
    posts: {
      search: '',
      category: '',
      status: '',
      author: '',
      dateRange: null,
    },
    products: {
      search: '',
      category: '',
      priceRange: [0, 1000],
      inStock: null,
      featured: null,
    },
    pages: {
      search: '',
      status: '',
      template: '',
    },
    orders: {
      search: '',
      status: '',
      dateRange: null,
      customer: '',
    },
  },
  
  // View preferences
  views: {
    posts: {
      layout: localStorage.getItem('postsLayout') || 'list', // 'list' | 'grid' | 'card'
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
    products: {
      layout: localStorage.getItem('productsLayout') || 'grid',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
    pages: {
      layout: localStorage.getItem('pagesLayout') || 'list',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
    orders: {
      layout: localStorage.getItem('ordersLayout') || 'list',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
  },
  
  // Page builder
  pageBuilder: {
    isEditing: false,
    selectedComponent: null,
    showComponentPanel: true,
    showStylePanel: true,
    previewMode: false,
    canvasZoom: 100,
  },
  
  // Dashboard
  dashboard: {
    widgets: {
      stats: true,
      recentPosts: true,
      recentOrders: true,
      analytics: true,
    },
    layout: 'default', // 'default' | 'compact' | 'detailed'
  },
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme actions
    setThemeMode: (state, action) => {
      state.theme.mode = action.payload;
      localStorage.setItem('themeMode', action.payload);
    },
    setPrimaryColor: (state, action) => {
      state.theme.primaryColor = action.payload;
      localStorage.setItem('primaryColor', action.payload);
    },
    toggleThemeMode: (state) => {
      const newMode = state.theme.mode === 'light' ? 'dark' : 'light';
      state.theme.mode = newMode;
      localStorage.setItem('themeMode', newMode);
    },
    
    // Navigation actions
    toggleSidebar: (state) => {
      state.navigation.sidebarOpen = !state.navigation.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.navigation.sidebarOpen = action.payload;
    },
    toggleMobileMenu: (state) => {
      state.navigation.mobileMenuOpen = !state.navigation.mobileMenuOpen;
    },
    setMobileMenuOpen: (state, action) => {
      state.navigation.mobileMenuOpen = action.payload;
    },
    setBreadcrumbs: (state, action) => {
      state.navigation.breadcrumbs = action.payload;
    },
    setActiveSection: (state, action) => {
      state.navigation.activeSection = action.payload;
    },
    
    // Modal actions
    openConfirmDialog: (state, action) => {
      const { title, message, onConfirm, onCancel } = action.payload;
      state.modals.confirmDialog = {
        open: true,
        title,
        message,
        onConfirm,
        onCancel,
      };
    },
    closeConfirmDialog: (state) => {
      state.modals.confirmDialog = {
        open: false,
        title: '',
        message: '',
        onConfirm: null,
        onCancel: null,
      };
    },
    openModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals.hasOwnProperty(modalName)) {
        state.modals[modalName] = true;
      }
    },
    closeModal: (state, action) => {
      const modalName = action.payload;
      if (state.modals.hasOwnProperty(modalName)) {
        state.modals[modalName] = false;
      }
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        if (key !== 'confirmDialog') {
          state.modals[key] = false;
        }
      });
      state.modals.confirmDialog.open = false;
    },
    
    // Notification actions
    addNotification: (state, action) => {
      const notification = {
        id: Date.now() + Math.random(),
        timestamp: new Date().toISOString(),
        ...action.payload,
      };
      state.notifications.unshift(notification);
      
      // Keep only last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50);
      }
    },
    removeNotification: (state, action) => {
      const id = action.payload;
      state.notifications = state.notifications.filter(n => n.id !== id);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    markNotificationAsRead: (state, action) => {
      const id = action.payload;
      const notification = state.notifications.find(n => n.id === id);
      if (notification) {
        notification.read = true;
      }
    },
    setNotificationSettings: (state, action) => {
      state.notificationSettings = action.payload;
    },
    
    // Loading actions
    setGlobalLoading: (state, action) => {
      state.loading.global = action.payload;
    },
    setPageLoading: (state, action) => {
      state.loading.page = action.payload;
    },
    setComponentLoading: (state, action) => {
      const { component, loading } = action.payload;
      state.loading.component[component] = loading;
    },
    clearComponentLoading: (state, action) => {
      const component = action.payload;
      delete state.loading.component[component];
    },
    
    // Filter actions
    setFilter: (state, action) => {
      const { section, key, value } = action.payload;
      if (state.filters[section]) {
        state.filters[section][key] = value;
      }
    },
    resetFilters: (state, action) => {
      const section = action.payload;
      if (state.filters[section]) {
        state.filters[section] = initialState.filters[section];
      }
    },
    clearAllFilters: (state) => {
      state.filters = { ...initialState.filters };
    },
    
    // View actions
    setViewLayout: (state, action) => {
      const { section, layout } = action.payload;
      if (state.views[section]) {
        state.views[section].layout = layout;
        localStorage.setItem(`${section}Layout`, layout);
      }
    },
    setViewSort: (state, action) => {
      const { section, sortBy, sortOrder } = action.payload;
      if (state.views[section]) {
        state.views[section].sortBy = sortBy;
        if (sortOrder) {
          state.views[section].sortOrder = sortOrder;
        }
      }
    },
    toggleSortOrder: (state, action) => {
      const section = action.payload;
      if (state.views[section]) {
        state.views[section].sortOrder = 
          state.views[section].sortOrder === 'asc' ? 'desc' : 'asc';
      }
    },
    
    // Page builder actions
    setPageBuilderEditing: (state, action) => {
      state.pageBuilder.isEditing = action.payload;
    },
    setSelectedComponent: (state, action) => {
      state.pageBuilder.selectedComponent = action.payload;
    },
    toggleComponentPanel: (state) => {
      state.pageBuilder.showComponentPanel = !state.pageBuilder.showComponentPanel;
    },
    toggleStylePanel: (state) => {
      state.pageBuilder.showStylePanel = !state.pageBuilder.showStylePanel;
    },
    setPreviewMode: (state, action) => {
      state.pageBuilder.previewMode = action.payload;
    },
    setCanvasZoom: (state, action) => {
      state.pageBuilder.canvasZoom = Math.max(25, Math.min(200, action.payload));
    },
    resetPageBuilder: (state) => {
      state.pageBuilder = { ...initialState.pageBuilder };
    },
    
    // Dashboard actions
    toggleDashboardWidget: (state, action) => {
      const widget = action.payload;
      if (state.dashboard.widgets.hasOwnProperty(widget)) {
        state.dashboard.widgets[widget] = !state.dashboard.widgets[widget];
      }
    },
    setDashboardLayout: (state, action) => {
      state.dashboard.layout = action.payload;
    },
    resetDashboard: (state) => {
      state.dashboard = { ...initialState.dashboard };
    },
    
    // General reset
    resetUI: (state) => {
      return { ...initialState };
    },
  },
});

export const {
  // Theme
  setThemeMode,
  setPrimaryColor,
  toggleThemeMode,
  
  // Navigation
  toggleSidebar,
  setSidebarOpen,
  toggleMobileMenu,
  setMobileMenuOpen,
  setBreadcrumbs,
  setActiveSection,
  
  // Modals
  openConfirmDialog,
  closeConfirmDialog,
  openModal,
  closeModal,
  closeAllModals,
  
  // Notifications
  addNotification,
  removeNotification,
  clearNotifications,
  markNotificationAsRead,
  setNotificationSettings,
  
  // Loading
  setGlobalLoading,
  setPageLoading,
  setComponentLoading,
  clearComponentLoading,
  
  // Filters
  setFilter,
  resetFilters,
  clearAllFilters,
  
  // Views
  setViewLayout,
  setViewSort,
  toggleSortOrder,
  
  // Page builder
  setPageBuilderEditing,
  setSelectedComponent,
  toggleComponentPanel,
  toggleStylePanel,
  setPreviewMode,
  setCanvasZoom,
  resetPageBuilder,
  
  // Dashboard
  toggleDashboardWidget,
  setDashboardLayout,
  resetDashboard,
  
  // General
  resetUI,
} = uiSlice.actions;

// Export alias for theme setting
export const setTheme = setThemeMode;

export default uiSlice.reducer;

// Selectors
export const selectTheme = (state) => state.ui.theme;
export const selectNavigation = (state) => state.ui.navigation;
export const selectModals = (state) => state.ui.modals;
export const selectNotifications = (state) => state.ui.notifications;
export const selectLoading = (state) => state.ui.loading;
export const selectFilters = (state) => state.ui.filters;
export const selectViews = (state) => state.ui.views;
export const selectPageBuilder = (state) => state.ui.pageBuilder;
export const selectDashboard = (state) => state.ui.dashboard;

// Computed selectors
export const selectUnreadNotifications = (state) => 
  state.ui.notifications.filter(n => !n.read);

export const selectIsAnyModalOpen = (state) => 
  Object.values(state.ui.modals).some(modal => 
    typeof modal === 'boolean' ? modal : modal.open
  );

export const selectIsLoading = (state) => 
  state.ui.loading.global || 
  state.ui.loading.page || 
  Object.values(state.ui.loading.component).some(loading => loading);
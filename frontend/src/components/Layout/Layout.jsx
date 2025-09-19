import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip,
  useTheme,
  useMediaQuery,
  Collapse,
  Chip,
  alpha,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Article,
  Store,
  People,
  Settings,
  Notifications,
  AccountCircle,
  Logout,
  ExpandLess,
  ExpandMore,
  Add,
  Edit,
  Inventory,
  ShoppingCart,
  Analytics,
  Category,
  AdminPanelSettings,
  Security,
  Palette,
  Pages,
  DarkMode,
  LightMode,
} from '@mui/icons-material';
import { logoutUser, selectUser } from '../../store/slices/authSlice';
import { toggleSidebar, setActiveSection, selectNavigation, selectTheme, selectUnreadNotifications } from '../../store/slices/uiSlice';
import Breadcrumbs from '../Navigation/Breadcrumbs';
import SectionIndicator from '../Navigation/SectionIndicator';
import { NavigationHistory, QuickNavigation } from '../Navigation/NavigationTransitions';

const drawerWidth = 280;

const menuSections = [
  {
    title: 'Main',
    items: [
      {
        text: 'Dashboard',
        icon: <Dashboard />,
        path: '/dashboard',
        roles: ['admin', 'editor', 'author'],
      },
    ]
  },
  {
    title: 'Content',
    items: [
      {
        text: 'Content Management',
        icon: <Article />,
        path: '/content',
        roles: ['admin', 'editor', 'author'],
      },
      {
        text: 'Page Builder',
        icon: <Pages />,
        path: '/page-builder',
        roles: ['admin', 'editor'],
      },
      {
        text: 'Categories',
        icon: <Category />,
        path: '/categories',
        roles: ['admin', 'editor'],
      },
    ]
  },
  {
    title: 'E-commerce',
    items: [
      {
        text: 'Products',
        icon: <Store />,
        path: '/ecommerce',
        roles: ['admin', 'editor'],
      },
      {
        text: 'Orders',
        icon: <ShoppingCart />,
        path: '/orders',
        roles: ['admin', 'editor'],
      },
    ]
  },
  {
    title: 'Administration',
    items: [
      {
        text: 'Users',
        icon: <People />,
        path: '/users',
        roles: ['admin'],
      },
      {
        text: 'Settings',
        icon: <Settings />,
        path: '/settings',
        roles: ['admin', 'editor', 'author'],
      },
    ]
  }
];

// Flatten menu items for backward compatibility
const menuItems = menuSections.flatMap(section => section.items);

const Layout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const { sidebarOpen } = useSelector(selectNavigation);
  const { mode } = useSelector(selectTheme);
  const user = useSelector(selectUser);
  const unreadNotifications = useSelector(selectUnreadNotifications);
  
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [notificationMenuAnchor, setNotificationMenuAnchor] = useState(null);
  const [collapsedSections, setCollapsedSections] = useState({});
  const [showAllSections, setShowAllSections] = useState(true);
  
  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (isMobile && sidebarOpen) {
      dispatch(setSidebarOpen(false));
    }
  }, [location.pathname, isMobile, sidebarOpen, dispatch]);
  
  // Filter menu items based on user role
  const filteredMenuItems = menuItems.filter(item => 
    !item.roles || item.roles.includes(user?.role)
  );
  
  const handleDrawerToggle = () => {
    dispatch(toggleSidebar());
  };

  const handleSectionToggle = (sectionTitle) => {
    setCollapsedSections(prev => ({
      ...prev,
      [sectionTitle]: !prev[sectionTitle]
    }));
  };

  const handleToggleAllSections = () => {
    setShowAllSections(!showAllSections);
    if (!showAllSections) {
      // If showing all sections, expand all
      setCollapsedSections({});
    } else {
      // If hiding sections, collapse all except Main
      const newCollapsed = {};
      menuSections.forEach(section => {
        if (section.title !== 'Main') {
          newCollapsed[section.title] = true;
        }
      });
      setCollapsedSections(newCollapsed);
    }
  };
  
  const handleUserMenuOpen = (event) => {
    setUserMenuAnchor(event.currentTarget);
  };
  
  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };
  
  const handleNotificationMenuOpen = (event) => {
    setNotificationMenuAnchor(event.currentTarget);
  };
  
  const handleNotificationMenuClose = () => {
    setNotificationMenuAnchor(null);
  };
  
  const handleLogout = async () => {
    handleUserMenuClose();
    await dispatch(logoutUser());
    navigate('/login');
  };
  
  const handleProfileClick = () => {
    handleUserMenuClose();
    dispatch(openModal('userProfileModal'));
  };
  
  const handleSettingsClick = () => {
    handleUserMenuClose();
    navigate('/settings');
  };
  
  const handleThemeToggle = () => {
    dispatch(toggleThemeMode());
  };
  
  const handleMenuItemClick = (path) => {
    navigate(path);
  };
  
  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
          Devin CMS
        </Typography>
        <Tooltip title={showAllSections ? "Collapse sections" : "Expand sections"}>
          <IconButton 
            size="small" 
            onClick={handleToggleAllSections}
            sx={{ 
              color: 'text.secondary',
              '&:hover': {
                backgroundColor: 'action.hover',
              }
            }}
          >
            {showAllSections ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Tooltip>
      </Toolbar>
      <Divider />
      <List>
        {menuSections.map((section) => {
          const filteredItems = section.items.filter(item => 
            !item.roles || item.roles.includes(user?.role)
          );
          
          if (filteredItems.length === 0) return null;
          
          const isCollapsed = collapsedSections[section.title];
          const shouldShow = showAllSections || section.title === 'Main';
          
          return (
            <Box key={section.title}>
              {/* Section Header */}
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionToggle(section.title)}
                  sx={{
                    minHeight: 40,
                    px: 2,
                    py: 1,
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    },
                  }}
                >
                  <ListItemText 
                    primary={section.title}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: theme.palette.primary.main,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      },
                    }}
                  />
                  {shouldShow && (
                    <ListItemIcon sx={{ minWidth: 'auto', ml: 1 }}>
                      {isCollapsed ? <ExpandMore /> : <ExpandLess />}
                    </ListItemIcon>
                  )}
                </ListItemButton>
              </ListItem>
              
              {/* Section Items */}
              <Collapse in={shouldShow && !isCollapsed} timeout="auto" unmountOnExit>
                {filteredItems.map((item) => {
                  const isActive = location.pathname.startsWith(item.path);
                  return (
                    <ListItem key={item.text} disablePadding>
                      <ListItemButton
                        onClick={() => handleMenuItemClick(item.path)}
                        selected={isActive}
                        sx={{
                          pl: 3,
                          '&.Mui-selected': {
                            backgroundColor: theme.palette.primary.main + '20',
                            borderRight: `3px solid ${theme.palette.primary.main}`,
                            '&:hover': {
                              backgroundColor: theme.palette.primary.main + '30',
                            },
                          },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            color: isActive ? theme.palette.primary.main : 'inherit',
                          }}
                        >
                          {item.icon}
                        </ListItemIcon>
                        <ListItemText 
                          primary={item.text}
                          sx={{
                            '& .MuiListItemText-primary': {
                              fontWeight: isActive ? 600 : 400,
                              color: isActive ? theme.palette.primary.main : 'inherit',
                            },
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </Collapse>
            </Box>
          );
        })}
      </List>
    </Box>
  );
  
  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${sidebarOpen ? drawerWidth : 0}px)` },
          ml: { md: sidebarOpen ? `${drawerWidth}px` : 0 },
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find(item => location.pathname.startsWith(item.path))?.text || 'Dashboard'}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Theme Toggle */}
            <Tooltip title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}>
              <IconButton color="inherit" onClick={handleThemeToggle}>
                {mode === 'light' ? <DarkMode /> : <LightMode />}
              </IconButton>
            </Tooltip>
            
            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton color="inherit" onClick={handleNotificationMenuOpen}>
                <Badge badgeContent={unreadNotifications.length} color="error">
                  <Notifications />
                </Badge>
              </IconButton>
            </Tooltip>
            
            {/* User Menu */}
            <Tooltip title="Account">
              <IconButton color="inherit" onClick={handleUserMenuOpen}>
                {user?.avatar ? (
                  <Avatar
                    src={user.avatar}
                    alt={user.name}
                    sx={{ width: 32, height: 32 }}
                  />
                ) : (
                  <AccountCircle />
                )}
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>
      
      {/* Navigation Drawer */}
      <Box
        component="nav"
        sx={{ width: { md: sidebarOpen ? drawerWidth : 0 }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant={isMobile ? 'temporary' : 'persistent'}
          open={sidebarOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      
      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${sidebarOpen ? drawerWidth : 0}px)` },
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar />
        
        {/* Navigation Components */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Breadcrumbs />
            <NavigationHistory />
          </Box>
          <Box sx={{ mt: 2 }}>
            <SectionIndicator />
          </Box>
        </Box>
        
        <Outlet />
      </Box>
      
      {/* User Menu */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        onClick={handleUserMenuClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1.5,
            '& .MuiAvatar-root': {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleProfileClick}>
          <Avatar /> Profile
        </MenuItem>
        <MenuItem onClick={handleSettingsClick}>
          <Settings fontSize="small" sx={{ mr: 2 }} />
          Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <Logout fontSize="small" sx={{ mr: 2 }} />
          Logout
        </MenuItem>
      </Menu>
      
      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationMenuAnchor}
        open={Boolean(notificationMenuAnchor)}
        onClose={handleNotificationMenuClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1.5,
            minWidth: 300,
            maxHeight: 400,
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {unreadNotifications.length === 0 ? (
          <MenuItem disabled>
            <Typography variant="body2" color="text.secondary">
              No new notifications
            </Typography>
          </MenuItem>
        ) : (
          unreadNotifications.slice(0, 5).map((notification) => (
            <MenuItem key={notification.id} onClick={handleNotificationMenuClose}>
              <Box>
                <Typography variant="body2" fontWeight="medium">
                  {notification.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {notification.message}
                </Typography>
              </Box>
            </MenuItem>
          ))
        )}
        {unreadNotifications.length > 5 && (
          <MenuItem onClick={handleNotificationMenuClose}>
            <Typography variant="body2" color="primary">
              View all notifications
            </Typography>
          </MenuItem>
        )}
      </Menu>
      
      {/* Quick Navigation Floating Component */}
      <QuickNavigation
        sections={[
          { id: 'dashboard', title: 'Dashboard', subtitle: 'Overview & Analytics' },
          { id: 'content', title: 'Content', subtitle: 'Posts & Pages' },
          { id: 'ecommerce', title: 'E-commerce', subtitle: 'Products & Orders' },
          { id: 'users', title: 'Users', subtitle: 'User Management' },
          { id: 'analytics', title: 'Analytics', subtitle: 'Reports & Insights' },
          { id: 'settings', title: 'Settings', subtitle: 'System Configuration' },
        ]}
        currentSection={location.pathname.split('/')[1] || 'dashboard'}
      />
    </Box>
  );
};

export default Layout;
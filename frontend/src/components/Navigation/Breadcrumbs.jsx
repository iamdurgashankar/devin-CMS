import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Breadcrumbs as MuiBreadcrumbs,
  Link,
  Typography,
  Box,
  Chip,
  useTheme,
} from '@mui/material';
import {
  NavigateNext,
  Home,
  Dashboard,
  Article,
  Pages,
  Category,
  Store,
  ShoppingCart,
  People,
  Settings,
} from '@mui/icons-material';

// Route configuration with icons and labels
const routeConfig = {
  '/dashboard': {
    label: 'Dashboard',
    icon: <Dashboard fontSize="small" />,
    color: 'primary',
  },
  '/content': {
    label: 'Content Management',
    icon: <Article fontSize="small" />,
    color: 'secondary',
  },
  '/content/posts': {
    label: 'Posts',
    icon: <Article fontSize="small" />,
    color: 'secondary',
  },
  '/content/posts/new': {
    label: 'New Post',
    icon: <Article fontSize="small" />,
    color: 'success',
  },
  '/content/posts/edit': {
    label: 'Edit Post',
    icon: <Article fontSize="small" />,
    color: 'warning',
  },
  '/page-builder': {
    label: 'Page Builder',
    icon: <Pages fontSize="small" />,
    color: 'info',
  },
  '/categories': {
    label: 'Categories',
    icon: <Category fontSize="small" />,
    color: 'secondary',
  },
  '/ecommerce': {
    label: 'E-commerce',
    icon: <Store fontSize="small" />,
    color: 'success',
  },
  '/ecommerce/products': {
    label: 'Products',
    icon: <Store fontSize="small" />,
    color: 'success',
  },
  '/ecommerce/products/new': {
    label: 'New Product',
    icon: <Store fontSize="small" />,
    color: 'success',
  },
  '/orders': {
    label: 'Orders',
    icon: <ShoppingCart fontSize="small" />,
    color: 'warning',
  },
  '/orders/view': {
    label: 'Order Details',
    icon: <ShoppingCart fontSize="small" />,
    color: 'info',
  },
  '/users': {
    label: 'Users',
    icon: <People fontSize="small" />,
    color: 'primary',
  },
  '/settings': {
    label: 'Settings',
    icon: <Settings fontSize="small" />,
    color: 'default',
  },
  '/analytics': {
    label: 'Analytics',
    icon: <Dashboard fontSize="small" />,
    color: 'info',
  },
  '/analytics/detailed': {
    label: 'Detailed Analytics',
    icon: <Dashboard fontSize="small" />,
    color: 'info',
  },
};

const Breadcrumbs = ({ showIcons = true, showChips = false, maxItems = 4 }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();

  // Generate breadcrumb items from current path
  const generateBreadcrumbs = () => {
    const pathnames = location.pathname.split('/').filter((x) => x);
    const breadcrumbs = [];

    // Add home/dashboard as root
    breadcrumbs.push({
      label: 'Home',
      path: '/dashboard',
      icon: <Home fontSize="small" />,
      color: 'primary',
    });

    // Build breadcrumbs from path segments
    let currentPath = '';
    pathnames.forEach((segment, index) => {
      currentPath += `/${segment}`;
      const config = routeConfig[currentPath];
      
      if (config) {
        breadcrumbs.push({
          label: config.label,
          path: currentPath,
          icon: config.icon,
          color: config.color,
          isLast: index === pathnames.length - 1,
        });
      } else {
        // Handle dynamic segments (like IDs)
        const parentPath = currentPath.split('/').slice(0, -1).join('/');
        const parentConfig = routeConfig[parentPath];
        
        if (parentConfig) {
          breadcrumbs.push({
            label: segment.charAt(0).toUpperCase() + segment.slice(1),
            path: currentPath,
            icon: parentConfig.icon,
            color: parentConfig.color,
            isLast: index === pathnames.length - 1,
          });
        }
      }
    });

    return breadcrumbs;
  };

  const breadcrumbItems = generateBreadcrumbs();

  const handleBreadcrumbClick = (path, event) => {
    event.preventDefault();
    navigate(path);
  };

  if (breadcrumbItems.length <= 1) {
    return null; // Don't show breadcrumbs for root level
  }

  return (
    <Box
      sx={{
        mb: 2,
        p: 2,
        backgroundColor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.50',
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
      }}
    >
      <MuiBreadcrumbs
        separator={<NavigateNext fontSize="small" />}
        maxItems={maxItems}
        aria-label="breadcrumb navigation"
        sx={{
          '& .MuiBreadcrumbs-separator': {
            color: theme.palette.text.secondary,
          },
        }}
      >
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;

          if (showChips) {
            return (
              <Chip
                key={item.path}
                icon={showIcons ? item.icon : undefined}
                label={item.label}
                color={isLast ? item.color : 'default'}
                variant={isLast ? 'filled' : 'outlined'}
                size="small"
                clickable={!isLast}
                onClick={!isLast ? (e) => handleBreadcrumbClick(item.path, e) : undefined}
                sx={{
                  cursor: isLast ? 'default' : 'pointer',
                  '&:hover': !isLast ? {
                    backgroundColor: theme.palette.action.hover,
                  } : {},
                }}
              />
            );
          }

          if (isLast) {
            return (
              <Box
                key={item.path}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  color: theme.palette.text.primary,
                  fontWeight: 600,
                }}
              >
                {showIcons && item.icon}
                <Typography variant="body2" color="text.primary" fontWeight={600}>
                  {item.label}
                </Typography>
              </Box>
            );
          }

          return (
            <Link
              key={item.path}
              component="button"
              variant="body2"
              onClick={(e) => handleBreadcrumbClick(item.path, e)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                color: theme.palette.text.secondary,
                textDecoration: 'none',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 1,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  color: theme.palette.primary.main,
                  backgroundColor: theme.palette.action.hover,
                  textDecoration: 'none',
                },
                '&:focus': {
                  outline: `2px solid ${theme.palette.primary.main}`,
                  outlineOffset: 2,
                },
              }}
            >
              {showIcons && item.icon}
              {item.label}
            </Link>
          );
        })}
      </MuiBreadcrumbs>
    </Box>
  );
};

export default Breadcrumbs;
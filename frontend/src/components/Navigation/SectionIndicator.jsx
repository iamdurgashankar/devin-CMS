import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Chip,
  Typography,
  IconButton,
  Tooltip,
  Paper,
  useTheme,
  alpha,
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  Dashboard,
  Article,
  Pages,
  Category,
  Store,
  ShoppingCart,
  People,
  Settings,
  Analytics,
} from '@mui/icons-material';

// Section configuration with related sections
const sectionConfig = {
  '/dashboard': {
    title: 'Dashboard Overview',
    description: 'System metrics and quick actions',
    icon: <Dashboard />,
    color: 'primary',
    relatedSections: ['/content', '/ecommerce', '/analytics'],
  },
  '/content': {
    title: 'Content Management',
    description: 'Manage posts, pages, and media',
    icon: <Article />,
    color: 'secondary',
    relatedSections: ['/content/posts', '/categories', '/page-builder'],
  },
  '/content/posts': {
    title: 'Posts Management',
    description: 'Create and manage blog posts',
    icon: <Article />,
    color: 'secondary',
    relatedSections: ['/content', '/categories', '/content/posts/new'],
  },
  '/page-builder': {
    title: 'Page Builder',
    description: 'Visual page creation tool',
    icon: <Pages />,
    color: 'info',
    relatedSections: ['/content', '/content/posts'],
  },
  '/categories': {
    title: 'Categories',
    description: 'Organize content with categories',
    icon: <Category />,
    color: 'secondary',
    relatedSections: ['/content', '/content/posts'],
  },
  '/ecommerce': {
    title: 'E-commerce Hub',
    description: 'Manage products and store settings',
    icon: <Store />,
    color: 'success',
    relatedSections: ['/ecommerce/products', '/orders', '/dashboard'],
  },
  '/ecommerce/products': {
    title: 'Products',
    description: 'Manage your product catalog',
    icon: <Store />,
    color: 'success',
    relatedSections: ['/ecommerce', '/orders', '/categories'],
  },
  '/orders': {
    title: 'Orders Management',
    description: 'Track and manage customer orders',
    icon: <ShoppingCart />,
    color: 'warning',
    relatedSections: ['/ecommerce', '/ecommerce/products', '/users'],
  },
  '/users': {
    title: 'User Management',
    description: 'Manage users and permissions',
    icon: <People />,
    color: 'primary',
    relatedSections: ['/dashboard', '/settings'],
  },
  '/settings': {
    title: 'System Settings',
    description: 'Configure system preferences',
    icon: <Settings />,
    color: 'default',
    relatedSections: ['/dashboard', '/users'],
  },
  '/analytics': {
    title: 'Analytics',
    description: 'View detailed analytics and reports',
    icon: <Analytics />,
    color: 'info',
    relatedSections: ['/dashboard', '/content', '/ecommerce'],
  },
};

const SectionIndicator = ({ showRelated = true, showNavigation = true }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();

  // Find current section configuration
  const getCurrentSection = () => {
    const currentPath = location.pathname;
    
    // Try exact match first
    if (sectionConfig[currentPath]) {
      return sectionConfig[currentPath];
    }
    
    // Try parent path match
    const pathSegments = currentPath.split('/').filter(x => x);
    for (let i = pathSegments.length; i > 0; i--) {
      const testPath = '/' + pathSegments.slice(0, i).join('/');
      if (sectionConfig[testPath]) {
        return sectionConfig[testPath];
      }
    }
    
    return null;
  };

  const currentSection = getCurrentSection();

  if (!currentSection) {
    return null;
  }

  const handleSectionClick = (path) => {
    navigate(path);
  };

  const handleBackNavigation = () => {
    navigate(-1);
  };

  const handleForwardNavigation = () => {
    navigate(1);
  };

  return (
    <Paper
      elevation={1}
      sx={{
        p: 2,
        mb: 3,
        background: alpha(theme.palette[currentSection.color].main, 0.05),
        border: `1px solid ${alpha(theme.palette[currentSection.color].main, 0.2)}`,
        borderRadius: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        {/* Section Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette[currentSection.color].main, 0.1),
              color: theme.palette[currentSection.color].main,
            }}
          >
            {currentSection.icon}
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={600} color="text.primary">
              {currentSection.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {currentSection.description}
            </Typography>
          </Box>
        </Box>

        {/* Navigation Controls */}
        {showNavigation && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Go Back">
              <IconButton
                size="small"
                onClick={handleBackNavigation}
                sx={{
                  backgroundColor: alpha(theme.palette.action.hover, 0.5),
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.action.hover, 0.8),
                  },
                }}
              >
                <ArrowBack fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Go Forward">
              <IconButton
                size="small"
                onClick={handleForwardNavigation}
                sx={{
                  backgroundColor: alpha(theme.palette.action.hover, 0.5),
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.action.hover, 0.8),
                  },
                }}
              >
                <ArrowForward fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Box>

      {/* Related Sections */}
      {showRelated && currentSection.relatedSections && currentSection.relatedSections.length > 0 && (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
            Quick Access:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {currentSection.relatedSections.map((sectionPath) => {
              const relatedSection = sectionConfig[sectionPath];
              if (!relatedSection) return null;

              const isActive = location.pathname.startsWith(sectionPath);

              return (
                <Chip
                  key={sectionPath}
                  icon={React.cloneElement(relatedSection.icon, { fontSize: 'small' })}
                  label={relatedSection.title}
                  variant={isActive ? 'filled' : 'outlined'}
                  color={isActive ? relatedSection.color : 'default'}
                  size="small"
                  clickable
                  onClick={() => handleSectionClick(sectionPath)}
                  sx={{
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-1px)',
                      boxShadow: theme.shadows[2],
                    },
                    '&.MuiChip-filled': {
                      fontWeight: 600,
                    },
                  }}
                />
              );
            })}
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default SectionIndicator;
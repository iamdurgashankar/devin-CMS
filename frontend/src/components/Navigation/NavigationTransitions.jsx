import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Fade,
  Slide,
  Zoom,
  Collapse,
  IconButton,
  Tooltip,
  Paper,
  Typography,
  Chip,
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  KeyboardArrowUp,
  KeyboardArrowDown,
  Home,
  Dashboard,
  Article,
  ShoppingCart,
  People,
  Settings,
  Analytics,
} from '@mui/icons-material';

// Navigation transition wrapper component
export const NavigationTransition = ({ 
  children, 
  direction = 'left', 
  timeout = 300,
  appear = true 
}) => {
  const location = useLocation();
  
  return (
    <Slide
      direction={direction}
      in={true}
      timeout={timeout}
      appear={appear}
      key={location.pathname}
    >
      <Box sx={{ width: '100%' }}>
        {children}
      </Box>
    </Slide>
  );
};

// Page transition wrapper with fade effect
export const PageTransition = ({ children, timeout = 400 }) => {
  const location = useLocation();
  
  return (
    <Fade
      in={true}
      timeout={timeout}
      key={location.pathname}
    >
      <Box sx={{ width: '100%', minHeight: '100vh' }}>
        {children}
      </Box>
    </Fade>
  );
};

// Quick navigation floating action button
export const QuickNavigation = ({ 
  sections = [],
  currentSection = '',
  onSectionChange,
  sx = {}
}) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = React.useState(false);

  const getSectionIcon = (section) => {
    const icons = {
      dashboard: <Dashboard />,
      content: <Article />,
      ecommerce: <ShoppingCart />,
      users: <People />,
      analytics: <Analytics />,
      settings: <Settings />,
    };
    return icons[section] || <Home />;
  };

  const handleSectionClick = (section) => {
    if (onSectionChange) {
      onSectionChange(section);
    } else {
      navigate(`/${section}`);
    }
    setExpanded(false);
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 1300,
        ...sx
      }}
    >
      <Collapse in={expanded} timeout={200}>
        <Box sx={{ mb: 1 }}>
          {sections.map((section, index) => (
            <Zoom
              key={section.id}
              in={expanded}
              timeout={200 + index * 50}
              style={{ transitionDelay: expanded ? `${index * 50}ms` : '0ms' }}
            >
              <Paper
                elevation={4}
                sx={{
                  mb: 1,
                  p: 1,
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  minWidth: 200,
                  backgroundColor: section.id === currentSection ? 'primary.main' : 'background.paper',
                  color: section.id === currentSection ? 'primary.contrastText' : 'text.primary',
                  '&:hover': {
                    backgroundColor: section.id === currentSection ? 'primary.dark' : 'action.hover',
                    transform: 'translateX(-4px)',
                  },
                  transition: 'all 0.2s ease-in-out',
                }}
                onClick={() => handleSectionClick(section.id)}
              >
                <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
                  {getSectionIcon(section.id)}
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                    {section.title}
                  </Typography>
                  {section.subtitle && (
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      {section.subtitle}
                    </Typography>
                  )}
                </Box>
                {section.badge && (
                  <Chip
                    label={section.badge}
                    size="small"
                    color="secondary"
                    sx={{ ml: 1 }}
                  />
                )}
              </Paper>
            </Zoom>
          ))}
        </Box>
      </Collapse>
      
      <Tooltip title={expanded ? "Close quick navigation" : "Quick navigation"}>
        <IconButton
          color="primary"
          sx={{
            backgroundColor: 'primary.main',
            color: 'primary.contrastText',
            width: 56,
            height: 56,
            '&:hover': {
              backgroundColor: 'primary.dark',
              transform: 'scale(1.1)',
            },
            transition: 'all 0.2s ease-in-out',
            boxShadow: 4,
          }}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <KeyboardArrowDown /> : <KeyboardArrowUp />}
        </IconButton>
      </Tooltip>
    </Box>
  );
};

// Navigation history controls
export const NavigationHistory = ({ 
  showBackButton = true,
  showForwardButton = true,
  onBack,
  onForward,
  sx = {}
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const handleForward = () => {
    if (onForward) {
      onForward();
    } else {
      navigate(1);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        ...sx
      }}
    >
      {showBackButton && (
        <Tooltip title="Go back">
          <IconButton
            size="small"
            onClick={handleBack}
            sx={{
              backgroundColor: 'action.hover',
              '&:hover': {
                backgroundColor: 'action.selected',
                transform: 'translateX(-2px)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <ArrowBack fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      
      {showForwardButton && (
        <Tooltip title="Go forward">
          <IconButton
            size="small"
            onClick={handleForward}
            sx={{
              backgroundColor: 'action.hover',
              '&:hover': {
                backgroundColor: 'action.selected',
                transform: 'translateX(2px)',
              },
              transition: 'all 0.2s ease-in-out',
            }}
          >
            <ArrowForward fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

// Section loading transition
export const SectionLoadingTransition = ({ 
  loading = false, 
  children,
  loadingText = "Loading section...",
  timeout = 300
}) => {
  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <Fade in={!loading} timeout={timeout}>
        <Box sx={{ opacity: loading ? 0.3 : 1, transition: 'opacity 0.3s ease-in-out' }}>
          {children}
        </Box>
      </Fade>
      
      {loading && (
        <Fade in={loading} timeout={timeout}>
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(2px)',
              zIndex: 1,
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  border: '3px solid',
                  borderColor: 'primary.light',
                  borderTopColor: 'primary.main',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  mb: 2,
                  mx: 'auto',
                  '@keyframes spin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                  },
                }}
              />
              <Typography variant="body2" color="text.secondary">
                {loadingText}
              </Typography>
            </Box>
          </Box>
        </Fade>
      )}
    </Box>
  );
};

export default {
  NavigationTransition,
  PageTransition,
  QuickNavigation,
  NavigationHistory,
  SectionLoadingTransition,
};
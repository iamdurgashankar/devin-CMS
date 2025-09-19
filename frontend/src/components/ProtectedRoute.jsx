import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box,
  CircularProgress,
  Typography,
  Alert,
  Container,
} from '@mui/material';
import { Lock } from '@mui/icons-material';

const ProtectedRoute = ({ children, requiredRole = null, fallback = null }) => {
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useSelector((state) => state.auth);
  
  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '50vh',
          gap: 2,
        }}
      >
        <CircularProgress size={40} />
        <Typography variant="body1" color="text.secondary">
          Checking authentication...
        </Typography>
      </Box>
    );
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/auth/login"
        state={{ from: location }}
        replace
      />
    );
  }
  
  // Check role-based access if required
  if (requiredRole && user.role !== requiredRole) {
    // If fallback component is provided, render it
    if (fallback) {
      return fallback;
    }
    
    // Default unauthorized access component
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 3,
          }}
        >
          <Lock sx={{ fontSize: 64, color: 'error.main' }} />
          
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Access Denied
          </Typography>
          
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            You don't have permission to access this page.
            {requiredRole && (
              <>
                <br />
                Required role: <strong>{requiredRole}</strong>
                <br />
                Your role: <strong>{user.role}</strong>
              </>
            )}
          </Typography>
          
          <Alert severity="warning" sx={{ width: '100%' }}>
            If you believe this is an error, please contact your administrator.
          </Alert>
        </Box>
      </Container>
    );
  }
  
  // User is authenticated and has required permissions
  return children;
};

export default ProtectedRoute;
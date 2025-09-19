import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box,
  CircularProgress,
  Typography,
} from '@mui/material';

const PublicRoute = ({ children, redirectTo = '/dashboard' }) => {
  const location = useLocation();
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);
  
  // Show loading spinner while checking authentication
  if (loading) {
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
          Loading...
        </Typography>
      </Box>
    );
  }
  
  // If user is authenticated, redirect to dashboard or specified route
  if (isAuthenticated && user) {
    // Check if there's a redirect location from previous navigation
    const from = location.state?.from?.pathname || redirectTo;
    return <Navigate to={from} replace />;
  }
  
  // User is not authenticated, show the public route
  return children;
};

export default PublicRoute;
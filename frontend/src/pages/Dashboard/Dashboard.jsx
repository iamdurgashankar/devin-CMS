import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Box,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { selectUser } from '../../store/slices/authSlice';
import DynamicContent from '../../components/Dashboard/DynamicContent';
import ErrorBoundary, { ErrorAlert, useErrorHandler } from '../../components/Dashboard/ErrorBoundary';
import { PageTransition, SectionLoadingTransition } from '../../components/Navigation/NavigationTransitions';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [apiError, setApiError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading for demonstration
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <PageTransition>
      <ErrorBoundary>
        <SectionLoadingTransition loading={loading} loadingText="Loading dashboard...">
          <Box sx={{ 
            flexGrow: 1, 
            p: { xs: 2, sm: 3 },
            maxWidth: '100%',
            overflow: 'hidden'
          }}>
            {/* Error Alert */}
            {apiError && (
              <ErrorAlert 
                error={apiError} 
                onClose={() => setApiError(null)}
                sx={{ mb: 3 }}
              />
            )}
            
            {/* Welcome Section */}
            <Box sx={{ mb: { xs: 3, md: 4 } }}>
              <Typography 
                variant="h4" 
                sx={{ 
                  fontWeight: 'bold', 
                  mb: 1,
                  fontSize: { xs: '1.75rem', sm: '2.125rem' }
                }}
              >
                {getGreeting()}, {user?.name || 'Admin'}! 👋
              </Typography>
              <Typography 
                variant="body1" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
              >
                Welcome back to your dashboard. Here's what's happening today.
              </Typography>
            </Box>

            {/* Dynamic Content Component */}
            <DynamicContent section="dashboard" />
          </Box>
        </SectionLoadingTransition>
      </ErrorBoundary>
    </PageTransition>
  );
};

export default Dashboard;
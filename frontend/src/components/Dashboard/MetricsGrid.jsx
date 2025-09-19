import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip,
  useTheme,
  Skeleton,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Article,
  ShoppingCart,
  People,
  Visibility,
  AttachMoney,
  Inventory,
  Receipt,
  Analytics,
  Refresh,
} from '@mui/icons-material';

const MetricCard = ({ 
  title, 
  value, 
  change, 
  changeType, 
  icon, 
  color, 
  onClick, 
  loading = false,
  progress,
  target,
  subtitle,
  trend = []
}) => {
  const theme = useTheme();
  const isPositive = changeType === 'positive';
  const isNeutral = changeType === 'neutral';
  
  const getTrendIcon = () => {
    if (isNeutral) return <TrendingFlat sx={{ color: 'text.secondary', mr: 0.5, fontSize: 16 }} />;
    return isPositive ? (
      <TrendingUp sx={{ color: 'success.main', mr: 0.5, fontSize: 16 }} />
    ) : (
      <TrendingDown sx={{ color: 'error.main', mr: 0.5, fontSize: 16 }} />
    );
  };

  const getChangeColor = () => {
    if (isNeutral) return 'text.secondary';
    return isPositive ? 'success.main' : 'error.main';
  };

  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="40%" height={40} />
              <Skeleton variant="text" width="50%" />
            </Box>
            <Skeleton variant="circular" width={56} height={56} />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      sx={{ 
        height: '100%', 
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        } : {},
        transition: 'all 0.3s ease-in-out',
        position: 'relative',
        overflow: 'visible',
      }}
      onClick={onClick}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ flex: 1 }}>
            <Typography color="text.secondary" gutterBottom variant="body2" sx={{ fontWeight: 500 }}>
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 1 }}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </Typography>
            
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {subtitle}
              </Typography>
            )}
            
            {change && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                {getTrendIcon()}
                <Typography
                  variant="body2"
                  sx={{
                    color: getChangeColor(),
                    fontWeight: 'medium',
                  }}
                >
                  {change}
                </Typography>
              </Box>
            )}

            {progress !== undefined && target && (
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Progress to target
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {Math.round((progress / target) * 100)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min((progress / target) * 100, 100)}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: theme.palette.grey[200],
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 3,
                      backgroundColor: color,
                    },
                  }}
                />
              </Box>
            )}
          </Box>
          
          <Avatar
            sx={{
              bgcolor: color,
              width: 56,
              height: 56,
              ml: 2,
            }}
          >
            {icon}
          </Avatar>
        </Box>

        {/* Mini trend chart */}
        {trend && trend.length > 0 && (
          <Box sx={{ mt: 2, height: 30, position: 'relative' }}>
            <svg width="100%" height="30" style={{ overflow: 'visible' }}>
              <polyline
                fill="none"
                stroke={color}
                strokeWidth="2"
                points={trend.map((point, index) => 
                  `${(index / (trend.length - 1)) * 100},${30 - (point / Math.max(...trend)) * 25}`
                ).join(' ')}
              />
            </svg>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const MetricsGrid = ({ 
  metrics = [], 
  loading = false, 
  onRefresh,
  refreshing = false 
}) => {
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    if (!loading && !refreshing) {
      setLastUpdated(new Date());
    }
  }, [loading, refreshing]);

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  const defaultMetrics = [
    {
      id: 'posts',
      title: 'Total Posts',
      value: 0,
      change: '+0%',
      changeType: 'neutral',
      icon: <Article />,
      color: 'primary.main',
    },
    {
      id: 'products',
      title: 'Total Products',
      value: 0,
      change: '+0%',
      changeType: 'neutral',
      icon: <ShoppingCart />,
      color: 'success.main',
    },
    {
      id: 'orders',
      title: 'Total Orders',
      value: 0,
      change: '+0%',
      changeType: 'neutral',
      icon: <Receipt />,
      color: 'warning.main',
    },
    {
      id: 'users',
      title: 'Total Users',
      value: 0,
      change: '+0%',
      changeType: 'neutral',
      icon: <People />,
      color: 'info.main',
    },
  ];

  const displayMetrics = metrics.length > 0 ? metrics : defaultMetrics;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          Key Metrics
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </Typography>
          <Tooltip title="Refresh metrics">
            <IconButton 
              size="small" 
              onClick={handleRefresh}
              disabled={refreshing}
              sx={{
                animation: refreshing ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': {
                  '0%': { transform: 'rotate(0deg)' },
                  '100%': { transform: 'rotate(360deg)' },
                },
              }}
            >
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {displayMetrics.map((metric, index) => (
          <Grid item xs={12} sm={6} md={3} key={metric.id || index}>
            <MetricCard
              {...metric}
              loading={loading}
            />
          </Grid>
        ))}
      </Grid>

      {/* Additional metrics row */}
      {metrics.length > 4 && (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {metrics.slice(4).map((metric, index) => (
            <Grid item xs={12} sm={6} md={3} key={metric.id || `additional-${index}`}>
              <MetricCard
                {...metric}
                loading={loading}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default MetricsGrid;
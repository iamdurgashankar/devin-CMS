import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Skeleton,
  useTheme,
  alpha,
  Fade,
  Slide,
} from '@mui/material';
import {
  Add,
  Edit,
  Visibility,
  TrendingUp,
  Schedule,
  Person,
  ShoppingCart,
  Article,
  Store,
  Analytics,
  ArrowForward,
} from '@mui/icons-material';

// Mock data generators for different sections
const generateMockData = (section) => {
  const baseData = {
    dashboard: {
      quickStats: [
        { label: 'Total Posts', value: '156', change: '+12%', color: 'primary' },
        { label: 'Active Users', value: '2,847', change: '+8%', color: 'success' },
        { label: 'Orders Today', value: '23', change: '+15%', color: 'warning' },
        { label: 'Revenue', value: '$4,892', change: '+22%', color: 'info' },
      ],
      recentActivity: [
        { type: 'post', title: 'New blog post published', time: '2 minutes ago', user: 'John Doe' },
        { type: 'order', title: 'Order #1234 completed', time: '5 minutes ago', user: 'Jane Smith' },
        { type: 'user', title: 'New user registered', time: '10 minutes ago', user: 'Mike Johnson' },
      ],
      quickActions: [
        { label: 'New Post', icon: <Add />, path: '/content/posts/new', color: 'primary' },
        { label: 'View Analytics', icon: <Analytics />, path: '/analytics', color: 'info' },
        { label: 'Manage Orders', icon: <ShoppingCart />, path: '/orders', color: 'warning' },
      ],
    },
    content: {
      quickStats: [
        { label: 'Published Posts', value: '89', change: '+5%', color: 'primary' },
        { label: 'Draft Posts', value: '12', change: '+2%', color: 'warning' },
        { label: 'Categories', value: '8', change: '0%', color: 'info' },
        { label: 'Total Views', value: '45.2K', change: '+18%', color: 'success' },
      ],
      recentItems: [
        { title: 'Getting Started with React', status: 'published', views: '1.2K', date: '2024-01-15' },
        { title: 'Advanced JavaScript Concepts', status: 'draft', views: '0', date: '2024-01-14' },
        { title: 'CSS Grid Layout Guide', status: 'published', views: '856', date: '2024-01-13' },
      ],
      quickActions: [
        { label: 'New Post', icon: <Add />, path: '/content/posts/new', color: 'primary' },
        { label: 'Manage Categories', icon: <Edit />, path: '/categories', color: 'secondary' },
        { label: 'View All Posts', icon: <Visibility />, path: '/content/posts', color: 'info' },
      ],
    },
    ecommerce: {
      quickStats: [
        { label: 'Total Products', value: '234', change: '+8%', color: 'success' },
        { label: 'Orders Today', value: '23', change: '+15%', color: 'warning' },
        { label: 'Revenue', value: '$4,892', change: '+22%', color: 'info' },
        { label: 'Conversion Rate', value: '3.2%', change: '+0.5%', color: 'primary' },
      ],
      recentItems: [
        { title: 'Wireless Headphones', price: '$99.99', stock: '45', sales: '23' },
        { title: 'Smart Watch', price: '$199.99', stock: '12', sales: '8' },
        { title: 'Laptop Stand', price: '$49.99', stock: '67', sales: '15' },
      ],
      quickActions: [
        { label: 'Add Product', icon: <Add />, path: '/ecommerce/products/new', color: 'success' },
        { label: 'View Orders', icon: <ShoppingCart />, path: '/orders', color: 'warning' },
        { label: 'Analytics', icon: <TrendingUp />, path: '/analytics', color: 'info' },
      ],
    },
    users: {
      quickStats: [
        { label: 'Total Users', value: '2,847', change: '+12%', color: 'primary' },
        { label: 'Active Today', value: '156', change: '+8%', color: 'success' },
        { label: 'New This Week', value: '23', change: '+15%', color: 'info' },
        { label: 'Admin Users', value: '5', change: '0%', color: 'warning' },
      ],
      recentItems: [
        { name: 'John Doe', email: 'john@example.com', role: 'Editor', lastActive: '2 hours ago' },
        { name: 'Jane Smith', email: 'jane@example.com', role: 'Author', lastActive: '1 day ago' },
        { name: 'Mike Johnson', email: 'mike@example.com', role: 'Subscriber', lastActive: '3 days ago' },
      ],
      quickActions: [
        { label: 'Add User', icon: <Add />, path: '/users/new', color: 'primary' },
        { label: 'User Roles', icon: <Edit />, path: '/users/roles', color: 'secondary' },
        { label: 'Activity Log', icon: <Schedule />, path: '/users/activity', color: 'info' },
      ],
    },
  };

  return baseData[section] || baseData.dashboard;
};

const DynamicContent = ({ section = 'dashboard' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [contentData, setContentData] = useState(null);

  // Determine section from location if not provided
  const currentSection = section || location.pathname.split('/')[1] || 'dashboard';

  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setContentData(generateMockData(currentSection));
      setLoading(false);
    }, 800);
  }, [currentSection]);

  const handleActionClick = (path) => {
    navigate(path);
  };

  const getStatusColor = (status) => {
    const colors = {
      published: 'success',
      draft: 'warning',
      pending: 'info',
      archived: 'default',
    };
    return colors[status] || 'default';
  };

  if (loading) {
    return (
      <Box>
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="text" width="40%" height={32} />
                  <Skeleton variant="text" width="30%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Fade in={!loading} timeout={600}>
      <Box>
        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {contentData.quickStats.map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Slide direction="up" in={!loading} timeout={300 + index * 100}>
                <Card
                  sx={{
                    background: alpha(theme.palette[stat.color].main, 0.05),
                    border: `1px solid ${alpha(theme.palette[stat.color].main, 0.2)}`,
                    transition: 'all 0.3s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: theme.shadows[8],
                    },
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {stat.label}
                        </Typography>
                        <Typography variant="h4" fontWeight="bold" color={`${stat.color}.main`}>
                          {stat.value}
                        </Typography>
                      </Box>
                      <Chip
                        label={stat.change}
                        size="small"
                        color={stat.change.startsWith('+') ? 'success' : 'error'}
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Slide>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={3}>
          {/* Recent Items/Activity */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" fontWeight={600}>
                    {currentSection === 'dashboard' ? 'Recent Activity' : 'Recent Items'}
                  </Typography>
                  <Button
                    size="small"
                    endIcon={<ArrowForward />}
                    onClick={() => navigate(`/${currentSection}`)}
                  >
                    View All
                  </Button>
                </Box>
                
                <List>
                  {(contentData.recentActivity || contentData.recentItems || []).map((item, index) => (
                    <ListItem key={index} divider={index < 2}>
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            color: theme.palette.primary.main,
                          }}
                        >
                          {currentSection === 'dashboard' ? (
                            item.type === 'post' ? <Article /> :
                            item.type === 'order' ? <ShoppingCart /> : <Person />
                          ) : (
                            <Article />
                          )}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={item.title || item.name}
                        secondary={
                          currentSection === 'dashboard' 
                            ? `${item.time} • ${item.user}`
                            : item.email || `${item.views || item.stock} ${item.views ? 'views' : 'in stock'}`
                        }
                      />
                      <ListItemSecondaryAction>
                        {item.status && (
                          <Chip
                            label={item.status}
                            size="small"
                            color={getStatusColor(item.status)}
                            variant="outlined"
                          />
                        )}
                        {item.price && (
                          <Typography variant="body2" fontWeight={600} color="success.main">
                            {item.price}
                          </Typography>
                        )}
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Quick Actions */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {contentData.quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="outlined"
                      startIcon={action.icon}
                      color={action.color}
                      onClick={() => handleActionClick(action.path)}
                      sx={{
                        justifyContent: 'flex-start',
                        textTransform: 'none',
                        py: 1.5,
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          transform: 'translateX(4px)',
                          boxShadow: theme.shadows[4],
                        },
                      }}
                    >
                      {action.label}
                    </Button>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Fade>
  );
};

export default DynamicContent;
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  IconButton,
  Badge,
  Tooltip,
  Divider,
  Button,
  Alert,
  Snackbar,
  useTheme,
} from '@mui/material';
import {
  Notifications,
  NotificationsActive,
  Person,
  ShoppingCart,
  Article,
  TrendingUp,
  Error,
  CheckCircle,
  Info,
  Warning,
  Refresh,
  Pause,
  PlayArrow,
} from '@mui/icons-material';

const RealtimeUpdates = ({ 
  onDataUpdate,
  enableWebSocket = false,
  pollingInterval = 30000, // 30 seconds
  maxUpdates = 10,
}) => {
  const theme = useTheme();
  const [updates, setUpdates] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  
  const wsRef = useRef(null);
  const pollingRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  // Generate mock real-time updates
  const generateMockUpdate = useCallback(() => {
    const updateTypes = [
      {
        type: 'new_user',
        icon: <Person />,
        color: 'primary',
        title: 'New User Registration',
        description: `User ${Math.floor(Math.random() * 1000)} joined`,
      },
      {
        type: 'new_order',
        icon: <ShoppingCart />,
        color: 'success',
        title: 'New Order',
        description: `Order #${Math.floor(Math.random() * 10000)} placed`,
      },
      {
        type: 'new_post',
        icon: <Article />,
        color: 'info',
        title: 'New Post Published',
        description: 'A new blog post was published',
      },
      {
        type: 'analytics',
        icon: <TrendingUp />,
        color: 'warning',
        title: 'Traffic Spike',
        description: 'Website traffic increased by 25%',
      },
    ];

    const randomUpdate = updateTypes[Math.floor(Math.random() * updateTypes.length)];
    return {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      ...randomUpdate,
    };
  }, []);

  // Add new update
  const addUpdate = useCallback((update) => {
    setUpdates(prev => {
      const newUpdates = [update, ...prev].slice(0, maxUpdates);
      return newUpdates;
    });
    
    setUnreadCount(prev => prev + 1);
    setNotificationMessage(`${update.title}: ${update.description}`);
    setShowNotification(true);
    
    // Trigger callback for parent component
    if (onDataUpdate) {
      onDataUpdate(update);
    }
  }, [maxUpdates, onDataUpdate]);

  // WebSocket connection
  const connectWebSocket = useCallback(() => {
    if (!enableWebSocket) return;

    try {
      // In a real implementation, this would connect to your WebSocket server
      // For demo purposes, we'll simulate WebSocket behavior
      const mockWebSocket = {
        readyState: 1, // OPEN
        close: () => {},
        send: () => {},
      };

      wsRef.current = mockWebSocket;
      setIsConnected(true);
      setError(null);
      reconnectAttempts.current = 0;

      // Simulate receiving WebSocket messages
      const simulateMessages = () => {
        if (!isPaused && wsRef.current) {
          const update = generateMockUpdate();
          addUpdate(update);
          
          // Schedule next message
          setTimeout(simulateMessages, Math.random() * 10000 + 5000); // 5-15 seconds
        }
      };

      setTimeout(simulateMessages, 2000);

    } catch (err) {
      console.error('WebSocket connection failed:', err);
      setError('Failed to connect to real-time updates');
      setIsConnected(false);
      
      // Attempt to reconnect
      if (reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++;
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket();
        }, Math.pow(2, reconnectAttempts.current) * 1000); // Exponential backoff
      }
    }
  }, [enableWebSocket, isPaused, generateMockUpdate, addUpdate]);

  // Polling for updates
  const startPolling = useCallback(() => {
    if (enableWebSocket || isPaused) return;

    const poll = () => {
      // Simulate API call for updates
      const shouldUpdate = Math.random() > 0.7; // 30% chance of update
      if (shouldUpdate) {
        const update = generateMockUpdate();
        addUpdate(update);
      }
    };

    poll(); // Initial poll
    pollingRef.current = setInterval(poll, pollingInterval);
  }, [enableWebSocket, isPaused, pollingInterval, generateMockUpdate, addUpdate]);

  // Initialize connections
  useEffect(() => {
    if (enableWebSocket) {
      connectWebSocket();
    } else {
      startPolling();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [enableWebSocket, connectWebSocket, startPolling]);

  // Handle pause/resume
  const togglePause = () => {
    setIsPaused(prev => {
      const newPaused = !prev;
      
      if (newPaused) {
        // Pause updates
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
        }
      } else {
        // Resume updates
        if (!enableWebSocket) {
          startPolling();
        }
      }
      
      return newPaused;
    });
  };

  // Mark all as read
  const markAllAsRead = () => {
    setUnreadCount(0);
  };

  // Clear all updates
  const clearAllUpdates = () => {
    setUpdates([]);
    setUnreadCount(0);
  };

  // Get status color
  const getStatusColor = () => {
    if (error) return 'error';
    if (!isConnected && enableWebSocket) return 'warning';
    if (isPaused) return 'default';
    return 'success';
  };

  // Get status text
  const getStatusText = () => {
    if (error) return 'Error';
    if (!isConnected && enableWebSocket) return 'Disconnected';
    if (isPaused) return 'Paused';
    return enableWebSocket ? 'Live' : 'Polling';
  };

  return (
    <Box>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Badge badgeContent={unreadCount} color="error" max={99}>
                <NotificationsActive color={isConnected ? 'primary' : 'disabled'} />
              </Badge>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Real-time Updates
              </Typography>
              <Chip
                label={getStatusText()}
                color={getStatusColor()}
                size="small"
                variant="outlined"
              />
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title={isPaused ? 'Resume updates' : 'Pause updates'}>
                <IconButton size="small" onClick={togglePause}>
                  {isPaused ? <PlayArrow /> : <Pause />}
                </IconButton>
              </Tooltip>
              <Tooltip title="Mark all as read">
                <IconButton size="small" onClick={markAllAsRead} disabled={unreadCount === 0}>
                  <CheckCircle />
                </IconButton>
              </Tooltip>
              <Tooltip title="Clear all">
                <IconButton size="small" onClick={clearAllUpdates} disabled={updates.length === 0}>
                  <Refresh />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {updates.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Notifications sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography color="text.secondary">
                No recent updates
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {isPaused ? 'Updates are paused' : 'Waiting for new activity...'}
              </Typography>
            </Box>
          ) : (
            <List sx={{ maxHeight: 400, overflow: 'auto' }}>
              {updates.map((update, index) => (
                <React.Fragment key={update.id}>
                  <ListItem
                    sx={{
                      bgcolor: index < unreadCount ? 'action.hover' : 'transparent',
                      borderRadius: 1,
                      mb: 0.5,
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: `${update.color}.main` }}>
                        {update.icon}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={update.title}
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {update.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {update.timestamp.toLocaleTimeString()}
                          </Typography>
                        </Box>
                      }
                    />
                    {index < unreadCount && (
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          bgcolor: 'primary.main',
                          ml: 1,
                        }}
                      />
                    )}
                  </ListItem>
                  {index < updates.length - 1 && <Divider variant="inset" component="li" />}
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      {/* Notification Snackbar */}
      <Snackbar
        open={showNotification}
        autoHideDuration={4000}
        onClose={() => setShowNotification(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setShowNotification(false)}
          severity="info"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {notificationMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default RealtimeUpdates;
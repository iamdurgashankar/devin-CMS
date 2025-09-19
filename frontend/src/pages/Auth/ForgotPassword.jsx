import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  CircularProgress,
  LinearProgress,
  Fade,
  Collapse,
  useTheme,
  useMediaQuery,
  Card,
  CardContent,
} from '@mui/material';
import {
  Email,
  ArrowBack,
  Send,
  CheckCircle,
  Error as ErrorIcon,
  Security,
  Timer,
} from '@mui/icons-material';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [resetAttempts, setResetAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimeRemaining, setBlockTimeRemaining] = useState(0);
  const [emailSent, setEmailSent] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, touchedFields },
    watch,
    trigger,
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      email: '',
    },
  });
  
  const emailValue = watch('email');
  
  // Enhanced email validation
  const validateEmail = (email) => {
    if (!email) return 'Email is required';
    
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!emailRegex.test(email)) {
      return 'Please enter a valid email address';
    }
    
    // Check for common email providers for better UX
    const commonProviders = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
    const domain = email.split('@')[1];
    if (domain && !commonProviders.includes(domain) && !domain.includes('.')) {
      return 'Please check your email domain';
    }
    
    return true;
  };
  
  // Rate limiting logic
  useEffect(() => {
    const attempts = parseInt(localStorage.getItem('resetAttempts') || '0');
    const lastAttempt = parseInt(localStorage.getItem('lastResetAttempt') || '0');
    const now = Date.now();
    
    // Reset attempts after 1 hour
    if (now - lastAttempt > 60 * 60 * 1000) {
      localStorage.removeItem('resetAttempts');
      localStorage.removeItem('lastResetAttempt');
      setResetAttempts(0);
    } else {
      setResetAttempts(attempts);
      
      // Block after 3 failed attempts
      if (attempts >= 3) {
        const blockTime = 60 * 60 * 1000; // 1 hour
        const timeRemaining = blockTime - (now - lastAttempt);
        
        if (timeRemaining > 0) {
          setIsBlocked(true);
          setBlockTimeRemaining(Math.ceil(timeRemaining / 1000));
          
          // Countdown timer
          const timer = setInterval(() => {
            setBlockTimeRemaining((prev) => {
              if (prev <= 1) {
                setIsBlocked(false);
                clearInterval(timer);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
          
          return () => clearInterval(timer);
        }
      }
    }
  }, []);
  
  // Real-time validation trigger
  useEffect(() => {
    if (touchedFields.email && emailValue) {
      trigger('email');
    }
  }, [emailValue, touchedFields.email, trigger]);
  
  const onSubmit = async (data) => {
    if (isBlocked) {
      toast.error(`Too many reset attempts. Please wait ${Math.ceil(blockTimeRemaining / 3600)} hour(s).`);
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const response = await axios.post('/api/auth/forgot-password', {
        email: data.email.toLowerCase().trim(),
      });
      
      if (response.data.success) {
        setSuccess(true);
        setEmailSent(true);
        
        // Reset attempts on success
        localStorage.removeItem('resetAttempts');
        localStorage.removeItem('lastResetAttempt');
        setResetAttempts(0);
        
        toast.success('Password reset email sent successfully!', {
          duration: 5000,
          position: 'top-center',
        });
      }
    } catch (error) {
      // Increment reset attempts on error
      const attempts = resetAttempts + 1;
      setResetAttempts(attempts);
      localStorage.setItem('resetAttempts', attempts.toString());
      localStorage.setItem('lastResetAttempt', Date.now().toString());
      
      let errorMessage = 'Failed to send reset email. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 404) {
        errorMessage = 'No account found with this email address.';
      } else if (error.response?.status === 429) {
        errorMessage = 'Too many requests. Please wait before trying again.';
      } else if (error.message.includes('Network')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      setError(errorMessage);
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-center',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleBackToLogin = () => {
    navigate('/login');
  };
  
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };
  
  const isFormValid = isValid && emailValue && !isBlocked;
  
  if (emailSent && success) {
    return (
      <Box
        sx={{
          width: '100%',
          maxWidth: { xs: '100%', sm: 500 },
          mx: 'auto',
        }}
      >
        <Card elevation={0} sx={{ border: `1px solid ${theme.palette.divider}` }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <CheckCircle 
                sx={{ 
                  fontSize: 64, 
                  color: 'success.main', 
                  mb: 2 
                }} 
              />
              <Typography
                variant={isMobile ? "h5" : "h4"}
                component="h2"
                gutterBottom
                sx={{
                  fontWeight: 'bold',
                  color: 'success.main',
                }}
              >
                Email Sent!
              </Typography>
              
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{
                  mb: 3,
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                }}
              >
                We've sent a password reset link to:
              </Typography>
              
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 'bold',
                  color: 'primary.main',
                  mb: 3,
                  wordBreak: 'break-word',
                }}
              >
                {emailValue}
              </Typography>
              
              <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <strong>Next steps:</strong>
                </Typography>
                <Typography variant="body2" component="div">
                  1. Check your email inbox (and spam folder)<br/>
                  2. Click the reset link in the email<br/>
                  3. Create a new password<br/>
                  4. Sign in with your new password
                </Typography>
              </Alert>
              
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 3 }}
              >
                The reset link will expire in 1 hour for security reasons.
              </Typography>
              
              <Button
                variant="contained"
                onClick={handleBackToLogin}
                startIcon={<ArrowBack />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 'bold',
                  px: 4,
                }}
              >
                Back to Login
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    );
  }
  
  return (
    <Box 
      component="form" 
      onSubmit={handleSubmit(onSubmit)} 
      noValidate
      sx={{
        width: '100%',
        maxWidth: { xs: '100%', sm: 400 },
        mx: 'auto',
      }}
    >
      {/* Progress indicator */}
      <Fade in={isLoading}>
        <LinearProgress 
          sx={{ 
            mb: 2, 
            borderRadius: 1,
            height: 4,
          }} 
        />
      </Fade>
      
      {/* Back button */}
      <Button
        onClick={handleBackToLogin}
        startIcon={<ArrowBack />}
        sx={{
          mb: 3,
          textTransform: 'none',
          color: 'text.secondary',
          '&:hover': {
            backgroundColor: 'action.hover',
          },
        }}
      >
        Back to Login
      </Button>
      
      <Typography
        variant={isMobile ? "h5" : "h4"}
        component="h2"
        gutterBottom
        sx={{
          textAlign: 'center',
          fontWeight: 'bold',
          mb: 2,
          background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        Forgot Password?
      </Typography>
      
      <Typography
        variant="body1"
        color="text.secondary"
        sx={{
          textAlign: 'center',
          mb: 3,
          fontSize: { xs: '0.9rem', sm: '1rem' },
        }}
      >
        Enter your email address and we'll send you a link to reset your password.
      </Typography>
      
      {/* Security notice for blocked accounts */}
      <Collapse in={isBlocked}>
        <Alert 
          severity="warning" 
          icon={<Timer />}
          sx={{ mb: 3 }}
        >
          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
            Too Many Reset Attempts
          </Typography>
          <Typography variant="body2">
            Please wait {formatTime(blockTimeRemaining)} before trying again.
          </Typography>
        </Alert>
      </Collapse>
      
      {/* Enhanced error display */}
      <Collapse in={!!error && !isBlocked}>
        <Alert 
          severity="error" 
          icon={<ErrorIcon />}
          sx={{ mb: 3 }}
        >
          {error}
          {resetAttempts > 0 && (
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              Reset attempts: {resetAttempts}/3
            </Typography>
          )}
        </Alert>
      </Collapse>
      
      {/* Email field with enhanced validation */}
      <TextField
        {...register('email', {
          validate: validateEmail,
        })}
        fullWidth
        label="Email Address"
        type="email"
        autoComplete="email"
        autoFocus={!isMobile}
        error={!!errors.email}
        helperText={errors.email?.message || (touchedFields.email && !errors.email && emailValue ? '✓ Valid email' : '')}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Email color={errors.email ? 'error' : touchedFields.email && !errors.email && emailValue ? 'success' : 'action'} />
            </InputAdornment>
          ),
          endAdornment: touchedFields.email && !errors.email && emailValue && (
            <InputAdornment position="end">
              <CheckCircle color="success" fontSize="small" />
            </InputAdornment>
          ),
        }}
        sx={{ 
          mb: 3,
          '& .MuiOutlinedInput-root': {
            '&.Mui-focused': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderWidth: 2,
              },
            },
          },
        }}
      />
      
      {/* Send reset email button */}
      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={!isFormValid || isLoading}
        startIcon={
          isLoading ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            <Send />
          )
        }
        sx={{
          py: { xs: 1.2, sm: 1.5 },
          mb: 3,
          textTransform: 'none',
          fontSize: { xs: '1rem', sm: '1.1rem' },
          fontWeight: 'bold',
          borderRadius: 2,
          background: isFormValid && !isLoading 
            ? `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
            : undefined,
          '&:hover': {
            background: isFormValid && !isLoading 
              ? `linear-gradient(45deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`
              : undefined,
          },
          '&:disabled': {
            background: theme.palette.action.disabledBackground,
          },
        }}
      >
        {isLoading ? 'Sending...' : isBlocked ? 'Blocked' : 'Send Reset Link'}
      </Button>
      
      {/* Security notice */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
          <Security fontSize="small" />
          Reset links expire after 1 hour for your security
        </Typography>
      </Box>
    </Box>
  );
};

export default ForgotPassword;
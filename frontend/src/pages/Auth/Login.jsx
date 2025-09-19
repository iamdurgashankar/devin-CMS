import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Divider,
  CircularProgress,
  LinearProgress,
  Fade,
  Collapse,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Login as LoginIcon,
  CheckCircle,
  Error as ErrorIcon,
  Security,
} from '@mui/icons-material';
import { toast } from 'react-hot-toast';
import {
  loginUser,
  selectAuthLoading,
  selectAuthError,
  selectIsAuthenticated,
  clearError,
} from '../../store/slices/authSlice';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    // Initialize from localStorage if available
    return localStorage.getItem('rememberMe') === 'true';
  });
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimeRemaining, setBlockTimeRemaining] = useState(0);
  
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, touchedFields },
    watch,
    trigger,
    clearErrors,
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      email: localStorage.getItem('rememberedEmail') || '',
      password: '',
    },
  });
  
  const watchedFields = watch();
  const emailValue = watch('email');
  const passwordValue = watch('password');
  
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
  
  // Enhanced password validation
  const validatePassword = (password) => {
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    return true;
  };
  
  // Rate limiting logic
  useEffect(() => {
    const attempts = parseInt(localStorage.getItem('loginAttempts') || '0');
    const lastAttempt = parseInt(localStorage.getItem('lastLoginAttempt') || '0');
    const now = Date.now();
    
    // Reset attempts after 15 minutes
    if (now - lastAttempt > 15 * 60 * 1000) {
      localStorage.removeItem('loginAttempts');
      localStorage.removeItem('lastLoginAttempt');
      setLoginAttempts(0);
    } else {
      setLoginAttempts(attempts);
      
      // Block after 5 failed attempts
      if (attempts >= 5) {
        const blockTime = 15 * 60 * 1000; // 15 minutes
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
  
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);
  
  // Clear error when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);
  
  // Enhanced error handling
  useEffect(() => {
    if (error) {
      // Increment login attempts on error
      const attempts = loginAttempts + 1;
      setLoginAttempts(attempts);
      localStorage.setItem('loginAttempts', attempts.toString());
      localStorage.setItem('lastLoginAttempt', Date.now().toString());
      
      // Show appropriate error message
      let errorMessage = error;
      if (error.includes('Invalid credentials') || error.includes('User not found')) {
        errorMessage = 'Invalid email or password. Please check your credentials and try again.';
      } else if (error.includes('Account locked')) {
        errorMessage = 'Your account has been temporarily locked due to multiple failed login attempts.';
      } else if (error.includes('Network')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-center',
      });
    }
  }, [error, loginAttempts]);
  
  // Real-time validation triggers
  useEffect(() => {
    if (touchedFields.email && emailValue) {
      trigger('email');
    }
  }, [emailValue, touchedFields.email, trigger]);
  
  useEffect(() => {
    if (touchedFields.password && passwordValue) {
      trigger('password');
    }
  }, [passwordValue, touchedFields.password, trigger]);
  
  const onSubmit = async (data) => {
    if (isBlocked) {
      toast.error(`Too many failed attempts. Please wait ${Math.ceil(blockTimeRemaining / 60)} minutes.`);
      return;
    }
    
    try {
      // Clear any previous errors
      dispatch(clearError());
      
      const result = await dispatch(loginUser({
        email: data.email.toLowerCase().trim(),
        password: data.password,
        rememberMe,
      })).unwrap();
      
      // Success - reset login attempts
      localStorage.removeItem('loginAttempts');
      localStorage.removeItem('lastLoginAttempt');
      setLoginAttempts(0);
      
      // Handle remember me functionality
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('rememberedEmail', data.email.toLowerCase().trim());
      } else {
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('rememberedEmail');
      }
      
      toast.success('Welcome back! Login successful.', {
        duration: 3000,
        position: 'top-center',
      });
      
      // Redirect to intended page or dashboard
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (error) {
      // Error is handled by the error state and toast
      console.error('Login failed:', error);
    }
  };
  
  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  const handleRememberMeChange = (event) => {
    const checked = event.target.checked;
    setRememberMe(checked);
    localStorage.setItem('rememberMe', checked.toString());
  };
  
  const handleForgotPassword = () => {
    // Clear any errors when navigating to forgot password
    dispatch(clearError());
  };
  
  // Calculate form completion percentage for better UX
  const formCompletion = () => {
    let completed = 0;
    if (emailValue && !errors.email) completed += 50;
    if (passwordValue && !errors.password) completed += 50;
    return completed;
  };
  
  const isFormValid = isValid && emailValue && passwordValue && !isBlocked;
  
  return (
    <main role="main" aria-labelledby="page-title">
      <article className="login-container">
        <header className="login-header">
          <Typography
            id="page-title"
            variant={isMobile ? "h4" : "h3"}
            component="h1"
            gutterBottom
            sx={{
              textAlign: 'center',
              fontWeight: 'bold',
              mb: 1,
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Welcome Back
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
            Sign in to access your dashboard
          </Typography>
        </header>

        <section className="login-form-section" aria-labelledby="login-form-heading">
          <Typography
            id="login-form-heading"
            variant="h6"
            component="h2"
            className="sr-only"
          >
            Login Form
          </Typography>
          
          <Box 
            component="form" 
            onSubmit={handleSubmit(onSubmit)} 
            noValidate
            role="form"
            aria-labelledby="login-form-heading"
            sx={{
              width: '100%',
              maxWidth: { xs: '100%', sm: 400 },
              mx: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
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
                aria-label="Login progress"
              />
            </Fade>
            
            {/* Error and status messages section */}
            <section className="status-messages" aria-live="polite" aria-atomic="true">
              {/* Security notice for blocked accounts */}
              <Collapse in={isBlocked}>
                <Alert 
                  severity="warning" 
                  icon={<Security />}
                  sx={{ mb: 3 }}
                  role="alert"
                >
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    Account Temporarily Locked
                  </Typography>
                  <Typography variant="body2">
                    Too many failed login attempts. Please wait {Math.floor(blockTimeRemaining / 60)}:{(blockTimeRemaining % 60).toString().padStart(2, '0')} before trying again.
                  </Typography>
                </Alert>
              </Collapse>
              
              {/* Enhanced error display */}
              <Collapse in={!!error && !isBlocked}>
                <Alert 
                  severity="error" 
                  icon={<ErrorIcon />}
                  sx={{ mb: 3 }}
                  role="alert"
                  action={
                    <IconButton
                      aria-label="close error message"
                      color="inherit"
                      size="small"
                      onClick={() => dispatch(clearError())}
                    >
                      ×
                    </IconButton>
                  }
                >
                  {error}
                  {loginAttempts > 0 && (
                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                      Failed attempts: {loginAttempts}/5
                    </Typography>
                  )}
                </Alert>
              </Collapse>
            </section>
            
            {/* Form fields section */}
            <fieldset className="login-credentials" style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend className="sr-only">Login credentials</legend>
              
              {/* Email field with enhanced validation */}
              <section className="email-field">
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
              </section>
              
              {/* Password field with enhanced validation */}
              <section className="password-field">
                <TextField
                  {...register('password', {
                    validate: validatePassword,
                  })}
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  error={!!errors.password}
                  helperText={errors.password?.message || (touchedFields.password && !errors.password && passwordValue ? '✓ Password looks good' : '')}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color={errors.password ? 'error' : touchedFields.password && !errors.password && passwordValue ? 'success' : 'action'} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {touchedFields.password && !errors.password && passwordValue && (
                            <CheckCircle color="success" fontSize="small" />
                          )}
                          <IconButton
                            aria-label={showPassword ? "hide password" : "show password"}
                            onClick={handleTogglePasswordVisibility}
                            edge="end"
                            size={isMobile ? 'small' : 'medium'}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </Box>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ 
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      '&.Mui-focused': {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderWidth: 2,
                        },
                      },
                    },
                  }}
                />
              </section>
            </fieldset>
            
            {/* Form options section */}
            <section className="form-options">
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 3,
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: { xs: 2, sm: 0 },
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={handleRememberMeChange}
                      color="primary"
                      size={isMobile ? 'small' : 'medium'}
                      inputProps={{ 'aria-describedby': 'remember-me-description' }}
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                      Remember me for 30 days
                    </Typography>
                  }
                />
                <span id="remember-me-description" className="sr-only">
                  Keep me signed in for 30 days on this device
                </span>
                
                <Link
                  to="/forgot-password"
                  onClick={handleForgotPassword}
                  style={{
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <Typography
                    variant="body2"
                    color="primary"
                    sx={{
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 500,
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    Forgot password?
                  </Typography>
                </Link>
              </Box>
            </section>
            
            {/* Submit button section */}
            <section className="submit-section">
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
                    <LoginIcon />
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
                {isLoading ? 'Signing In...' : isBlocked ? 'Account Locked' : 'Sign In to Dashboard'}
              </Button>
            </section>
            
            {/* Form completion indicator */}
            {!isFormValid && (emailValue || passwordValue) && (
              <aside className="form-progress" aria-label="Form completion status">
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                    Form completion: {formCompletion()}%
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={formCompletion()} 
                    sx={{ height: 4, borderRadius: 2 }}
                    aria-label={`Form ${formCompletion()}% complete`}
                  />
                </Box>
              </aside>
            )}
            
            <Divider sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary">
                or
              </Typography>
            </Divider>
            
            {/* Registration link section */}
            <footer className="auth-footer">
              <nav aria-label="Authentication options">
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                    Don't have an account?{' '}
                    <Link
                      to="/register"
                      style={{
                        textDecoration: 'none',
                        color: 'inherit',
                      }}
                    >
                      <Typography
                        component="span"
                        variant="body2"
                        color="primary"
                        sx={{
                          fontWeight: 'bold',
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          '&:hover': {
                            textDecoration: 'underline',
                          },
                        }}
                      >
                        Sign up here
                      </Typography>
                    </Link>
                  </Typography>
                </Box>
              </nav>
              
              {/* Security notice */}
              <aside className="security-notice">
                <Box sx={{ mt: 3, textAlign: 'center' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                    <Security fontSize="small" />
                    Your connection is secure and encrypted
                  </Typography>
                </Box>
              </aside>
            </footer>
          </Box>
        </section>
      </article>
    </main>
  );
};

export default Login;
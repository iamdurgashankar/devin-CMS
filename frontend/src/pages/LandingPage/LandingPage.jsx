import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  IconButton,
  useTheme,
  useMediaQuery,
  Paper,
  Avatar,
} from '@mui/material';
import {
  Article,
  Pages,
  ShoppingCart,
  Dashboard,
  Security,
  Speed,
  CloudUpload,
  Palette,
  ArrowForward,
  Login,
  PersonAdd,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const HeroSection = styled(Box)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main}20 0%, ${theme.palette.secondary.main}20 100%)`,
  minHeight: '80vh',
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23000" fill-opacity="0.03"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
  },
}));

const FeatureCard = ({ icon, title, description }) => {
  const theme = useTheme();
  
  return (
    <Card
      sx={{
        height: '100%',
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          transform: 'translateY(-8px)',
          boxShadow: theme.shadows[8],
        },
      }}
    >
      <CardContent sx={{ textAlign: 'center', p: 4 }}>
        <Avatar
          sx={
            {
              bgcolor: theme.palette.primary.main,
              width: 64,
              height: 64,
              mx: 'auto',
              mb: 2,
            }
          }
        >
          {icon}
        </Avatar>
        <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const features = [
    {
      icon: <Article />,
      title: 'Content Management',
      description: 'Create, edit, and manage your content with our intuitive editor. Support for rich text, media, and SEO optimization.',
    },
    {
      icon: <Pages />,
      title: 'Visual Page Builder',
      description: 'Build stunning pages with our drag-and-drop visual editor powered by GrapesJS. No coding required.',
    },
    {
      icon: <ShoppingCart />,
      title: 'E-commerce Ready',
      description: 'Sell products online with built-in e-commerce features including inventory management and order processing.',
    },
    {
      icon: <Dashboard />,
      title: 'Analytics Dashboard',
      description: 'Track your website performance with comprehensive analytics and insights dashboard.',
    },
    {
      icon: <Security />,
      title: 'Secure & Reliable',
      description: 'Built with security in mind. Role-based access control and data protection out of the box.',
    },
    {
      icon: <Speed />,
      title: 'Fast Performance',
      description: 'Optimized for speed with modern technologies. Your website will load lightning fast.',
    },
  ];
  
  const handleGetStarted = () => {
    navigate('/register');
  };
  
  const handleLogin = () => {
    navigate('/login');
  };
  
  return (
    <Box>
      {/* Navigation */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: 'transparent' }}>
        <Toolbar>
          <Typography
            variant="h6"
            component="div"
            sx={{
              flexGrow: 1,
              fontWeight: 'bold',
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Devin CMS
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              color="inherit"
              onClick={handleLogin}
              startIcon={<Login />}
              sx={{ textTransform: 'none' }}
            >
              Login
            </Button>
            <Button
              variant="contained"
              onClick={handleGetStarted}
              startIcon={<PersonAdd />}
              sx={{
                textTransform: 'none',
                borderRadius: 2,
              }}
            >
              Get Started
            </Button>
          </Box>
        </Toolbar>
      </AppBar>
      
      {/* Hero Section */}
      <HeroSection>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant={isMobile ? 'h3' : 'h2'}
                component="h1"
                gutterBottom
                sx={{
                  fontWeight: 'bold',
                  background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Build Amazing Websites with Devin CMS
              </Typography>
              
              <Typography
                variant="h6"
                color="text.secondary"
                paragraph
                sx={{ mb: 4 }}
              >
                The modern content management system that empowers you to create, 
                manage, and scale your digital presence with ease. Built for developers, 
                designed for everyone.
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleGetStarted}
                  endIcon={<ArrowForward />}
                  sx={{
                    py: 1.5,
                    px: 4,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    borderRadius: 2,
                  }}
                >
                  Get Started Free
                </Button>
                
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleLogin}
                  sx={{
                    py: 1.5,
                    px: 4,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    borderRadius: 2,
                  }}
                >
                  Sign In
                </Button>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Paper
                elevation={8}
                sx={{
                  p: 4,
                  borderRadius: 4,
                  background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.grey[50]} 100%)`,
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  🚀 Key Features
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CloudUpload color="primary" />
                    <Typography variant="body1">Drag & Drop Page Builder</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Palette color="primary" />
                    <Typography variant="body1">Customizable Themes</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <ShoppingCart color="primary" />
                    <Typography variant="body1">E-commerce Integration</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Security color="primary" />
                    <Typography variant="body1">Advanced Security</Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </HeroSection>
      
      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography
            variant="h3"
            component="h2"
            gutterBottom
            sx={{ fontWeight: 'bold' }}
          >
            Everything You Need
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
            Powerful features to help you create, manage, and grow your digital presence
          </Typography>
        </Box>
        
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <FeatureCard {...feature} />
            </Grid>
          ))}
        </Grid>
      </Container>
      
      {/* CTA Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          color: 'white',
          py: 8,
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ textAlign: 'center' }}>
            <Typography
              variant="h3"
              component="h2"
              gutterBottom
              sx={{ fontWeight: 'bold' }}
            >
              Ready to Get Started?
            </Typography>
            <Typography variant="h6" paragraph sx={{ mb: 4, opacity: 0.9 }}>
              Join thousands of users who trust Devin CMS to power their websites. 
              Start building your dream website today.
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleGetStarted}
                sx={{
                  bgcolor: 'white',
                  color: theme.palette.primary.main,
                  py: 1.5,
                  px: 4,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  borderRadius: 2,
                  '&:hover': {
                    bgcolor: theme.palette.grey[100],
                  },
                }}
                endIcon={<ArrowForward />}
              >
                Start Free Trial
              </Button>
              
              <Button
                variant="outlined"
                size="large"
                onClick={handleLogin}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  py: 1.5,
                  px: 4,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  borderRadius: 2,
                  '&:hover': {
                    borderColor: 'white',
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                  },
                }}
              >
                Sign In
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
      
      {/* Footer */}
      <Box
        sx={{
          bgcolor: theme.palette.grey[900],
          color: 'white',
          py: 4,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Typography
                variant="h6"
                gutterBottom
                sx={{
                  fontWeight: 'bold',
                  background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Devin CMS
              </Typography>
              <Typography variant="body2" color="grey.400">
                The modern content management system for the modern web. 
                Build faster, scale easier, and manage better.
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                <Typography variant="body2" color="grey.400">
                  © 2024 Devin CMS. All rights reserved.
                </Typography>
                <Box sx={{ mt: 1, display: 'flex', gap: 2, justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
                  <Typography variant="body2" color="grey.400" sx={{ cursor: 'pointer', '&:hover': { color: 'white' } }}>
                    Privacy Policy
                  </Typography>
                  <Typography variant="body2" color="grey.400" sx={{ cursor: 'pointer', '&:hover': { color: 'white' } }}>
                    Terms of Service
                  </Typography>
                  <Typography variant="body2" color="grey.400" sx={{ cursor: 'pointer', '&:hover': { color: 'white' } }}>
                    Support
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
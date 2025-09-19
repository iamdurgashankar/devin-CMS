const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testLogin() {
  try {
    console.log('Testing admin login with credentials: admin@cms.com / Admin123!');
    
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@cms.com',
      password: 'Admin123!'
    });
    
    console.log('Login successful!');
    console.log('Response:', {
      success: loginResponse.data.success,
      user: loginResponse.data.data?.user,
      hasTokens: !!loginResponse.data.data?.tokens
    });
    
    // Test accessing protected route
    const token = loginResponse.data.data?.tokens?.accessToken;
    const profileResponse = await axios.get(`${API_BASE_URL}/auth/profile`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('Profile access successful!');
    console.log('User profile:', profileResponse.data.user);
    
  } catch (error) {
    console.error('Login test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testLogin();
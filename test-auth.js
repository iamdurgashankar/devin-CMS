const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testAuth() {
  try {
    console.log('Testing CMS Authentication API...');
    
    // Test registration
    console.log('\n1. Testing user registration...');
    const registerData = {
      firstName: 'Test',
      lastName: 'User',
      email: `test${Date.now()}@example.com`,
      password: 'Password123!',
      confirmPassword: 'Password123!'
    };
    
    const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, registerData);
    console.log('Registration successful:', registerResponse.data);
    
    // Test login
    console.log('\n2. Testing user login...');
    const loginData = {
      email: registerData.email,
      password: 'Password123!'
    };
    
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, loginData);
    console.log('Login successful:', loginResponse.data);
    
    const token = loginResponse.data.data.tokens.accessToken;
    
    // Test profile access
    console.log('\n3. Testing profile access...');
    const profileResponse = await axios.get(`${API_BASE_URL}/auth/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    console.log('Profile access successful:', profileResponse.data);
    
    console.log('\n✅ All authentication tests passed!');
    
  } catch (error) {
    console.error('❌ Authentication test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testAuth();
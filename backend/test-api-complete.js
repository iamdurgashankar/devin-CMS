const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

// Test data
const testUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  password: 'TestPassword123!',
  role: 'admin'
};

let authToken = null;

async function testAPI() {
  try {
    console.log('🚀 Starting API Tests...');
    
    // Test 1: Health Check
    console.log('\n1. Testing Health Check...');
    const healthResponse = await axios.get(`${API_BASE}/../health`);
    console.log('✅ Health Check:', healthResponse.data);
    
    // Test 2: Register User
    console.log('\n2. Testing User Registration...');
    try {
      const registerResponse = await axios.post(`${API_BASE}/auth/register`, testUser);
      console.log('✅ Registration successful:', registerResponse.data.message);
      authToken = registerResponse.data.token;
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
        console.log('ℹ️  User already exists, proceeding to login...');
      } else {
        throw error;
      }
    }
    
    // Test 3: Login User (if registration failed)
    if (!authToken) {
      console.log('\n3. Testing User Login...');
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: testUser.email,
        password: testUser.password
      });
      console.log('✅ Login successful:', loginResponse.data.message);
      authToken = loginResponse.data.token;
    }
    
    // Set up axios with auth token
    const authAxios = axios.create({
      baseURL: API_BASE,
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    // Test 4: Get User Profile
    console.log('\n4. Testing User Profile...');
    const profileResponse = await authAxios.get('/auth/profile');
    console.log('✅ Profile retrieved:', profileResponse.data.user.email);
    
    // Test 5: Dashboard Stats
    console.log('\n5. Testing Dashboard Stats...');
    const statsResponse = await authAxios.get('/dashboard/stats');
    console.log('✅ Dashboard Stats:', statsResponse.data.data);
    
    // Test 6: Recent Posts
    console.log('\n6. Testing Recent Posts...');
    const postsResponse = await authAxios.get('/dashboard/recent-posts');
    console.log('✅ Recent Posts:', postsResponse.data.data.length, 'posts found');
    
    // Test 7: Recent Orders
    console.log('\n7. Testing Recent Orders...');
    const ordersResponse = await authAxios.get('/dashboard/recent-orders');
    console.log('✅ Recent Orders:', ordersResponse.data.data.length, 'orders found');
    
    // Test 8: Product Stats
    console.log('\n8. Testing Product Stats...');
    const productStatsResponse = await authAxios.get('/dashboard/product-stats');
    console.log('✅ Product Stats:', productStatsResponse.data.data);
    
    // Test 9: Posts API
    console.log('\n9. Testing Posts API...');
    const allPostsResponse = await authAxios.get('/posts');
    console.log('✅ Posts API:', allPostsResponse.data.data.length, 'posts found');
    
    // Test 10: Products API
    console.log('\n10. Testing Products API...');
    const allProductsResponse = await authAxios.get('/products');
    console.log('✅ Products API:', allProductsResponse.data.data.length, 'products found');
    
    console.log('\n🎉 All API tests completed successfully!');
    
  } catch (error) {
    console.error('❌ API Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
    process.exit(1);
  }
}

testAPI();
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function testCMSFeatures() {
  try {
    console.log('Testing CMS Features...');
    
    // First login to get token
    console.log('\n1. Logging in as admin...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@cms.com',
      password: 'Admin123!'
    });
    
    const token = loginResponse.data.data?.tokens?.accessToken;
    if (!token) {
      throw new Error('No access token received');
    }
    
    const headers = {
      Authorization: `Bearer ${token}`
    };
    
    // Test Posts
    console.log('\n2. Testing Posts API...');
    const postsResponse = await axios.get(`${API_BASE_URL}/posts`, { headers });
    console.log(`✓ Posts: Found ${postsResponse.data.data?.posts?.length || 0} posts`);
    
    // Test Categories
    console.log('\n3. Testing Categories API...');
    const categoriesResponse = await axios.get(`${API_BASE_URL}/categories`, { headers });
    console.log(`✓ Categories: Found ${categoriesResponse.data.data?.categories?.length || 0} categories`);
    
    // Test Products
    console.log('\n4. Testing Products API...');
    const productsResponse = await axios.get(`${API_BASE_URL}/products`, { headers });
    console.log(`✓ Products: Found ${productsResponse.data.data?.products?.length || 0} products`);
    
    // Test Pages
    console.log('\n5. Testing Pages API...');
    const pagesResponse = await axios.get(`${API_BASE_URL}/pages`, { headers });
    console.log(`✓ Pages: Found ${pagesResponse.data.data?.pages?.length || 0} pages`);
    
    console.log('\n✅ All CMS features are accessible!');
    
  } catch (error) {
    console.error('❌ CMS Features test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testCMSFeatures();
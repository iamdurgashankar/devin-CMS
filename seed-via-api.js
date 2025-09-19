const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

async function seedViaAPI() {
  try {
    console.log('Seeding data via API...');
    
    // First register admin user
    console.log('\n1. Registering admin user...');
    try {
      await axios.post(`${API_BASE_URL}/auth/register`, {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@cms.com',
        password: 'Admin123!',
        role: 'admin'
      });
      console.log('✓ Admin user registered');
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
        console.log('- Admin user already exists');
      } else {
        throw error;
      }
    }
    
    // Login to get admin token
    console.log('\n2. Logging in as admin...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'admin@cms.com',
      password: 'Admin123!'
    });
    
    const token = loginResponse.data.data?.tokens?.accessToken;
    if (!token) {
      throw new Error('No access token received');
    }
    
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    // Create Categories
    console.log('\n3. Creating categories...');
    const categories = [
      { name: 'Technology', description: 'Tech-related content', slug: 'technology' },
      { name: 'Business', description: 'Business and entrepreneurship', slug: 'business' },
      { name: 'Lifestyle', description: 'Lifestyle and personal development', slug: 'lifestyle' }
    ];
    
    const createdCategories = [];
    for (const category of categories) {
      try {
        const response = await axios.post(`${API_BASE_URL}/categories`, category, { headers });
        createdCategories.push(response.data.data.category);
        console.log(`✓ Created category: ${category.name}`);
      } catch (error) {
        console.log(`- Category ${category.name} might already exist`);
      }
    }
    
    // Create Posts
    console.log('\n4. Creating posts...');
    const posts = [
      {
        title: 'Welcome to Our CMS',
        content: 'This is a sample blog post to demonstrate the CMS functionality.',
        excerpt: 'A sample blog post for testing.',
        status: 'published',
        categories: createdCategories.length > 0 ? [createdCategories[0]._id] : []
      },
      {
        title: 'Getting Started Guide',
        content: 'Learn how to use this powerful CMS platform.',
        excerpt: 'A comprehensive guide to get you started.',
        status: 'published',
        categories: createdCategories.length > 1 ? [createdCategories[1]._id] : []
      }
    ];
    
    for (const post of posts) {
      try {
        await axios.post(`${API_BASE_URL}/posts`, post, { headers });
        console.log(`✓ Created post: ${post.title}`);
      } catch (error) {
        console.log(`- Post ${post.title} creation failed:`, error.response?.data?.message || error.message);
      }
    }
    
    // Create Products
    console.log('\n5. Creating products...');
    const products = [
      {
        name: 'Premium Theme',
        description: 'A beautiful premium theme for your website.',
        price: 49.99,
        sku: 'THEME-001',
        status: 'active',
        inventory: { quantity: 100, trackQuantity: true }
      },
      {
        name: 'Pro Plugin',
        description: 'Advanced functionality plugin.',
        price: 29.99,
        sku: 'PLUGIN-001',
        status: 'active',
        inventory: { quantity: 50, trackQuantity: true }
      }
    ];
    
    for (const product of products) {
      try {
        await axios.post(`${API_BASE_URL}/products`, product, { headers });
        console.log(`✓ Created product: ${product.name}`);
      } catch (error) {
        console.log(`- Product ${product.name} creation failed:`, error.response?.data?.message || error.message);
      }
    }
    
    console.log('\n✅ Data seeded successfully via API!');
    
  } catch (error) {
    console.error('❌ API seeding failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

seedViaAPI();
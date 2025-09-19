import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Post from '../models/Post.js';
import Product from '../models/Product.js';
import Page from '../models/Page.js';

// Sample data for seeding
const sampleUsers = [
  {
    email: 'admin@cms.com',
    password: 'Admin123!',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    isActive: true,
    isEmailVerified: true
  },
  {
    email: 'editor@example.com',
    password: 'editor123',
    firstName: 'Editor',
    lastName: 'User',
    role: 'editor',
    isActive: true,
    isEmailVerified: true
  },
  {
    email: 'subscriber@example.com',
    password: 'subscriber123',
    firstName: 'John',
    lastName: 'Doe',
    role: 'subscriber',
    isActive: true,
    isEmailVerified: true
  }
];

const sampleCategories = [
  {
    name: 'Technology',
    slug: 'technology',
    description: 'Latest technology news and updates',
    type: 'post'
  },
  {
    name: 'Business',
    slug: 'business',
    description: 'Business insights and strategies',
    type: 'post'
  }
];

export const seedInMemoryDatabase = async () => {
  try {
    // Check if data already exists
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log('Database already seeded, skipping...');
      return;
    }

    console.log('Seeding in-memory database...');

    // Create users
    const users = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      users.push(user);
    }
    console.log(`Created ${users.length} users`);

    // Create categories
    const categories = [];
    for (const categoryData of sampleCategories) {
      const category = new Category(categoryData);
      await category.save();
      categories.push(category);
    }
    console.log(`Created ${categories.length} categories`);

    console.log('=== Sample Login Credentials ===');
    console.log('Admin: admin@cms.com / Admin123!');
    console.log('Editor: editor@example.com / editor123');
    console.log('Customer: subscriber@example.com / subscriber123');

  } catch (error) {
    console.error('Error seeding in-memory database:', error);
    throw error;
  }
};
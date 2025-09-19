import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Page from '../models/Page.js';

dotenv.config();

let mongod = null;

// Sample data
const sampleUsers = [
  {
    username: 'admin',
    email: 'admin@cms.com',
    password: 'Admin123!',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    isActive: true
  },
  {
    username: 'editor',
    email: 'editor@example.com',
    password: 'editor123',
    firstName: 'Editor',
    lastName: 'User',
    role: 'editor',
    isActive: true
  },
  {
    username: 'subscriber',
    email: 'subscriber@example.com',
    password: 'subscriber123',
    firstName: 'John',
    lastName: 'Doe',
    role: 'subscriber',
    isActive: true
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
  },
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Electronic products and gadgets',
    type: 'product'
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    description: 'Fashion and clothing items',
    type: 'product'
  }
];

const samplePosts = [
  {
    title: 'Getting Started with React',
    slug: 'getting-started-with-react',
    content: 'React is a popular JavaScript library for building user interfaces. In this comprehensive guide, we\'ll explore the fundamentals of React and how to get started with your first React application.',
    excerpt: 'Learn the basics of React and start building modern web applications.',
    status: 'published',
    featured: true,
    tags: ['react', 'javascript', 'web-development']
  },
  {
    title: 'The Future of Web Development',
    slug: 'future-of-web-development',
    content: 'Web development is constantly evolving. From new frameworks to emerging technologies, the landscape continues to change rapidly. Let\'s explore what the future holds for web developers.',
    excerpt: 'Exploring emerging trends and technologies in web development.',
    status: 'published',
    featured: false,
    tags: ['web-development', 'technology', 'trends']
  },
  {
    title: 'Building Scalable Applications',
    slug: 'building-scalable-applications',
    content: 'Scalability is crucial for modern applications. This article covers best practices, architectural patterns, and tools for building applications that can handle growth.',
    excerpt: 'Best practices for creating applications that scale.',
    status: 'published',
    featured: true,
    tags: ['scalability', 'architecture', 'best-practices']
  }
];

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    slug: 'wireless-bluetooth-headphones',
    sku: 'WBH-001',
    description: 'Premium quality wireless headphones with noise cancellation and long battery life. Perfect for music lovers and professionals.',
    shortDescription: 'Premium wireless headphones with noise cancellation',
    price: {
      regular: 199.99,
      sale: 149.99
    },
    inventory: {
      quantity: 50,
      trackQuantity: true
    },
    status: 'active',
    visibility: 'public',
    featured: true,
    tags: ['electronics', 'audio', 'wireless']
  },
  {
    name: 'Smart Fitness Watch',
    slug: 'smart-fitness-watch',
    sku: 'SFW-002',
    description: 'Advanced fitness tracking watch with heart rate monitoring, GPS, and smartphone connectivity. Track your workouts and stay connected.',
    shortDescription: 'Advanced fitness tracking with heart rate and GPS',
    price: {
      regular: 299.99,
      sale: 249.99
    },
    inventory: {
      quantity: 30,
      trackQuantity: true
    },
    status: 'active',
    visibility: 'public',
    featured: true,
    tags: ['electronics', 'fitness', 'smartwatch']
  },
  {
    name: 'Organic Cotton T-Shirt',
    slug: 'organic-cotton-t-shirt',
    sku: 'OCT-003',
    description: 'Comfortable and sustainable organic cotton t-shirt. Available in multiple colors and sizes. Perfect for everyday wear.',
    shortDescription: 'Comfortable organic cotton t-shirt',
    price: {
      regular: 29.99
    },
    inventory: {
      quantity: 100,
      trackQuantity: true
    },
    status: 'active',
    visibility: 'public',
    featured: false,
    tags: ['clothing', 'organic', 'sustainable']
  }
];

const samplePages = [
  {
    title: 'About Us',
    slug: 'about-us',
    content: 'Welcome to our company! We are dedicated to providing high-quality products and exceptional customer service. Our team has years of experience in the industry.',
    status: 'published',
    template: 'default'
  },
  {
    title: 'Contact Us',
    slug: 'contact-us',
    content: 'Get in touch with us! We\'d love to hear from you. You can reach us by email, phone, or visit our office during business hours.',
    status: 'published',
    template: 'default'
  }
];

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    
    let mongoUri = process.env.MONGODB_URI;
    
    // Try local MongoDB first, fallback to in-memory
    if (!mongoUri || mongoUri === 'mongodb://localhost:27017/devin-cms') {
      try {
        await mongoose.connect('mongodb://localhost:27017/devin-cms', {
          useNewUrlParser: true,
          useUnifiedTopology: true,
          serverSelectionTimeoutMS: 3000,
        });
        console.log('Connected to local MongoDB');
      } catch (localError) {
        console.log('Local MongoDB not available, using in-memory database...');
        
        mongod = await MongoMemoryServer.create({
          instance: {
            dbName: 'devin-cms',
          },
        });
        mongoUri = mongod.getUri();
        
        await mongoose.connect(mongoUri, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        console.log('Connected to in-memory MongoDB');
      }
    } else {
      await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('Connected to MongoDB');
    }
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Post.deleteMany({});
    await Product.deleteMany({});
    await Page.deleteMany({});

    // Create users
    console.log('Creating users...');
    const users = [];
    for (const userData of sampleUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      users.push(user);
    }
    console.log(`Created ${users.length} users`);

    // Create categories
    console.log('Creating categories...');
    const categories = [];
    for (const categoryData of sampleCategories) {
      const category = new Category(categoryData);
      await category.save();
      categories.push(category);
    }
    console.log(`Created ${categories.length} categories`);

    // Create posts
    console.log('Creating posts...');
    const posts = [];
    const techCategory = categories.find(c => c.slug === 'technology');
    const adminUser = users.find(u => u.role === 'admin');
    
    for (const postData of samplePosts) {
      const post = new Post({
        ...postData,
        author: adminUser._id,
        category: techCategory._id
      });
      await post.save();
      posts.push(post);
    }
    console.log(`Created ${posts.length} posts`);

    // Create products
    console.log('Creating products...');
    const products = [];
    const electronicsCategory = categories.find(c => c.slug === 'electronics');
    const clothingCategory = categories.find(c => c.slug === 'clothing');
    
    for (const productData of sampleProducts) {
      const category = productData.tags.includes('electronics') ? electronicsCategory : clothingCategory;
      const product = new Product({
        ...productData,
        category: category._id
      });
      await product.save();
      products.push(product);
    }
    console.log(`Created ${products.length} products`);

    // Create pages
    console.log('Creating pages...');
    const pages = [];
    for (const pageData of samplePages) {
      const page = new Page({
        ...pageData,
        author: adminUser._id
      });
      await page.save();
      pages.push(page);
    }
    console.log(`Created ${pages.length} pages`);

    console.log('\n=== Seed Data Summary ===');
    console.log(`Users: ${users.length}`);
    console.log(`Categories: ${categories.length}`);
    console.log(`Posts: ${posts.length}`);
    console.log(`Products: ${products.length}`);
    console.log(`Pages: ${pages.length}`);
    console.log('\n=== Sample Login Credentials ===');
    console.log('Admin: admin@cms.com / Admin123!');
    console.log('Editor: editor@example.com / editor123');
    console.log('Customer: subscriber@example.com / subscriber123');
    console.log('✅ Database seeded successfully!');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
}

// Run the seed function
seedDatabase();
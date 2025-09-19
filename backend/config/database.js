import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { seedInMemoryDatabase } from '../utils/seedHelper.js';

dotenv.config();

let mongod = null;

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;
    
    // If no MongoDB URI is provided or connection fails, use in-memory database
    if (!mongoUri || mongoUri === 'mongodb://localhost:27017/devin-cms') {
      try {
        // Try to connect to local MongoDB first
        const conn = await mongoose.connect('mongodb://localhost:27017/devin-cms', {
          useNewUrlParser: true,
          useUnifiedTopology: true,
          serverSelectionTimeoutMS: 3000, // Timeout after 3s instead of 30s
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        mongoUri = 'mongodb://localhost:27017/devin-cms';
      } catch (localError) {
        console.log('Local MongoDB not available, starting in-memory database...');
        
        // Start in-memory MongoDB server
        mongod = await MongoMemoryServer.create({
          instance: {
            dbName: 'devin-cms',
          },
        });
        mongoUri = mongod.getUri();
        
        const conn = await mongoose.connect(mongoUri, {
          useNewUrlParser: true,
          useUnifiedTopology: true,
        });
        console.log(`In-Memory MongoDB Connected: ${conn.connection.host}`);
        
        // Seed the in-memory database with initial data
        await seedInMemoryDatabase();
        console.log('In-memory database seeded with initial data');
      }
    } else {
      const conn = await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    }
    
    // Set up connection event listeners
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      if (mongod) {
        await mongod.stop();
      }
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

export default connectDB;
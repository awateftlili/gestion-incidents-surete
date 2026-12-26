import mongoose from 'mongoose';
import { config } from '../config.js';

export const connectMongo = async () => {
  if (!config.mongoUri) {
    throw new Error('MONGO_URI is missing in environment variables');
  }
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');
};

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './models/User.js';

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    const username = 'admin';
    const password = '1234'; // change this

    const existing = await User.findOne({ username });
    if (existing) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const user = new User({ username });
    await user.setPassword(password);
    await user.save();

    console.log('Admin user created');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

createAdmin();

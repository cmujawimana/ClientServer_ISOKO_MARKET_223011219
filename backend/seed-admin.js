require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/isoko-marketplace');

    const existing = await User.findOne({ email: 'admin@isoko.local' });
    if (existing) {
      console.log('Admin already exists:', existing.email);
      process.exit(0);
    }

    const admin = await User.create({
      email: 'admin@isoko.local',
      password: 'Admin123!',
      full_name: 'Admin User',
      role: 'admin',
    });

    console.log('Created admin:', admin.email, '| role:', admin.role);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();

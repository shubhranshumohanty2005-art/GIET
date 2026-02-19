#!/usr/bin/env node

/**
 * Promote an existing user to admin role.
 * Usage: node scripts/seed-admin.js <email>
 */

const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in .env.local');
  process.exit(1);
}

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/seed-admin.js <email>');
  process.exit(1);
}

async function promoteToAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const userCollection = mongoose.connection.collection('users');
    const user = await userCollection.findOne({ email: email.toLowerCase() });

    if (!user) {
      console.error(`❌ No user found with email: ${email}`);
      process.exit(1);
    }

    if (user.role === 'admin') {
      console.log(`ℹ️  ${email} is already an admin.`);
      process.exit(0);
    }

    await userCollection.updateOne(
      { _id: user._id },
      { $set: { role: 'admin' } }
    );

    console.log(`✅ Successfully promoted ${email} to admin!`);
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

promoteToAdmin();

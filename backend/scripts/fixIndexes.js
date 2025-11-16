const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI;

async function fixIndexes() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();

    // Find the users collection
    const usersCollection = collections.find(c => c.name === 'users');
    
    if (usersCollection) {
      const collection = db.collection('users');
      
      // Get all indexes
      const indexes = await collection.indexes();
      console.log('Current indexes:', indexes);

      // Drop the username index if it exists
      try {
        await collection.dropIndex('username_1');
        console.log('✅ Dropped username_1 index');
      } catch (err) {
        if (err.code === 27 || err.codeName === 'IndexNotFound') {
          console.log('ℹ️  username_1 index does not exist');
        } else {
          console.error('Error dropping index:', err);
        }
      }

      // Ensure email index exists
      try {
        await collection.createIndex({ email: 1 }, { unique: true });
        console.log('✅ Created/verified email_1 index');
      } catch (err) {
        console.error('Error creating email index:', err);
      }

      // Show final indexes
      const finalIndexes = await collection.indexes();
      console.log('Final indexes:', finalIndexes);
    }

    await mongoose.connection.close();
    console.log('✅ Index fix completed');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing indexes:', error);
    process.exit(1);
  }
}

fixIndexes();


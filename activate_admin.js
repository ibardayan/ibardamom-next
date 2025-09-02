const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'ibardamom_db';

async function activateAdmin() {
  let client;
  
  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    
    const db = client.db(DB_NAME);
    
    // Update admin account status to active
    const result = await db.collection('users').updateOne(
      { email: 'ibardamom@gmail.com' },
      { 
        $set: { 
          status: 'active',
          updatedAt: new Date().toISOString()
        }
      }
    );
    
    if (result.matchedCount > 0) {
      console.log('✅ Admin account activated successfully');
      
      // Verify the update
      const admin = await db.collection('users').findOne({ email: 'ibardamom@gmail.com' });
      console.log('Admin account status:', admin?.status);
    } else {
      console.log('❌ Admin account not found with email: ibardamom@gmail.com');
    }
  } catch (error) {
    console.error('Error activating admin:', error);
  } finally {
    if (client) {
      await client.close();
    }
  }
}

activateAdmin();
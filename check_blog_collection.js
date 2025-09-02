const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

async function checkBlogCollection() {
  let client;
  
  try {
    console.log('🔍 Connecting to MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    
    const db = client.db(DB_NAME);
    
    // List all collections
    console.log('\n📊 Available collections:');
    const collections = await db.listCollections().toArray();
    collections.forEach(col => console.log(`  - ${col.name}`));
    
    // Try different possible collection names for blog
    const possibleNames = ['blog', 'blogs', 'posts', 'blogPosts'];
    
    for (const name of possibleNames) {
      try {
        const collection = db.collection(name);
        const count = await collection.countDocuments();
        console.log(`\n${name} collection: ${count} documents`);
        
        if (count > 0) {
          const sample = await collection.findOne();
          console.log(`Sample document keys:`, Object.keys(sample));
          console.log(`Sample title:`, sample.title);
        }
      } catch (error) {
        console.log(`${name} collection: Not accessible`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (client) {
      await client.close();
    }
  }
}

checkBlogCollection();
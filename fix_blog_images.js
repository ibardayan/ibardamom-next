const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Mapping of blog titles to new web-compatible image URLs
const imageUpdates = {
  "Agua para bebés y niños pequeños": "https://images.unsplash.com/photo-1535571393765-ea44927160be?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwZmVlZGluZ3xlbnwwfHx8d2hpdGV8MTc1Njc0ODkxNXww&ixlib=rb-4.1.0&q=85",
  "¿Los bebés pueden consumir sal?": "https://images.unsplash.com/photo-1582045559104-e176d91c6dbf?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHxiYWJ5JTIwZmVlZGluZ3xlbnwwfHx8d2hpdGV8MTc1Njc0ODkxNXww&ixlib=rb-4.1.0&q=85",
  "Señales de preparación para iniciar la alimentación complementaria": "https://images.unsplash.com/photo-1614630536429-74e43f302c31?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwxfHxzb2xpZCUyMGZvb2RzfGVufDB8fHx3aGl0ZXwxNzU2NzQ4OTIzfDA&ixlib=rb-4.1.0&q=85",
  "Métodos para introducir alimentos sólidos": "https://images.unsplash.com/photo-1662714208483-3480ccd2de39?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHw0fHxzb2xpZCUyMGZvb2RzfGVufDB8fHx3aGl0ZXwxNzU2NzQ4OTIzfDA&ixlib=rb-4.1.0&q=85"
};

async function updateBlogImages() {
  let client;
  
  try {
    console.log('🔍 Connecting to MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    
    const db = client.db(DB_NAME);
    const blogCollection = db.collection('blog_posts');
    
    console.log('📊 Fetching blog posts to update...');
    
    let updatedCount = 0;
    
    for (const [title, newImageUrl] of Object.entries(imageUpdates)) {
      console.log(`\n🔧 Updating image for: "${title}"`);
      
      // Find the blog post by title
      const post = await blogCollection.findOne({ title: title });
      
      if (!post) {
        console.log(`❌ Post not found: "${title}"`);
        continue;
      }
      
      console.log(`📸 Old image: ${post.featuredImage}`);
      console.log(`✨ New image: ${newImageUrl}`);
      
      // Update the featuredImage field
      const result = await blogCollection.updateOne(
        { _id: post._id },
        { 
          $set: { 
            featuredImage: newImageUrl,
            updatedAt: new Date()
          } 
        }
      );
      
      if (result.modifiedCount > 0) {
        updatedCount++;
        console.log(`✅ Updated image for: "${title}"`);
      } else {
        console.log(`❌ Failed to update: "${title}"`);
      }
    }
    
    console.log(`\n🎉 Image update completed!`);
    console.log(`📊 Total posts updated: ${updatedCount}/${Object.keys(imageUpdates).length}`);
    
    // Verify the updates
    console.log('\n🔍 Verifying updates...');
    const updatedPosts = await blogCollection.find({}).toArray();
    
    for (const post of updatedPosts) {
      if (imageUpdates[post.title]) {
        const isUpdated = post.featuredImage === imageUpdates[post.title];
        console.log(`${isUpdated ? '✅' : '❌'} ${post.title}: ${isUpdated ? 'UPDATED' : 'NOT UPDATED'}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error updating blog images:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Run the update
updateBlogImages();
const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Las imágenes originales que yo cambié incorrectamente
const originalImages = {
  "Señales de preparación para iniciar la alimentación complementaria": "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/qq3q9tqs_IMG_1029.HEIC",
  "Métodos para introducir alimentos sólidos": "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/prfe1i56_IMG_1043.HEIC"
};

async function restoreRemainingImages() {
  let client;
  
  try {
    console.log('🔍 Connecting to MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    
    const db = client.db(DB_NAME);
    const blogCollection = db.collection('blog_posts');
    
    console.log('📊 Restoring remaining original images...');
    
    let updatedCount = 0;
    
    for (const [title, originalImageUrl] of Object.entries(originalImages)) {
      console.log(`\n🔧 Restoring: "${title}"`);
      console.log(`✨ Original image: ${originalImageUrl}`);
      
      const result = await blogCollection.updateOne(
        { title: title },
        { 
          $set: { 
            featuredImage: originalImageUrl,
            updatedAt: new Date()
          } 
        }
      );
      
      if (result.modifiedCount > 0) {
        updatedCount++;
        console.log(`✅ Restored original image for: "${title}"`);
      } else {
        console.log(`❌ Failed to update: "${title}"`);
      }
    }
    
    console.log(`\n🎉 Restoration completed!`);
    console.log(`📊 Total remaining images restored: ${updatedCount}`);
    
    // Final verification
    console.log('\n🔍 Final verification of all images...');
    const allPosts = await blogCollection.find({}).toArray();
    
    for (const post of allPosts) {
      const isCloudinary = post.featuredImage && post.featuredImage.includes('cloudinary.com');
      const isCustomerAssets = post.featuredImage && post.featuredImage.includes('customer-assets.emergentagent.com');
      const isWrongUnsplash = post.featuredImage && post.featuredImage.includes('images.unsplash.com');
      
      if (isWrongUnsplash) {
        console.log(`❌ STILL WRONG: ${post.title}: ${post.featuredImage}`);
      } else {
        console.log(`✅ CORRECT: ${post.title}: ${post.featuredImage}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Database connection closed');
    }
  }
}

restoreRemainingImages();
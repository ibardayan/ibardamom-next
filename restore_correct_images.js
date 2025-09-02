const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

async function restoreCorrectImages() {
  let client;
  
  try {
    console.log('🔍 Connecting to MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    
    const db = client.db(DB_NAME);
    const blogCollection = db.collection('blog_posts');
    
    console.log('📊 Fetching blog posts...');
    const posts = await blogCollection.find({}).toArray();
    
    let updatedCount = 0;
    
    for (const post of posts) {
      console.log(`\n🔧 Processing: "${post.title}"`);
      console.log(`📸 Current featuredImage: ${post.featuredImage}`);
      console.log(`🗂️  Available images array:`, post.images);
      
      let correctImage = null;
      
      // Logic to determine the correct image
      if (post.images && post.images.length > 0) {
        // Use the first image from the images array (Cloudinary images)
        correctImage = post.images[0];
        console.log(`✨ Using image from images array: ${correctImage}`);
      } else if (post.featuredImage && post.featuredImage.includes('customer-assets.emergentagent.com')) {
        // Keep the original customer-assets image (these are the real original images)
        correctImage = post.featuredImage;
        console.log(`✨ Keeping original customer-assets image: ${correctImage}`);
      } else {
        console.log(`⚠️  No suitable image found for this post`);
        continue;
      }
      
      // Update only if the featuredImage is wrong (i.e., it's one of the Unsplash images I incorrectly added)
      if (post.featuredImage && post.featuredImage.includes('images.unsplash.com')) {
        console.log(`🔄 Restoring correct image...`);
        
        const result = await blogCollection.updateOne(
          { _id: post._id },
          { 
            $set: { 
              featuredImage: correctImage,
              updatedAt: new Date()
            } 
          }
        );
        
        if (result.modifiedCount > 0) {
          updatedCount++;
          console.log(`✅ Restored image for: "${post.title}"`);
        }
      } else {
        console.log(`✅ Image already correct for: "${post.title}"`);
      }
    }
    
    console.log(`\n🎉 Image restoration completed!`);
    console.log(`📊 Total posts updated: ${updatedCount}`);
    
    // Verify the updates
    console.log('\n🔍 Verifying restored images...');
    const updatedPosts = await blogCollection.find({}).toArray();
    
    for (const post of updatedPosts) {
      const isCloudinary = post.featuredImage && post.featuredImage.includes('cloudinary.com');
      const isCustomerAssets = post.featuredImage && post.featuredImage.includes('customer-assets.emergentagent.com');
      const isCorrect = isCloudinary || isCustomerAssets;
      
      console.log(`${isCorrect ? '✅' : '❌'} ${post.title}: ${post.featuredImage}`);
    }
    
  } catch (error) {
    console.error('❌ Error restoring images:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Run the restoration
restoreCorrectImages();
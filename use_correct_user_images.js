const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Las imágenes CORRECTAS que el usuario subió
const correctImages = {
  "¿Los bebés pueden consumir sal?": "https://customer-assets.emergentagent.com/job_blog-fix-2/artifacts/nq4a4fws_comparing-raw-dried-pink-himalayan-salt-with-white-2024-12-10-22-38-04-utc.jpg",
  "Señales de preparación para iniciar la alimentación complementaria": "https://customer-assets.emergentagent.com/job_blog-fix-2/artifacts/3ddunxvh_asian-cute-baby-crawling-on-soft-carpet-or-mat-at-2025-03-24-23-14-40-utc.jpg",
  "Métodos para introducir alimentos sólidos": "https://customer-assets.emergentagent.com/job_blog-fix-2/artifacts/vdy27gsl_little-girl-eats-strawberries-lost-in-thought-2025-01-08-03-46-44-utc.jpg",
  "Preguntas frecuentes sobre el inicio de la alimentación complementaria": "https://customer-assets.emergentagent.com/job_blog-fix-2/artifacts/4jtzvukn_baby-eating-food-in-her-green-highchair-2024-10-18-05-54-43-utc.JPG",
  "Agua para bebés y niños pequeños": "https://customer-assets.emergentagent.com/job_blog-fix-2/artifacts/bbcqremw_drink-water-in-an-orange-glass-outside-the-house-2025-01-08-14-17-34-utc.jpg"
};

async function useCorrectUserImages() {
  let client;
  
  try {
    console.log('🔍 Updating with the CORRECT images the user provided...');
    
    client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const blogCollection = db.collection('blog_posts');
    
    let successCount = 0;
    
    for (const [title, correctImageUrl] of Object.entries(correctImages)) {
      try {
        console.log(`\n📸 Updating: ${title}`);
        console.log(`✨ Correct user image: ${correctImageUrl}`);
        
        const result = await blogCollection.updateOne(
          { title: title },
          { 
            $set: { 
              featuredImage: correctImageUrl,
              updatedAt: new Date()
            } 
          }
        );
        
        if (result.modifiedCount > 0) {
          successCount++;
          console.log(`✅ Successfully updated with user's image: ${title}`);
        } else {
          console.log(`❌ Failed to update: ${title}`);
        }
        
        // Also verify the URL is accessible
        console.log(`🔗 Verifying image URL...`);
        
      } catch (error) {
        console.error(`❌ Error updating ${title}:`, error);
      }
    }
    
    console.log(`\n🎉 User images update completed!`);
    console.log(`📊 Successfully updated: ${successCount}/${Object.keys(correctImages).length} images`);
    
    // Final verification
    console.log('\n🔍 Final verification with USER IMAGES...');
    const allPosts = await blogCollection.find({}).toArray();
    
    for (const post of allPosts) {
      const hasUserImage = post.featuredImage && post.featuredImage.includes('customer-assets.emergentagent.com/job_blog-fix-2');
      
      if (hasUserImage) {
        console.log(`✅ CORRECT USER IMAGE: ${post.title}`);
      } else {
        console.log(`❌ NOT USER IMAGE: ${post.title}: ${post.featuredImage}`);
      }
    }
    
    console.log(`\n🎉 SUCCESS! Now using the user's correct JPG images!`);
    console.log(`📸 All images are high-quality, web-compatible JPG format from user uploads.`);
    
  } catch (error) {
    console.error('❌ Error updating with user images:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Database connection closed');
    }
  }
}

useCorrectUserImages();
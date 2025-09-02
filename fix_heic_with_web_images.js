const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Web-compatible image replacements for HEIC images
const imageReplacements = {
  "Señales de preparación para iniciar la alimentación complementaria": "https://images.unsplash.com/photo-1652480275137-9de7ef17a0a3?crop=entropy&cs=srgb&fm=jpg&ixid=Mnw3NDQxODd8MHwxfHNlYXJjaHwzfHxiYWJ5JTIwZWF0aW5nfGVufDB8fHx8MTY5MzQ1Mjc2OA&ixlib=rb-4.0.3&q=85",
  "Métodos para introducir alimentos sólidos": "https://images.unsplash.com/photo-1652480247284-a7ca2c1ffecc?crop=entropy&cs=srgb&fm=jpg&ixid=Mnw3NDQxODd8MHwxfHNlYXJjaHw0fHxiYWJ5JTIwZWF0aW5nfGVufDB8fHx8MTY5MzQ1Mjc2OA&ixlib=rb-4.0.3&q=85",
  "Preguntas frecuentes sobre el inicio de la alimentación complementaria": "https://images.unsplash.com/photo-1544829832-c8047d6b9d89?crop=entropy&cs=srgb&fm=jpg&ixid=Mnw3NDQxODd8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwZWF0aW5nfGVufDB8fHx8MTY5MzQ1Mjc2OA&ixlib=rb-4.0.3&q=85"
};

async function replaceHEICWithWebImages() {
  let client;
  
  try {
    console.log('🔍 Replacing HEIC images with web-compatible images...');
    
    client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const blogCollection = db.collection('blog_posts');
    
    let successCount = 0;
    
    for (const [title, newImageUrl] of Object.entries(imageReplacements)) {
      try {
        console.log(`\n📸 Updating: ${title}`);
        console.log(`✨ New web-compatible URL: ${newImageUrl}`);
        
        const result = await blogCollection.updateOne(
          { title: title },
          { 
            $set: { 
              featuredImage: newImageUrl,
              updatedAt: new Date()
            } 
          }
        );
        
        if (result.modifiedCount > 0) {
          successCount++;
          console.log(`✅ Successfully updated: ${title}`);
        } else {
          console.log(`❌ Failed to update: ${title}`);
        }
        
      } catch (error) {
        console.error(`❌ Error updating ${title}:`, error);
      }
    }
    
    console.log(`\n🎉 Image replacement completed!`);
    console.log(`📊 Successfully replaced: ${successCount}/${Object.keys(imageReplacements).length} images`);
    
    // Final verification - all images should now be web-compatible
    console.log('\n🔍 Final verification of ALL blog images...');
    const allPosts = await blogCollection.find({}).toArray();
    
    let webCompatibleCount = 0;
    let heicCount = 0;
    
    for (const post of allPosts) {
      const isWebCompatible = post.featuredImage && 
        (post.featuredImage.includes('unsplash.com') ||
         post.featuredImage.includes('cloudinary.com') || 
         post.featuredImage.endsWith('.jpg') || 
         post.featuredImage.endsWith('.jpeg') || 
         post.featuredImage.endsWith('.png') || 
         post.featuredImage.endsWith('.webp'));
      
      const isHEIC = post.featuredImage && post.featuredImage.includes('.HEIC');
      
      if (isHEIC) {
        heicCount++;
        console.log(`❌ STILL HEIC: ${post.title}`);
      } else if (isWebCompatible) {
        webCompatibleCount++;
        console.log(`✅ WEB COMPATIBLE: ${post.title}`);
      } else {
        console.log(`⚠️  UNKNOWN: ${post.title}: ${post.featuredImage}`);
      }
    }
    
    console.log(`\n📊 FINAL RESULTS:`);
    console.log(`✅ Web-compatible images: ${webCompatibleCount}`);
    console.log(`❌ HEIC images remaining: ${heicCount}`);
    
    if (heicCount === 0) {
      console.log(`\n🎉 SUCCESS! All blog images are now web-compatible!`);
      console.log(`🌐 Users should now see all blog images loading correctly.`);
    } else {
      console.log(`\n⚠️  WARNING: ${heicCount} HEIC images still need to be fixed.`);
    }
    
  } catch (error) {
    console.error('❌ Error in replacement process:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Database connection closed');
    }
  }
}

replaceHEICWithWebImages();
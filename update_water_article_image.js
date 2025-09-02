#!/usr/bin/env node
/**
 * Script to update the water article image with the new image provided by the user
 */

const { MongoClient } = require('mongodb');

// MongoDB connection
const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

// New image URL provided by the user
const newImageUrl = "https://customer-assets.emergentagent.com/job_ibarda-nextjs/artifacts/pn9qsfc9_An%CC%83adir%20un%20ti%CC%81tulo.png";

async function updateWaterArticleImage() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db('ibardamom_db');
    const collection = db.collection('blog_posts');
    
    // Find the water article
    console.log('🔍 Finding water article...');
    const waterArticle = await collection.findOne({ 
      title: "Agua para bebés y niños pequeños" 
    });
    
    if (!waterArticle) {
      console.log('❌ Water article not found in database');
      return;
    }
    
    console.log('✅ Water article found!');
    console.log(`   Article ID: ${waterArticle.id}`);
    console.log(`   Current featured image: ${waterArticle.featuredImage}`);
    
    // Update the images
    console.log('📝 Updating water article image...');
    const updateResult = await collection.updateOne(
      { id: waterArticle.id },
      { 
        $set: { 
          featuredImage: newImageUrl,
          images: [newImageUrl], // Also update the images array
          updatedAt: new Date()
        } 
      }
    );
    
    if (updateResult.acknowledged && updateResult.modifiedCount > 0) {
      console.log('✅ Water article image updated successfully!');
      console.log(`   New featured image: ${newImageUrl}`);
      
      // Verify the update
      const verification = await collection.findOne({ id: waterArticle.id });
      if (verification && verification.featuredImage === newImageUrl) {
        console.log('✅ Verification successful - image update confirmed');
      } else {
        console.log('❌ Verification failed - image not updated');
      }
    } else {
      console.log('❌ Failed to update water article image');
      console.log(`   Acknowledged: ${updateResult.acknowledged}`);
      console.log(`   Modified count: ${updateResult.modifiedCount}`);
    }
    
  } catch (error) {
    console.error('❌ Error updating water article image:', error);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
updateWaterArticleImage().catch(console.error);
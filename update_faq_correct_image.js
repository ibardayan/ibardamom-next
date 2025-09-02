#!/usr/bin/env node
/**
 * Script to update the FAQ article with the correct image provided by the user
 */

const { MongoClient } = require('mongodb');

// MongoDB connection
const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

// Correct image URL provided by the user
const correctImageUrl = "https://customer-assets.emergentagent.com/job_ibarda-nextjs/artifacts/z4bm9oes_Sweet-Potato_Aaila_6-Months-scaled.webp";

async function updateFaqWithCorrectImage() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db('ibardamom_db');
    const collection = db.collection('blog_posts');
    
    // Find the FAQ article
    console.log('🔍 Finding FAQ article...');
    const faqArticle = await collection.findOne({ 
      title: "Preguntas frecuentes sobre el inicio de la alimentación complementaria" 
    });
    
    if (!faqArticle) {
      console.log('❌ FAQ article not found in database');
      return;
    }
    
    console.log('✅ FAQ article found!');
    console.log(`   Article ID: ${faqArticle.id}`);
    console.log(`   Current featured image: ${faqArticle.featuredImage}`);
    
    // Update with the correct image from user
    console.log('📝 Updating FAQ article with correct user image...');
    const updateResult = await collection.updateOne(
      { id: faqArticle.id },
      { 
        $set: { 
          featuredImage: correctImageUrl,
          images: [correctImageUrl], // Also update the images array
          updatedAt: new Date()
        } 
      }
    );
    
    if (updateResult.acknowledged && updateResult.modifiedCount > 0) {
      console.log('✅ FAQ article image updated successfully!');
      console.log(`   New featured image: ${correctImageUrl}`);
      
      // Verify the update
      const verification = await collection.findOne({ id: faqArticle.id });
      if (verification && verification.featuredImage === correctImageUrl) {
        console.log('✅ Verification successful - user image update confirmed');
        console.log(`   Final image URL: ${verification.featuredImage}`);
      } else {
        console.log('❌ Verification failed - image not updated properly');
      }
    } else {
      console.log('❌ Failed to update FAQ article image');
      console.log(`   Acknowledged: ${updateResult.acknowledged}`);
      console.log(`   Modified count: ${updateResult.modifiedCount}`);
    }
    
  } catch (error) {
    console.error('❌ Error updating FAQ article image:', error);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
updateFaqWithCorrectImage().catch(console.error);
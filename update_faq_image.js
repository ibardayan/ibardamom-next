#!/usr/bin/env node
/**
 * Script to update the FAQ article image with a different image to test if the sync works
 */

const { MongoClient } = require('mongodb');

// MongoDB connection
const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

// Using a completely different image from Unsplash to test
const newImageUrl = "https://images.unsplash.com/photo-1476234251651-f353703a034d?w=800&h=600&fit=crop&crop=center";

async function updateFaqArticleImage() {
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
    
    // Update the images
    console.log('📝 Updating FAQ article image...');
    const updateResult = await collection.updateOne(
      { id: faqArticle.id },
      { 
        $set: { 
          featuredImage: newImageUrl,
          images: [newImageUrl], // Also update the images array
          updatedAt: new Date()
        } 
      }
    );
    
    if (updateResult.acknowledged && updateResult.modifiedCount > 0) {
      console.log('✅ FAQ article image updated successfully!');
      console.log(`   New featured image: ${newImageUrl}`);
      
      // Verify the update
      const verification = await collection.findOne({ id: faqArticle.id });
      if (verification && verification.featuredImage === newImageUrl) {
        console.log('✅ Verification successful - image update confirmed');
      } else {
        console.log('❌ Verification failed - image not updated');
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
updateFaqArticleImage().catch(console.error);
const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Comprehensive emoji removal regex patterns
const removeEmojis = (text) => {
  if (!text) return text;
  
  return text
    // Remove emoji characters (comprehensive Unicode ranges)
    .replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1F018}-\u{1F270}]/gu, '')
    // Remove additional emoji ranges
    .replace(/[\u{23E9}-\u{23EC}]|[\u{23F0}]|[\u{23F3}]|[\u{25FD}-\u{25FE}]|[\u{2614}-\u{2615}]|[\u{2648}-\u{2653}]|[\u{267F}]|[\u{2693}]|[\u{26A1}]|[\u{26AA}-\u{26AB}]|[\u{26BD}-\u{26BE}]|[\u{26C4}-\u{26C5}]|[\u{26CE}]|[\u{26D4}]|[\u{26EA}]|[\u{26F2}-\u{26F3}]|[\u{26F5}]|[\u{26FA}]|[\u{26FD}]|[\u{2705}]|[\u{270A}-\u{270B}]|[\u{2728}]|[\u{274C}]|[\u{274E}]|[\u{2753}-\u{2755}]|[\u{2757}]|[\u{2795}-\u{2797}]|[\u{27B0}]|[\u{27BF}]|[\u{2B1B}-\u{2B1C}]|[\u{2B50}]|[\u{2B55}]/gu, '')
    // Remove common emoji symbols
    .replace(/[💛✨📸🗓️🎉⭐💾🏠❌⚠️📝]/g, '')
    // Clean up multiple spaces left by emoji removal
    .replace(/\s+/g, ' ')
    .trim();
};

async function cleanBlogEmojis() {
  let client;
  
  try {
    console.log('🔍 Connecting to MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    
    const db = client.db(DB_NAME);
    const blogCollection = db.collection('blog');
    
    console.log('📊 Fetching all blog posts...');
    const posts = await blogCollection.find({}).toArray();
    
    console.log(`Found ${posts.length} blog posts to process`);
    
    let updatedCount = 0;
    
    for (const post of posts) {
      let hasChanges = false;
      const updates = {};
      
      // Clean title
      if (post.title) {
        const cleanTitle = removeEmojis(post.title);
        if (cleanTitle !== post.title) {
          updates.title = cleanTitle;
          hasChanges = true;
          console.log(`📝 Cleaning title: "${post.title}" -> "${cleanTitle}"`);
        }
      }
      
      // Clean content
      if (post.content) {
        const cleanContent = removeEmojis(post.content);
        if (cleanContent !== post.content) {
          updates.content = cleanContent;
          hasChanges = true;
          console.log(`📄 Cleaning content for post: ${post.title}`);
        }
      }
      
      // Clean excerpt
      if (post.excerpt) {
        const cleanExcerpt = removeEmojis(post.excerpt);
        if (cleanExcerpt !== post.excerpt) {
          updates.excerpt = cleanExcerpt;
          hasChanges = true;
          console.log(`📋 Cleaning excerpt for post: ${post.title}`);
        }
      }
      
      // Clean tags if they exist
      if (post.tags && Array.isArray(post.tags)) {
        const cleanTags = post.tags.map(tag => removeEmojis(tag)).filter(tag => tag.length > 0);
        if (JSON.stringify(cleanTags) !== JSON.stringify(post.tags)) {
          updates.tags = cleanTags;
          hasChanges = true;
          console.log(`🏷️  Cleaning tags for post: ${post.title}`);
        }
      }
      
      // Update the post if there are changes
      if (hasChanges) {
        await blogCollection.updateOne(
          { _id: post._id },
          { $set: { ...updates, updatedAt: new Date() } }
        );
        updatedCount++;
        console.log(`✅ Updated post: ${post.title}`);
      }
    }
    
    console.log(`\n🎉 Emoji cleanup completed!`);
    console.log(`📊 Total posts processed: ${posts.length}`);
    console.log(`🔧 Posts updated: ${updatedCount}`);
    console.log(`✨ Posts already clean: ${posts.length - updatedCount}`);
    
  } catch (error) {
    console.error('❌ Error cleaning blog emojis:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the cleanup
cleanBlogEmojis();
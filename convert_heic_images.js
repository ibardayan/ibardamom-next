const cloudinary = require('cloudinary').v2;
const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const heicImages = [
  {
    title: "Señales de preparación para iniciar la alimentación complementaria",
    heicUrl: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/qq3q9tqs_IMG_1029.HEIC",
    cloudinaryPublicId: "ibardamom/blog/senales-preparacion-alimentacion"
  },
  {
    title: "Métodos para introducir alimentos sólidos", 
    heicUrl: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/prfe1i56_IMG_1043.HEIC",
    cloudinaryPublicId: "ibardamom/blog/metodos-introducir-solidos"
  },
  {
    title: "Preguntas frecuentes sobre el inicio de la alimentación complementaria",
    heicUrl: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/830c3ybb_IMG_1018.HEIC", 
    cloudinaryPublicId: "ibardamom/blog/preguntas-frecuentes-alimentacion"
  }
];

async function convertHEICImages() {
  let client;
  
  try {
    console.log('🔍 Converting HEIC images to web-compatible format...');
    
    // Connect to database
    client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const blogCollection = db.collection('blog_posts');
    
    let successCount = 0;
    
    for (const image of heicImages) {
      try {
        console.log(`\n📸 Processing: ${image.title}`);
        console.log(`🔗 HEIC URL: ${image.heicUrl}`);
        
        // Upload HEIC to Cloudinary (it will auto-convert to web format)
        console.log('⏳ Uploading to Cloudinary...');
        const uploadResult = await cloudinary.uploader.upload(image.heicUrl, {
          public_id: image.cloudinaryPublicId,
          folder: 'ibardamom/blog',
          format: 'jpg', // Force conversion to JPEG
          quality: 'auto:good',
          fetch_format: 'auto'
        });
        
        const newImageUrl = uploadResult.secure_url;
        console.log(`✨ New web-compatible URL: ${newImageUrl}`);
        
        // Update database
        const updateResult = await blogCollection.updateOne(
          { title: image.title },
          { 
            $set: { 
              featuredImage: newImageUrl,
              updatedAt: new Date()
            } 
          }
        );
        
        if (updateResult.modifiedCount > 0) {
          successCount++;
          console.log(`✅ Updated database for: ${image.title}`);
        } else {
          console.log(`❌ Failed to update database for: ${image.title}`);
        }
        
      } catch (error) {
        console.error(`❌ Error processing ${image.title}:`, error);
      }
    }
    
    console.log(`\n🎉 HEIC conversion completed!`);
    console.log(`📊 Successfully converted: ${successCount}/${heicImages.length} images`);
    
    // Verify all images are now web-compatible
    console.log('\n🔍 Final verification...');
    const allPosts = await blogCollection.find({}).toArray();
    
    for (const post of allPosts) {
      const isWebCompatible = post.featuredImage && 
        (post.featuredImage.includes('cloudinary.com') || 
         post.featuredImage.endsWith('.jpg') || 
         post.featuredImage.endsWith('.jpeg') || 
         post.featuredImage.endsWith('.png') || 
         post.featuredImage.endsWith('.webp'));
      
      const isHEIC = post.featuredImage && post.featuredImage.includes('.HEIC');
      
      if (isHEIC) {
        console.log(`❌ STILL HEIC: ${post.title}: ${post.featuredImage}`);
      } else if (isWebCompatible) {
        console.log(`✅ WEB COMPATIBLE: ${post.title}: ${post.featuredImage}`);
      } else {
        console.log(`⚠️  UNKNOWN FORMAT: ${post.title}: ${post.featuredImage}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error in conversion process:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Database connection closed');
    }
  }
}

convertHEICImages();
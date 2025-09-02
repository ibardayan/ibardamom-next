#!/usr/bin/env node
/**
 * Script to update the ebook description and features with correct information
 */

const { MongoClient } = require('mongodb');

// MongoDB connection
const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

// Correct ebook information
const correctEbookData = {
  description: "Guía completa para introducir la alimentación complementaria de manera segura y exitosa. Una herramienta práctica y completa que te acompañará en cada paso del proceso de alimentación de tu bebé.",
  features: [
    "Explicaciones paso a paso sobre BLW y alimentación mixta",
    "Menús semanales por edad (6 a 12 meses)",
    "Recetas saludables, fáciles y sin complicaciones", 
    "Listado de alimentos recomendados y no recomendados",
    "Tips para evitar alergias, rechazos y crear buenos hábitos",
    "Checklist descargables y herramientas prácticas"
  ]
};

async function updateEbookDescription() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db('ibardamom_db');
    const collection = db.collection('products');
    
    // Find the ebook product
    console.log('🔍 Finding ebook product...');
    const ebook = await collection.findOne({ 
      id: "ebook-alimentacion-complementaria" 
    });
    
    if (!ebook) {
      console.log('❌ Ebook product not found in database');
      return;
    }
    
    console.log('✅ Ebook product found!');
    console.log(`   Product ID: ${ebook.id}`);
    console.log(`   Current description: ${ebook.description}`);
    console.log(`   Current features: ${ebook.features?.length || 0} features`);
    
    // Update the ebook information
    console.log('📝 Updating ebook description and features...');
    const updateResult = await collection.updateOne(
      { id: ebook.id },
      { 
        $set: { 
          description: correctEbookData.description,
          features: correctEbookData.features,
          updatedAt: new Date()
        } 
      }
    );
    
    if (updateResult.acknowledged && updateResult.modifiedCount > 0) {
      console.log('✅ Ebook information updated successfully!');
      console.log(`   New description: ${correctEbookData.description}`);
      console.log(`   New features (${correctEbookData.features.length}):`);
      correctEbookData.features.forEach((feature, index) => {
        console.log(`     ${index + 1}. ${feature}`);
      });
      
      // Verify the update
      const verification = await collection.findOne({ id: ebook.id });
      if (verification && verification.description === correctEbookData.description) {
        console.log('✅ Verification successful - ebook information updated correctly');
      } else {
        console.log('❌ Verification failed - ebook information not updated properly');
      }
    } else {
      console.log('❌ Failed to update ebook information');
      console.log(`   Acknowledged: ${updateResult.acknowledged}`);
      console.log(`   Modified count: ${updateResult.modifiedCount}`);
    }
    
  } catch (error) {
    console.error('❌ Error updating ebook information:', error);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
updateEbookDescription().catch(console.error);
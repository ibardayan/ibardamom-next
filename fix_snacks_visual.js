const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'ibardamom_db';

async function fixSnacksVisualFormat() {
  let client;
  
  try {
    console.log('🚀 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    const db = client.db(dbName);
    
    console.log('🎨 Fixing snacks visual format to match ebook...');
    
    // Find the snacks product
    const snacksProduct = await db.collection('products').findOne({
      name: { $regex: /snacks/i }
    });
    
    if (!snacksProduct) {
      console.log('❌ Snacks product not found');
      return;
    }
    
    console.log(`Found product: ${snacksProduct.name} (ID: ${snacksProduct.id})`);
    
    // Clean, visual description like the ebook format
    const cleanDescription = `Bolsa práctica y versátil para organizar tus snacks y artículos personales. Con diseño moderno y doble compartimiento, mantiene todo separado e higiénico.

Descarga inmediata tras el pago

Características:

✓ Doble compartimiento con cremalleras independientes

✓ Sección impermeable para snacks húmedos

✓ Sección seca para alimentos empacados  

✓ Medidas: 30 × 21 × 16 cm (espacio amplio)

✓ Material PU impermeable, fácil de limpiar

✓ Disponible en 3 colores (blanco, rosa, negro)`;

    // Keep the detailed HTML description for modal (unchanged)
    const detailedDescription = snacksProduct.detailedDescription;

    // Update the product with clean visual format
    const updatedData = {
      description: cleanDescription, // Clean format for card display
      detailedDescription: detailedDescription, // Keep detailed for modal
      updatedAt: new Date()
    };
    
    const result = await db.collection('products').updateOne(
      { id: snacksProduct.id },
      { $set: updatedData }
    );
    
    if (result.modifiedCount === 1) {
      console.log('✅ Product visual format fixed successfully!');
      console.log('🎨 Description now matches ebook visual style');
      console.log('📋 Clean checkmarks and professional layout');
      console.log('📄 Detailed description preserved for modal');
    } else {
      console.log('❌ Failed to update product');
    }
    
    // Verify the update
    const updatedProduct = await db.collection('products').findOne({ id: snacksProduct.id });
    console.log('\n🔍 Verification:');
    console.log(`Description length: ${updatedProduct.description.length} characters`);
    console.log(`Has checkmarks: ${updatedProduct.description.includes('✓') ? 'Yes' : 'No'}`);
    console.log(`Has characteristics section: ${updatedProduct.description.includes('Características:') ? 'Yes' : 'No'}`);
    
  } catch (error) {
    console.error('❌ Error fixing visual format:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Database connection closed');
    }
  }
}

// Run the function
if (require.main === module) {
  console.log('🎨 Fixing snacks product visual format to match ebook...');
  fixSnacksVisualFormat().then(() => {
    console.log('🎉 Visual format fix completed!');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
}

module.exports = { fixSnacksVisualFormat };
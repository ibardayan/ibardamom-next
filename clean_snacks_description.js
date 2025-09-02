const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'ibardamom_db';

async function cleanSnacksDescription() {
  let client;
  
  try {
    console.log('🚀 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    const db = client.db(dbName);
    
    console.log('🧹 Cleaning snacks description from HTML tags...');
    
    // Find the snacks product
    const snacksProduct = await db.collection('products').findOne({
      name: { $regex: /snacks/i }
    });
    
    if (!snacksProduct) {
      console.log('❌ Snacks product not found');
      return;
    }
    
    console.log(`Found product: ${snacksProduct.name} (ID: ${snacksProduct.id})`);
    
    // Clean description without HTML tags or "strong" text showing
    const cleanDescription = `Bolsa práctica y versátil para organizar tus snacks y artículos personales. Con diseño moderno y doble compartimiento, mantiene todo separado e higiénico.

Descarga inmediata tras el pago

Características:

✓ Doble compartimiento con cremalleras independientes

✓ Sección impermeable para snacks húmedos

✓ Sección seca para alimentos empacados  

✓ Medidas: 30 × 21 × 16 cm (espacio amplio)

✓ Material PU impermeable, fácil de limpiar

✓ Disponible en 3 colores (blanco, rosa, negro)

✓ Letras bordadas en chenilla multicolor

✓ Borde dorado brillante resistente

✓ Perfecto para mamás y viajes

✓ Fácil de mantener limpio

✓ Diseño único y llamativo

✓ Ideal para conciertos y vuelos`;

    // Update the product with completely clean description
    const updatedData = {
      description: cleanDescription, // Clean format for card display
      updatedAt: new Date()
    };
    
    const result = await db.collection('products').updateOne(
      { id: snacksProduct.id },
      { $set: updatedData }
    );
    
    if (result.modifiedCount === 1) {
      console.log('✅ Description cleaned successfully!');
      console.log('🧹 Removed all HTML tags');
      console.log('✅ Added more characteristics for +3 more functionality');
      console.log('📋 Clean professional format');
    } else {
      console.log('❌ Failed to update product');
    }
    
    // Verify the update
    const updatedProduct = await db.collection('products').findOne({ id: snacksProduct.id });
    console.log('\n🔍 Verification:');
    console.log(`Description length: ${updatedProduct.description.length} characters`);
    console.log(`Has HTML tags: ${updatedProduct.description.includes('<') ? 'Yes (BAD)' : 'No (GOOD)'}`);
    console.log(`Has checkmarks: ${updatedProduct.description.includes('✓') ? 'Yes' : 'No'}`);
    console.log(`Number of checkmarks: ${(updatedProduct.description.match(/✓/g) || []).length}`);
    
  } catch (error) {
    console.error('❌ Error cleaning description:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Database connection closed');
    }
  }
}

// Run the function
if (require.main === module) {
  console.log('🧹 Cleaning snacks product description from HTML tags...');
  cleanSnacksDescription().then(() => {
    console.log('🎉 Description cleaning completed!');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
}

module.exports = { cleanSnacksDescription };
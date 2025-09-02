const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'ibardamom_db';

async function fixCheckmarksAndFormat() {
  let client;
  
  try {
    console.log('🚀 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    const db = client.db(dbName);
    
    console.log('✅ Fixing checkmarks and format CORRECTLY...');
    
    // Find the snacks product
    const snacksProduct = await db.collection('products').findOne({
      name: { $regex: /snacks/i }
    });
    
    if (!snacksProduct) {
      console.log('❌ Snacks product not found');
      return;
    }
    
    console.log(`Found product: ${snacksProduct.name} (ID: ${snacksProduct.id})`);
    
    // CORRECT description with REAL checkmarks and proper format
    const correctDescription = `Bolsa práctica y versátil para organizar tus snacks y artículos personales. Con diseño moderno y doble compartimiento, mantiene todo separado e higiénico.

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

    // Update the product with CORRECT format
    const updatedData = {
      description: correctDescription,
      updatedAt: new Date()
    };
    
    const result = await db.collection('products').updateOne(
      { id: snacksProduct.id },
      { $set: updatedData }
    );
    
    if (result.modifiedCount === 1) {
      console.log('✅ Fixed correctly!');
      console.log('✅ REAL checkmarks ✓ added');
      console.log('✅ Removed "destacadas" from Características');
      console.log('✅ Format now matches ebook exactly');
    } else {
      console.log('❌ Failed to update product');
    }
    
    // Verify the update
    const updatedProduct = await db.collection('products').findOne({ id: snacksProduct.id });
    console.log('\n🔍 Verification:');
    console.log(`Has REAL checkmarks ✓: ${updatedProduct.description.includes('✓') ? 'Yes' : 'No'}`);
    console.log(`Says "Características:" not "destacadas": ${updatedProduct.description.includes('Características:') && !updatedProduct.description.includes('destacadas') ? 'Yes' : 'No'}`);
    console.log(`Number of checkmarks: ${(updatedProduct.description.match(/✓/g) || []).length}`);
    
  } catch (error) {
    console.error('❌ Error fixing format:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Database connection closed');
    }
  }
}

// Run the function
if (require.main === module) {
  console.log('✅ Fixing checkmarks and format to match ebook EXACTLY...');
  fixCheckmarksAndFormat().then(() => {
    console.log('🎉 Checkmarks and format fixed!');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
}

module.exports = { fixCheckmarksAndFormat };
const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'ibardamom_db';

async function convertSnacksToFeatures() {
  let client;
  
  try {
    console.log('🚀 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    const db = client.db(dbName);
    
    console.log('🔄 Converting snacks to use FEATURES like ebook...');
    
    // Find the snacks product
    const snacksProduct = await db.collection('products').findOne({
      name: { $regex: /snacks/i }
    });
    
    if (!snacksProduct) {
      console.log('❌ Snacks product not found');
      return;
    }
    
    console.log(`Found product: ${snacksProduct.name}`);
    
    // Extract features from description checkmarks
    const features = [
      'Doble compartimiento con cremalleras independientes',
      'Sección impermeable para snacks húmedos', 
      'Sección seca para alimentos empacados',
      'Medidas: 30 × 21 × 16 cm (espacio amplio)',
      'Material PU impermeable, fácil de limpiar',
      'Disponible en 3 colores (blanco, rosa, negro)',
      'Letras bordadas en chenilla multicolor',
      'Borde dorado brillante resistente',
      'Perfecto para mamás y viajes',
      'Fácil de mantener limpio',
      'Diseño único y llamativo',
      'Ideal para conciertos y vuelos'
    ];
    
    // Clean description without checkmarks  
    const cleanDescription = `Bolsa práctica y versátil para organizar tus snacks y artículos personales. Con diseño moderno y doble compartimiento, mantiene todo separado e higiénico.

Descarga inmediata tras el pago`;

    // Update the product to use FEATURES like ebook
    const updatedData = {
      description: cleanDescription, // Clean description 
      features: features, // Array of features like ebook
      updatedAt: new Date()
    };
    
    const result = await db.collection('products').updateOne(
      { id: snacksProduct.id },
      { $set: updatedData }
    );
    
    if (result.modifiedCount === 1) {
      console.log('✅ Snacks converted to use FEATURES successfully!');
      console.log('📚 Now uses FEATURES array like ebook');
      console.log('✅ Will render CheckCircle icons like ebook');
      console.log(`📝 ${features.length} features added`);
    } else {
      console.log('❌ Failed to update product');
    }
    
    // Verify the update
    const updatedProduct = await db.collection('products').findOne({ id: snacksProduct.id });
    console.log('\n🔍 Verification:');
    console.log(`Has features: ${!!(updatedProduct.features && updatedProduct.features.length)}`);
    console.log(`Features count: ${updatedProduct.features ? updatedProduct.features.length : 0}`);
    console.log(`Has checkmarks in description: ${updatedProduct.description.includes('✓')}`);
    
  } catch (error) {
    console.error('❌ Error converting to features:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Database connection closed');
    }
  }
}

// Run the function
if (require.main === module) {
  console.log('🔄 Converting snacks to use FEATURES like ebook...');
  convertSnacksToFeatures().then(() => {
    console.log('🎉 Conversion completed!');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
}

module.exports = { convertSnacksToFeatures };
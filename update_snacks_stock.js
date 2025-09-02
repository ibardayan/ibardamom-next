const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'ibardamom_db';

async function updateSnacksStock() {
  let client;
  
  try {
    console.log('🚀 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    const db = client.db(dbName);
    
    console.log('📦 Updating snacks product stock...');
    
    // Find the snacks product
    const snacksProduct = await db.collection('products').findOne({
      name: { $regex: /snacks/i }
    });
    
    if (!snacksProduct) {
      console.log('❌ Snacks product not found');
      return;
    }
    
    console.log(`Found product: ${snacksProduct.name} (ID: ${snacksProduct.id})`);
    
    // Update with realistic stock - only 1 white/cream available
    const updatedData = {
      stock: 1, // Total stock
      stockByVariant: {
        'Blanco/Crema': 1,  // Only 1 white available
        'Rosa Pastel': 0,   // Sold out
        'Negro Elegante': 0 // Sold out
      },
      lowStockThreshold: 2, // Alert when stock is low
      trackInventory: true,
      stockStatus: 'low', // low, in-stock, out-of-stock
      updatedAt: new Date()
    };
    
    // Update the product
    const result = await db.collection('products').updateOne(
      { id: snacksProduct.id },
      { $set: updatedData }
    );
    
    if (result.modifiedCount === 1) {
      console.log('✅ Stock updated successfully!');
      console.log('📊 New stock levels:');
      console.log(`   Total stock: ${updatedData.stock}`);
      console.log(`   Blanco/Crema: ${updatedData.stockByVariant['Blanco/Crema']}`);
      console.log(`   Rosa Pastel: ${updatedData.stockByVariant['Rosa Pastel']} (AGOTADO)`);
      console.log(`   Negro Elegante: ${updatedData.stockByVariant['Negro Elegante']} (AGOTADO)`);
      console.log(`   Status: ${updatedData.stockStatus.toUpperCase()}`);
    } else {
      console.log('❌ Failed to update stock');
    }
    
    // Verify the update
    const updatedProduct = await db.collection('products').findOne({ id: snacksProduct.id });
    console.log('\n🔍 Verification:');
    console.log(`Stock: ${updatedProduct.stock}`);
    console.log(`Stock by variant:`, updatedProduct.stockByVariant);
    console.log(`Status: ${updatedProduct.stockStatus}`);
    
  } catch (error) {
    console.error('❌ Error updating stock:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Database connection closed');
    }
  }
}

// Run the function
if (require.main === module) {
  console.log('📦 Updating snacks product stock to realistic levels...');
  updateSnacksStock().then(() => {
    console.log('🎉 Stock update completed!');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
}

module.exports = { updateSnacksStock };
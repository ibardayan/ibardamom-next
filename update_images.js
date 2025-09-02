const { MongoClient } = require('mongodb');

async function updateProductImages() {
  const client = new MongoClient(process.env.MONGO_URL || 'mongodb://localhost:27017');
  
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || 'ibardamom_db');
    
    // Update Ebook product with real image and PDF
    await db.collection('products').updateOne(
      { name: "Ebook Completo de Alimentación Complementaria" },
      {
        $set: {
          images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/04oedqwk_EBOOK%20PARA%20ASESORIA%20%20ALIMENTACION%20COMPLEMENTARIA%20%28Documento%20encuadernado%29.png"],
          fileUrl: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/ogbpfeho_EBOOK%20PARA%20ASESORIA%20%20ALIMENTACION%20COMPLEMENTARIA%20%28Documento%20encuadernado%29%20%281%29.pdf",
          updatedAt: new Date()
        }
      }
    );
    
    // Update Asesoría Virtual Personalizada
    await db.collection('services').updateOne(
      { name: "Asesoría Virtual Personalizada" },
      {
        $set: {
          images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/92kl3kks_1.png"],
          updatedAt: new Date()
        }
      }
    );
    
    // Update Asesoría Gold Virtual Personalizada
    await db.collection('services').updateOne(
      { name: "Asesoría Gold Virtual Personalizada" },
      {
        $set: {
          images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/mixw2hfw_2.png"],
          updatedAt: new Date()
        }
      }
    );
    
    // Update Un Mes de Menú
    await db.collection('services').updateOne(
      { name: "Un Mes de Menú" },
      {
        $set: {
          images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/q603l0yz_3.png"],
          updatedAt: new Date()
        }
      }
    );
    
    console.log('✅ Successfully updated all product and service images!');
    
    // Verify updates
    const products = await db.collection('products').find({}).toArray();
    const services = await db.collection('services').find({}).toArray();
    
    console.log('\n📦 UPDATED PRODUCTS:');
    products.forEach(product => {
      console.log(`- ${product.name}: ${product.images?.[0] || 'No image'}`);
    });
    
    console.log('\n💼 UPDATED SERVICES:');
    services.forEach(service => {
      console.log(`- ${service.name}: ${service.images?.[0] || 'No image'}`);
    });
    
  } catch (error) {
    console.error('❌ Error updating images:', error);
  } finally {
    await client.close();
  }
}

updateProductImages().catch(console.error);

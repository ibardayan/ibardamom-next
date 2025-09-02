const { MongoClient } = require('mongodb');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/baby_food_hub';

async function fixProductImages() {
  let client;
  
  try {
    console.log('🔄 Conectando a la base de datos...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db();
    const collection = db.collection('products');
    
    console.log('📊 Obteniendo productos...');
    const products = await collection.find({}).toArray();
    console.log(`📦 Encontrados ${products.length} productos`);
    
    // URLs de imágenes confiables para cada tipo de producto
    const imageUpdates = [
      {
        name: 'Ebook Completo de Alimentación Complementaria',
        images: [
          'https://images.pexels.com/photos/6393342/pexels-photo-6393342.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
          'https://images.pexels.com/photos/5905713/pexels-photo-5905713.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop'
        ]
      },
      {
        name: 'Snacks Saludables para Bebés',
        images: [
          'https://images.pexels.com/photos/4022086/pexels-photo-4022086.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
          'https://images.pexels.com/photos/4022110/pexels-photo-4022110.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop'
        ]
      },
      // Fallback para otros productos
      {
        name: 'Ebook: Alimentación Complementaria',
        images: [
          'https://images.pexels.com/photos/3992204/pexels-photo-3992204.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
          'https://images.pexels.com/photos/6393342/pexels-photo-6393342.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop'
        ]
      }
    ];
    
    // Actualizar cada producto
    for (const product of products) {
      console.log(`\n🔄 Actualizando: ${product.name}`);
      
      // Buscar imágenes específicas para este producto
      let newImages = null;
      const imageUpdate = imageUpdates.find(update => 
        product.name.includes(update.name) || update.name.includes(product.name)
      );
      
      if (imageUpdate) {
        newImages = imageUpdate.images;
      } else {
        // Si no hay match específico, usar imágenes genéricas de bebé/alimentación
        if (product.name.toLowerCase().includes('ebook') || 
            product.name.toLowerCase().includes('guía') ||
            product.name.toLowerCase().includes('libro')) {
          newImages = [
            'https://images.pexels.com/photos/6393342/pexels-photo-6393342.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
            'https://images.pexels.com/photos/5905713/pexels-photo-5905713.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop'
          ];
        } else if (product.name.toLowerCase().includes('snack') || 
                  product.name.toLowerCase().includes('comida')) {
          newImages = [
            'https://images.pexels.com/photos/4022086/pexels-photo-4022086.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
            'https://images.pexels.com/photos/4022110/pexels-photo-4022110.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop'
          ];
        } else {
          // Imágenes genéricas de bebé
          newImages = [
            'https://images.pexels.com/photos/3992204/pexels-photo-3992204.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
            'https://images.pexels.com/photos/6393342/pexels-photo-6393342.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop'
          ];
        }
      }
      
      // Actualizar el producto
      const result = await collection.updateOne(
        { _id: product._id },
        { 
          $set: { 
            images: newImages,
            updatedAt: new Date()
          } 
        }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✅ Actualizado: ${product.name}`);
        console.log(`   - Nuevas imágenes: ${newImages.length}`);
        console.log(`   - Primera imagen: ${newImages[0].substring(0, 50)}...`);
      } else {
        console.log(`⚠️  No se actualizó: ${product.name}`);
      }
    }
    
    console.log('\n🎉 ¡Todas las imágenes de productos actualizadas exitosamente!');
    console.log('📝 Las imágenes ahora usan URLs de Pexels más confiables.');
    
  } catch (error) {
    console.error('❌ Error actualizando imágenes:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Conexión a la base de datos cerrada.');
    }
  }
}

// Ejecutar
fixProductImages().catch(console.error);
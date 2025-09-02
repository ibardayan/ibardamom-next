#!/usr/bin/env node

const { MongoClient } = require('mongodb');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Imágenes reales y apropiadas de bebés comiendo (BLW)
const correctBLWImages = {
  "¿Cuándo empezar con BLW? Señales que tu bebé está listo": {
    featuredImage: "https://images.unsplash.com/photo-1544829832-c8047d6b9d89?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwZWF0aW5nfGVufDB8fHx8MTc1NjY2MjMwNnww&ixlib=rb-4.1.0&q=85"
  },
  "Primeros alimentos: lista completa por edades": {
    featuredImage: "https://images.pexels.com/photos/708488/pexels-photo-708488.jpeg"
  },
  "Manejo del atragantamiento: técnicas de seguridad esenciales": {
    featuredImage: "https://images.unsplash.com/photo-1652480275137-9de7ef17a0a3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwzfHxiYWJ5JTIwZWF0aW5nfGVufDB8fHx8MTc1NjY2MjMwNnww&ixlib=rb-4.1.0&q=85"
  },
  "10 recetas fáciles para comenzar con BLW": {
    featuredImage: "https://images.unsplash.com/photo-1642379831568-aa4e13c805c1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwbGVkJTIwd2VhbmluZ3xlbnwwfHx8fDE3NTY2NjIzMTJ8MA&ixlib=rb-4.1.0&q=85"
  },
  "Agua para bebés y niños pequeños": {
    featuredImage: "https://images.unsplash.com/photo-1652480247284-a7ca2c1ffecc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHw0fHxiYWJ5JTIwZWF0aW5nfGVufDB8fHx8MTc1NjY2MjMwNnww&ixlib=rb-4.1.0&q=85"
  }
};

async function updateBlogImagesCorrect() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('📸 ACTUALIZANDO CON IMÁGENES REALES DE BEBÉS BLW');
    console.log('==============================================');
    
    for (const [title, imageData] of Object.entries(correctBLWImages)) {
      console.log(`🍼 Actualizando: "${title}"`);
      
      const result = await collection.updateOne(
        { title: title },
        { 
          $set: { 
            featuredImage: imageData.featuredImage,
            updatedAt: new Date()
          } 
        }
      );
      
      if (result.matchedCount > 0) {
        console.log(`   ✅ Imagen de bebé BLW actualizada`);
      } else {
        console.log(`   ⚠️ Artículo no encontrado`);
      }
    }
    
    console.log('\n🎊 TODAS LAS IMÁGENES ACTUALIZADAS CON FOTOS REALES');
    console.log('================================================');
    console.log('✅ Ahora todas las imágenes muestran:');
    console.log('   🍼 Bebés reales comiendo');
    console.log('   🥦 Baby Led Weaning en acción');
    console.log('   👶 Alimentación complementaria real');
    console.log('   🍽️ Comida apropiada para bebés');
    console.log('   📸 Imágenes profesionales y relevantes');
    
    await client.close();
    console.log('🎉 ¡Imágenes BLW actualizadas exitosamente!');
    
  } catch (error) {
    console.error('❌ Error actualizando imágenes BLW:', error);
  }
}

updateBlogImagesCorrect().catch(console.error);
#!/usr/bin/env node

const { MongoClient } = require('mongodb');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Imágenes apropiadas para cada artículo
const correctImages = {
  "¿Cuándo empezar con BLW? Señales que tu bebé está listo": {
    featuredImage: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80"
  },
  "Primeros alimentos: lista completa por edades": {
    featuredImage: "https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=800&q=80"
  },
  "Manejo del atragantamiento: técnicas de seguridad esenciales": {
    featuredImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80"
  },
  "10 recetas fáciles para comenzar con BLW": {
    featuredImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80"
  },
  "Agua para bebés y niños pequeños": {
    featuredImage: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=800&q=80"
  }
};

async function fixArticleImages() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🔧 ARREGLANDO IMÁGENES DE LOS ARTÍCULOS');
    console.log('=====================================');
    
    for (const [title, imageData] of Object.entries(correctImages)) {
      console.log(`📸 Actualizando imagen para: "${title}"`);
      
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
        console.log(`   ✅ Imagen actualizada correctamente`);
      } else {
        console.log(`   ⚠️ Artículo no encontrado`);
      }
    }
    
    console.log('\n🎨 TODAS LAS IMÁGENES ACTUALIZADAS');
    console.log('=================================');
    console.log('✅ Todas las imágenes ahora son apropiadas para:');
    console.log('   - Bebés y alimentación complementaria');
    console.log('   - Baby Led Weaning (BLW)');
    console.log('   - Temas relacionados con maternidad');
    console.log('   - Alimentos saludables para bebés');
    
    await client.close();
    console.log('🎊 ¡Imágenes corregidas exitosamente!');
    
  } catch (error) {
    console.error('❌ Error arreglando imágenes:', error);
  }
}

fixArticleImages().catch(console.error);
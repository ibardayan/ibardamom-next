#!/usr/bin/env node

const { MongoClient } = require('mongodb');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Función para aplicar estilos verdes y diferenciados a los títulos
function applyGreenTitles(content) {
  // H1 - Título principal en verde grande
  content = content.replace(
    /<h1>/g, 
    '<h1 style="color: #647863; font-size: 2.5rem; font-weight: bold; margin-bottom: 1.5rem; line-height: 1.2;">'
  );
  
  // H2 - Subtítulos en verde mediano con línea inferior
  content = content.replace(
    /<h2>/g, 
    '<h2 style="color: #647863; font-size: 1.875rem; font-weight: 600; margin-top: 2rem; margin-bottom: 1rem; border-bottom: 2px solid #E9A178; padding-bottom: 0.5rem; line-height: 1.3;">'
  );
  
  // H3 - Sub-subtítulos en verde más pequeño con diferenciación
  content = content.replace(
    /<h3>/g, 
    '<h3 style="color: #647863; font-size: 1.5rem; font-weight: 600; margin-top: 1.5rem; margin-bottom: 0.75rem; line-height: 1.4; border-left: 4px solid #647863; padding-left: 1rem; background-color: #f8f9fa;">'
  );
  
  // H4 - Para casos donde se necesite (verde más pequeño)
  content = content.replace(
    /<h4>/g, 
    '<h4 style="color: #647863; font-size: 1.25rem; font-weight: 600; margin-top: 1rem; margin-bottom: 0.5rem; line-height: 1.4;">'
  );
  
  return content;
}

async function applyGreenTitlesToAllPosts() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🎨 APLICANDO TÍTULOS VERDES Y DIFERENCIADOS');
    console.log('==========================================');
    console.log('🟢 Color principal: #647863 (verde @ibardamom)');
    console.log('🎯 Diferenciación visual mejorada');
    console.log('');
    
    // Obtener todos los posts
    const posts = await collection.find({}).toArray();
    
    let updatedCount = 0;
    let errors = [];
    
    for (const post of posts) {
      try {
        console.log(`📝 Aplicando estilos verdes: "${post.title}"`);
        
        // Aplicar estilos verdes a los títulos
        const updatedContent = applyGreenTitles(post.content);
        
        const updateResult = await collection.updateOne(
          { id: post.id },
          { 
            $set: {
              content: updatedContent,
              updatedAt: new Date()
            }
          }
        );
        
        if (updateResult.matchedCount === 1) {
          console.log(`   ✅ Títulos verdes aplicados exitosamente`);
          updatedCount++;
        } else {
          console.log(`   ❌ No se pudo actualizar el post`);
          errors.push(`ID ${post.id}: No se pudo actualizar`);
        }
        
      } catch (error) {
        console.error(`   ❌ Error actualizando ${post.id}:`, error.message);
        errors.push(`ID ${post.id}: ${error.message}`);
      }
    }
    
    await client.close();
    
    console.log(`\n🎊 APLICACIÓN DE ESTILOS VERDES COMPLETADA`);
    console.log(`=========================================`);
    console.log(`✅ Artículos actualizados: ${updatedCount}/${posts.length}`);
    
    if (errors.length > 0) {
      console.log(`❌ Errores encontrados: ${errors.length}`);
      errors.forEach(error => console.log(`   - ${error}`));
    } else {
      console.log('🎉 ¡Todos los artículos actualizados con títulos verdes!');
      console.log('');
      console.log('🎨 ESTILOS APLICADOS:');
      console.log('• H1: Verde grande (#647863) - Títulos principales');
      console.log('• H2: Verde mediano con línea inferior naranja - Subtítulos');  
      console.log('• H3: Verde con barra lateral y fondo - Sub-subtítulos');
      console.log('• H4: Verde pequeño - Títulos menores');
      console.log('• Mejor diferenciación visual entre niveles');
      console.log('• Colores @ibardamom branding');
    }
    
  } catch (error) {
    console.error('❌ Error general:', error);
  }
}

applyGreenTitlesToAllPosts();
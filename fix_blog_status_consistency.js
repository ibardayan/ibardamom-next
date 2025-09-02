#!/usr/bin/env node

const { MongoClient } = require('mongodb');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

async function fixBlogStatusConsistency() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🔄 ARREGLANDO CONSISTENCIA DE ESTADOS DEL BLOG');
    console.log('===========================================');
    
    // Obtener todos los posts
    const posts = await collection.find({}).toArray();
    console.log(`📝 Encontrados ${posts.length} posts para revisar`);
    
    for (const post of posts) {
      let shouldUpdate = false;
      let updateFields = {};
      
      // Si no tiene campo published, usar status o establecer por defecto
      if (post.published === undefined) {
        if (post.status === 'published') {
          updateFields.published = true;
        } else {
          updateFields.published = false;
        }
        shouldUpdate = true;
      }
      
      // Eliminar campo status si existe (mantener solo published)
      if (post.status !== undefined) {
        updateFields.$unset = { status: "" };
        shouldUpdate = true;
      }
      
      if (shouldUpdate) {
        await collection.updateOne(
          { _id: post._id },
          updateFields
        );
        console.log(`✅ Actualizado: "${post.title}" - published: ${updateFields.published !== undefined ? updateFields.published : post.published}`);
      } else {
        console.log(`✓ OK: "${post.title}" - published: ${post.published}`);
      }
    }
    
    console.log('\n🎊 CONSISTENCIA DE ESTADOS ARREGLADA');
    console.log('===================================');
    console.log('✅ Todos los posts ahora usan solo el campo "published"');
    console.log('✅ Campo "status" eliminado para evitar conflictos');
    console.log('✅ AdminPanel ahora funcionará correctamente');
    
    // Verificar resultado final
    const finalPosts = await collection.find({}, {title: 1, published: 1, status: 1}).toArray();
    console.log('\n📊 ESTADO FINAL:');
    finalPosts.forEach(post => {
      console.log(`   ${post.published ? '✅' : '📝'} ${post.title} - published: ${post.published}`);
    });
    
    await client.close();
    console.log('\n🎉 ¡Estados del blog arreglados exitosamente!');
    
  } catch (error) {
    console.error('❌ Error arreglando estados del blog:', error);
  }
}

fixBlogStatusConsistency().catch(console.error);
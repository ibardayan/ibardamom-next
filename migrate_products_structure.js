const { MongoClient } = require('mongodb');
require('dotenv').config();

async function migrateProductsToNewStructure() {
  const client = new MongoClient(process.env.MONGO_URL);
  
  try {
    await client.connect();
    const db = client.db('ibardamom');
    const collection = db.collection('products');
    
    console.log('🔄 Iniciando migración de productos...');
    
    // Obtener todos los productos
    const products = await collection.find({}).toArray();
    console.log(`📦 Encontrados ${products.length} productos para migrar`);
    
    for (const product of products) {
      const updates = {};
      
      // Si no tiene shortDescription, crearla desde description
      if (!product.shortDescription && product.description) {
        // Limpiar HTML y tomar primeras palabras
        const cleanText = product.description
          .replace(/<[^>]*>/g, '') // Remover HTML
          .replace(/\s+/g, ' ')    // Normalizar espacios
          .trim();
        
        // Crear descripción corta (primeras 150 caracteres)
        const shortDesc = cleanText.length > 150 
          ? cleanText.substring(0, 150) + '...'
          : cleanText;
          
        updates.shortDescription = shortDesc;
      }
      
      // Asegurar que variants existe
      if (!product.variants) {
        updates.variants = [{ color: 'General', stock: product.stock || 0 }];
        updates.totalStock = product.stock || 0;
      }
      
      // Agregar campos faltantes
      if (product.cost === undefined) {
        updates.cost = 0;
      }
      
      if (product.profit === undefined && product.price && updates.cost !== undefined) {
        updates.profit = product.price - (updates.cost || product.cost || 0);
      }
      
      // Actualizar si hay cambios
      if (Object.keys(updates).length > 0) {
        await collection.updateOne(
          { id: product.id },
          { $set: updates }
        );
        console.log(`✅ Migrado: ${product.name}`);
        console.log(`   - Short: "${updates.shortDescription || 'existía'}"`);
        console.log(`   - Variants: ${JSON.stringify(updates.variants || 'existían')}`);
      }
    }
    
    console.log('🎉 ¡Migración completada exitosamente!');
    
  } catch (error) {
    console.error('❌ Error en migración:', error);
  } finally {
    await client.close();
  }
}

// Ejecutar migración
migrateProductsToNewStructure().catch(console.error);
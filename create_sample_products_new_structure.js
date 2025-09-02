const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

async function createSampleProducts() {
  const client = new MongoClient(process.env.MONGO_URL);
  
  try {
    await client.connect();
    const db = client.db('ibardamom');
    const collection = db.collection('products');
    
    console.log('🔄 Creando productos de ejemplo con nueva estructura...');
    
    const sampleProducts = [
      {
        id: uuidv4(),
        name: 'Ebook: Alimentación Complementaria',
        shortDescription: 'Guía completa para introducir alimentos sólidos de forma segura y saludable.',
        description: `
          <h2>📚 La Guía Más Completa de Alimentación Complementaria</h2>
          <p><strong>¡Todo lo que necesitas saber en un solo lugar!</strong></p>
          
          <h3>✅ Lo que incluye:</h3>
          <ul>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Plan de introducción paso a paso</li>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Recetas adaptadas por edad</li>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Consejos de seguridad alimentaria</li>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Tablas de desarrollo infantil</li>
          </ul>
        `,
        price: 25.00,
        cost: 5.00,
        profit: 20.00,
        profitMargin: 400.00,
        currency: 'USD',
        category: 'Ebooks',
        images: [
          'https://images.unsplash.com/photo-1544033527-78f3d8e7f3b4?w=500&h=300&fit=crop',
          'https://images.unsplash.com/photo-1609501676725-7186f734b2f1?w=500&h=300&fit=crop'
        ],
        variants: [
          { color: 'Digital PDF', stock: 100 },
          { color: 'Digital + Audio', stock: 50 }
        ],
        totalStock: 150,
        active: true,
        featured: true,
        createdAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Snacks Saludables para Bebés',
        shortDescription: 'Pack de snacks naturales sin azúcar añadido, perfectos para bebés de 8+ meses.',
        description: `
          <h2>🍪 Snacks 100% Naturales para Bebés</h2>
          <p><strong>Sin conservantes, sin azúcar añadido, solo ingredientes naturales</strong></p>
          
          <h3>✅ Características:</h3>
          <ul>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Apropiado para bebés de 8+ meses</li>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Sin gluten, sin lácteos</li>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Textura perfecta para desarrollo</li>
            <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #10b981; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px;">✓</span>Empaque individual para frescura</li>
          </ul>
        `,
        price: 15.00,
        cost: 8.50,
        profit: 6.50,
        profitMargin: 76.47,
        currency: 'USD',
        category: 'Snacks',
        images: [
          'https://images.unsplash.com/photo-1587736804907-02e4b5379563?w=500&h=300&fit=crop',
          'https://images.unsplash.com/photo-1603909595820-0b972bf0d030?w=500&h=300&fit=crop'
        ],
        variants: [
          { color: 'Sabor Manzana', stock: 25 },
          { color: 'Sabor Plátano', stock: 30 },
          { color: 'Mix de Sabores', stock: 15 }
        ],
        totalStock: 70,
        active: true,
        featured: false,
        createdAt: new Date()
      }
    ];
    
    // Insertar productos
    for (const product of sampleProducts) {
      await collection.insertOne(product);
      console.log(`✅ Creado: ${product.name}`);
      console.log(`   - Short: "${product.shortDescription}"`);
      console.log(`   - Variants: ${product.variants.map(v => v.color).join(', ')}`);
      console.log(`   - Images: ${product.images.length}`);
    }
    
    console.log('🎉 ¡Productos de ejemplo creados exitosamente!');
    
  } catch (error) {
    console.error('❌ Error creando productos:', error);
  } finally {
    await client.close();
  }
}

// Ejecutar
createSampleProducts().catch(console.error);
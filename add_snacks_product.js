const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'ibardamom_db';

async function addSnacksProduct() {
  let client;
  
  try {
    console.log('🚀 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    const db = client.db(dbName);
    
    console.log('📦 Adding snacks product...');
    
    // Product images from uploaded assets
    const productImages = [
      'https://customer-assets.emergentagent.com/job_blog-format-fix/artifacts/oqrxq99w_snacks.webp', // Main product image (cream/beige)
      'https://customer-assets.emergentagent.com/job_blog-format-fix/artifacts/lozosqwn_snacks%20rosado.webp', // Pink variation
      'https://customer-assets.emergentagent.com/job_blog-format-fix/artifacts/z486nklc_Snacks%20negro.webp', // Black variation
      'https://customer-assets.emergentagent.com/job_blog-format-fix/artifacts/bqsu4xc2_snacks%20medidas.webp' // Size measurements image
    ];
    
    // Create the product based on user's specifications
    const snacksProduct = {
      id: uuidv4(),
      name: 'Bolsa de Snacks "SNACKS" con Cremallera',
      description: `Bolsa de bocadillos con doble cremallera de gran capacidad, estuche de maquillaje transparente con letra de chenilla varsity, bolsa de maquillaje impermeable de PU para viaje para hombres y mujeres - Sin aroma.

<strong>Características principales:</strong>
• Material impermeable de PU de alta calidad
• Doble cremallera para mayor seguridad
• Ventana transparente para fácil identificación del contenido
• Letras "SNACKS" en chenilla varsity colorida
• Diseño unisex perfecto para viajes
• Sin aroma para mayor comodidad

<strong>Dimensiones:</strong>
• Alto: 6.3in/16cm
• Ancho: 11.8in/30cm
• Profundidad: 8.27in/21cm

<strong>Disponible en colores:</strong>
• Blanco/Crema (principal)
• Rosa pastel
• Negro elegante

<strong>Usos recomendados:</strong>
• Organización de snacks y bocadillos
• Estuche de maquillaje de viaje
• Artículos de tocador
• Organización general
• Regalo perfecto para cualquier ocasión`,
      price: 25.00,
      cost: 10.55, // User specified cost
      currency: 'USD',
      category: 'productos-fisicos',
      productType: 'physical',
      images: productImages,
      featured: true,
      active: true,
      stock: 50, // Available inventory
      sku: 'SNACKS-BAG-001',
      tags: ['snacks', 'bolsa', 'viaje', 'organizador', 'maquillaje', 'impermeable', 'cremallera'],
      
      // Calculated profit fields
      profit: 25.00 - 10.55, // $14.45
      profitMargin: ((25.00 - 10.55) / 10.55) * 100, // 137.0% margin
      
      // Product variants for different colors
      variants: [
        {
          id: uuidv4(),
          name: 'Color',
          options: ['Blanco/Crema', 'Rosa Pastel', 'Negro Elegante'],
          prices: {
            'Blanco/Crema': 25.00,
            'Rosa Pastel': 25.00,
            'Negro Elegante': 25.00
          }
        }
      ],
      
      // Shipping and handling info
      shipping: {
        weight: 0.3, // kg
        dimensions: {
          length: 30,
          width: 21,
          height: 16
        },
        shippingClass: 'standard'
      },
      
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Insert the product
    const result = await db.collection('products').insertOne(snacksProduct);
    
    if (result.insertedId) {
      console.log('✅ Snacks product added successfully!');
      console.log(`📦 Product ID: ${snacksProduct.id}`);
      console.log(`💰 Price: $${snacksProduct.price}`);
      console.log(`💸 Cost: $${snacksProduct.cost}`);
      console.log(`📊 Profit: $${snacksProduct.profit.toFixed(2)}`);
      console.log(`📈 Profit Margin: ${snacksProduct.profitMargin.toFixed(1)}%`);
      console.log(`🖼️  Images: ${snacksProduct.images.length} images added`);
      console.log(`🎨 Variants: ${snacksProduct.variants[0].options.length} color options`);
    } else {
      console.log('❌ Failed to add product');
    }
    
  } catch (error) {
    console.error('❌ Error adding snacks product:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Database connection closed');
    }
  }
}

// Run the function
if (require.main === module) {
  console.log('🏃‍♀️ Adding snacks product to @ibardamom store...');
  addSnacksProduct().then(() => {
    console.log('🎉 Done!');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
}

module.exports = { addSnacksProduct };
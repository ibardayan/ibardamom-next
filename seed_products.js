// Script para agregar productos y servicios a la base de datos
const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const products = [
  {
    id: "ebook-alimentacion-complementaria", // Use static ID that frontend expects
    name: "Ebook Completo de Alimentación Complementaria",
    description: "Guía completa para introducir la alimentación complementaria de manera segura y saludable. Incluye más de 50 recetas, tablas de introducción de alimentos por edades y tips prácticos para el día a día.",
    price: 25,
    currency: "USD",
    images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/04oedqwk_EBOOK%20PARA%20ASESORIA%20%20ALIMENTACION%20COMPLEMENTARIA%20%28Documento%20encuadernado%29.png"],
    productType: "digital",
    category: "ebooks",
    featured: true,
    fileUrl: "/digital-products/ebook-alimentacion-complementaria.pdf",
    fileSize: 15728640, // 15MB
    features: [
      "Más de 50 recetas adaptadas por edades",
      "Tablas de introducción de alimentos",
      "Tips de seguridad y BLW",
      "Lista de utensilios recomendados",
      "Guía de señales de alerta"
    ],
    tags: ["BLW", "alimentacion-complementaria", "recetas", "guia-completa"],
    active: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const services = [
  {
    id: uuidv4(),
    name: "Asesoría Virtual Personalizada",
    description: "Ideal para familias que están por comenzar o que ya iniciaron y tienen dudas sobre la alimentación complementaria.",
    price: 70,
    currency: "USD",
    images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/92kl3kks_1.png"],
    productType: "service",
    category: "consultoria",
    duration: "60 minutos",
    delivery: "virtual",
    featured: true,
    includes: [
      "1 sesión virtual 1:1 para resolver dudas",
      "Ebook completo de alimentación complementaria",
      "Duración: 60 minutos"
    ],
    idealFor: "Familias que están iniciando o tienen dudas específicas",
    tags: ["asesoria", "virtual", "personalizada", "BLW"],
    active: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    name: "Asesoría Gold Virtual Personalizada",
    description: "Perfecto para quienes quieren sentirse acompañados, resolver dudas en el camino y construir hábitos saludables desde el inicio.",
    price: 200,
    currency: "USD",
    images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/mixw2hfw_2.png"],
    productType: "service",
    category: "consultoria-premium",
    duration: "9 semanas",
    delivery: "virtual",
    featured: true,
    popular: true,
    includes: [
      "Todo lo del plan básico",
      "9 menús semanales personalizados según la etapa del bebé",
      "Acompañamiento por WhatsApp durante 9 semanas",
      "Herramientas imprimibles (checklists, planificadores)",
      "Lista de alimentos introducidos personalizada"
    ],
    idealFor: "Familias que desean acompañamiento completo durante 9 semanas",
    tags: ["asesoria", "gold", "premium", "acompañamiento", "whatsapp"],
    active: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    name: "Un Mes de Menú",
    description: "Ideal para familias que están por comenzar o que ya iniciaron y solo quieren tener una guía con un menú semanal.",
    price: 40,
    currency: "USD",
    images: ["https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/q603l0yz_3.png"],
    productType: "service",
    category: "menus",
    duration: "1 mes",
    delivery: "digital",
    includes: [
      "1 menú semanal que se entrega todos los viernes",
      "Recetas adaptadas para la etapa del bebé",
      "Lista de compras semanal",
      "Tips de preparación"
    ],
    idealFor: "Familias que necesitan organización en la planificación semanal",
    tags: ["menu", "semanal", "planificacion", "organizacion"],
    active: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

async function seedProducts() {
  const client = new MongoClient(process.env.MONGO_URL || 'mongodb://localhost:27017');
  
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || 'ibardamom_db');
    
    // Clear existing products and services
    await db.collection('products').deleteMany({});
    await db.collection('services').deleteMany({});
    
    // Insert products
    const productsResult = await db.collection('products').insertMany(products);
    console.log(`✅ Successfully inserted ${productsResult.insertedCount} products!`);
    
    // Insert services
    const servicesResult = await db.collection('services').insertMany(services);
    console.log(`✅ Successfully inserted ${servicesResult.insertedCount} services!`);
    
    // Display the products and services
    console.log('\n📦 PRODUCTOS:');
    products.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - $${product.price} USD`);
    });
    
    console.log('\n💼 SERVICIOS:');
    services.forEach((service, index) => {
      console.log(`${index + 1}. ${service.name} - $${service.price} USD`);
    });
    
  } catch (error) {
    console.error('❌ Error seeding products/services:', error);
  } finally {
    await client.close();
  }
}

// Run the seed function
seedProducts().catch(console.error);

module.exports = { products, services, seedProducts };
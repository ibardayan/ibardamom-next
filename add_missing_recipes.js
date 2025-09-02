require('dotenv').config();
const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const url = process.env.MONGO_URL;
const dbName = process.env.DB_NAME || 'ibardamom_db';

const missingRecipes = [
  {
    id: uuidv4(),
    title: "Orzo cremoso con vegetales",
    category: "Almuerzos y cenas",
    prepTime: "25 min",
    servings: "2-3 porciones",
    ageGroup: "8+ meses",
    difficulty: "fácil", 
    description: "Pasta orzo cremosa cargada de vegetales nutritivos, ideal para toda la familia.",
    ingredients: [
      "100 g de pasta orzo",
      "400 ml de caldo de vegetales",
      "1 zanahoria pequeña rallada",
      "1/2 calabacín rallado",
      "1 cdta de mantequilla sin sal",
      "1 puñado de parmesano rallado (opcional, después del año)"
    ],
    instructions: [
      "Calentar el caldo y añadir el orzo junto con la zanahoria y el calabacín.",
      "Cocinar removiendo hasta que la pasta esté lista.",
      "Incorporar la mantequilla y el parmesano (si aplica)."
    ],
    nutritionalInfo: "Beta-caroteno, fibra y vitaminas",
    blwNotes: "Como un risotto pero más fácil. Se puede hacer con cualquier vegetal.",
    tags: ["one pot", "comfort food", "vegetales"],
    image: "https://images.unsplash.com/photo-1563379091339-03246978d1ca?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Orzo cremoso con brócoli", 
    category: "Almuerzos y cenas",
    prepTime: "20 min",
    servings: "2-3 porciones",
    ageGroup: "8+ meses",
    difficulty: "fácil",
    description: "Versión verde del orzo cremoso, rico en nutrientes esenciales.",
    ingredients: [
      "100–150 g de pasta orzo",
      "1 puñado de brócoli en ramitos",
      "1–2 cdas de queso crema o mascarpone (opción sin sal para menores de 1 año)"
    ],
    instructions: [
      "Cocinar el orzo en agua o caldo.",
      "Añadir los floretes de brócoli.",
      "Escurrir y mezclar con el queso crema o mascarpone."
    ],
    nutritionalInfo: "Vitamina C, vitamina K e hierro",
    blwNotes: "Super rápido de hacer. Los niños aman el brócoli así.",
    tags: ["rápido", "verde", "cremoso"],
    image: "https://images.unsplash.com/photo-1609501676725-7186f648e4b2?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Pasta cremosa con espinaca",
    category: "Almuerzos y cenas", 
    prepTime: "15 min",
    servings: "1-2 porciones",
    ageGroup: "8+ meses",
    difficulty: "fácil",
    description: "Pasta verde cremosa que es una excelente forma de introducir espinacas.",
    ingredients: [
      "50–60 g de pasta seca",
      "1 puñado de espinaca fresca",
      "2 cdas de queso crema o crema vegana",
      "1 cda de parmesano rallado (opcional, después del año)"
    ],
    instructions: [
      "Cocinar la pasta según indicaciones.",
      "Escurrir y mezclar con la espinaca fresca para que se ablande.",
      "Añadir el queso crema y el parmesano, mezclar bien."
    ],
    nutritionalInfo: "Hierro, ácido fólico y antioxidantes",
    blwNotes: "La espinaca se cocina con el calor de la pasta. Agregar un poco de agua de cocción si queda seco.",
    tags: ["súper rápido", "verde", "hierro"],
    image: "https://images.unsplash.com/photo-1572441713132-51c75654db73?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Mac and cheese de camote",
    category: "Almuerzos y cenas",
    prepTime: "20 min", 
    servings: "2-3 porciones",
    ageGroup: "10+ meses",
    difficulty: "fácil",
    description: "Una versión más nutritiva del mac and cheese tradicional, con el dulce natural del camote.",
    ingredients: [
      "80 g de pasta corta (3/4 taza)",
      "80 g de camote cocido y hecho puré (1/2 taza)",
      "60 g de queso rallado (1/2 taza, después del año)",
      "100 ml de leche tibia (1/2 taza)"
    ],
    instructions: [
      "Cocinar la pasta según indicaciones del paquete.",
      "En una olla, mezclar el puré de camote con la leche tibia.",
      "Añadir la pasta y el queso rallado, remover hasta integrar.",
      "Servir tibio."
    ],
    nutritionalInfo: "Beta-caroteno, fibra y calcio",
    blwNotes: "Más nutritivo que el tradicional. Se puede hacer sin queso para menores de 1 año.",
    tags: ["comfort food", "nutritivo", "familiar"],
    image: "https://images.unsplash.com/photo-1574635411775-b8d3ba0fd743?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

async function addMissingRecipes() {
  let client;
  
  try {
    console.log(`🔗 Agregando las 4 recetas faltantes...`);
    
    client = new MongoClient(url);
    await client.connect();
    console.log('✅ Conectado a MongoDB');
    
    const db = client.db(dbName);
    const collection = db.collection('recipes');
    
    // Verificar recetas existentes
    const existingCount = await collection.countDocuments();
    console.log(`📊 Recetas antes: ${existingCount}`);
    
    // Insertar las recetas faltantes
    const result = await collection.insertMany(missingRecipes);
    console.log(`🎉 Se agregaron ${result.insertedCount} recetas faltantes`);
    
    // Verificar el total final
    const finalCount = await collection.countDocuments();
    console.log(`📊 Total final: ${finalCount}`);
    
    // Mostrar las recetas agregadas
    missingRecipes.forEach((recipe, index) => {
      console.log(`   ${index + 1}. ${recipe.title}`);
    });
    
    console.log('✅ ¡Ahora sí están las 12 recetas completas!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Conexión cerrada');
    }
  }
}

addMissingRecipes();
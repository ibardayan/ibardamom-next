// Script para agregar recetas de muestra a la base de datos
const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const sampleRecipes = [
  {
    id: uuidv4(),
    title: "Papilla de Manzana y Canela",
    description: "Una deliciosa combinación perfecta para primeros sabores dulces y naturales.",
    image: "https://images.pexels.com/photos/5965667/pexels-photo-5965667.jpeg",
    category: "Frutas",
    ageGroup: "6+ meses",
    time: "15 min",
    portions: "2-3",
    rating: 4.8,
    ratingCount: 25,
    isFavorite: false,
    ingredients: "2 manzanas dulces, 1 pizca de canela en polvo, 50ml de agua",
    instructions: "1. Pelar y cortar las manzanas en trozos pequeños\n2. Cocinar al vapor durante 10 minutos hasta que estén tiernas\n3. Triturar hasta obtener la textura deseada\n4. Añadir una pizca de canela\n5. Servir tibio",
    prepTime: 5,
    cookTime: 10,
    servings: 3,
    difficulty: "Fácil",
    nutritionalInfo: {
      calories: 60,
      protein: 0.3,
      carbs: 15,
      fat: 0.2,
      fiber: 2.5
    },
    allergens: [],
    tags: ["BLW", "primera-comida", "sin-azucar"],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Bastones de Brócoli al Vapor",
    description: "Perfectos para que el bebé explore texturas y practique la pinza.",
    image: "https://images.pexels.com/photos/15926651/pexels-photo-15926651.jpeg",
    category: "Verduras",
    ageGroup: "8+ meses",
    time: "10 min",
    portions: "1-2",
    rating: 4.6,
    ratingCount: 18,
    isFavorite: false,
    ingredients: "1 cabeza de brócoli fresco",
    instructions: "1. Cortar el brócoli en bastones del tamaño del puño del bebé\n2. Cocinar al vapor durante 8-10 minutos hasta que esté tierno pero firme\n3. Dejar enfriar antes de servir\n4. El bebé debe poder aplastarlos con la lengua",
    prepTime: 3,
    cookTime: 8,
    servings: 2,
    difficulty: "Muy Fácil",
    nutritionalInfo: {
      calories: 25,
      protein: 3,
      carbs: 5,
      fat: 0.3,
      fiber: 2.6
    },
    allergens: [],
    tags: ["BLW", "finger-food", "verde", "hierro"],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Mini Tortitas de Avena",
    description: "Sin azúcar añadido, perfectas para el desayuno o merienda.",
    image: "https://images.pexels.com/photos/5965667/pexels-photo-5965667.jpeg",
    category: "Desayunos",
    ageGroup: "10+ meses",
    time: "20 min",
    portions: "4-6",
    rating: 4.9,
    ratingCount: 32,
    isFavorite: false,
    ingredients: "1 taza de avena molida, 1 plátano maduro, 1 huevo, 100ml de leche materna o fórmula, 1 pizca de canela",
    instructions: "1. Triturar el plátano hasta hacerlo puré\n2. Mezclar con el huevo batido\n3. Añadir la avena molida y la leche\n4. Agregar canela al gusto\n5. Formar mini tortitas en sartén antiadherente\n6. Cocinar 3 minutos por cada lado",
    prepTime: 10,
    cookTime: 10,
    servings: 6,
    difficulty: "Fácil",
    nutritionalInfo: {
      calories: 85,
      protein: 4,
      carbs: 12,
      fat: 2.5,
      fiber: 2
    },
    allergens: ["huevo", "gluten"],
    tags: ["BLW", "desayuno", "sin-azucar", "avena"],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Puré de Calabaza y Zanahoria",
    description: "Rico en betacarotenos y con un sabor dulce natural que encanta a los bebés.",
    image: "https://images.pexels.com/photos/15926651/pexels-photo-15926651.jpeg",
    category: "Verduras",
    ageGroup: "6+ meses",
    time: "25 min",
    portions: "3-4",
    rating: 4.7,
    ratingCount: 22,
    isFavorite: false,
    ingredients: "200g de calabaza, 2 zanahorias medianas, 100ml de agua o caldo de verduras",
    instructions: "1. Pelar y cortar la calabaza y zanahorias en cubos\n2. Cocinar al vapor durante 20 minutos\n3. Triturar hasta obtener la textura deseada\n4. Añadir líquido si es necesario\n5. Servir tibio",
    prepTime: 8,
    cookTime: 20,
    servings: 4,
    difficulty: "Fácil",
    nutritionalInfo: {
      calories: 45,
      protein: 1,
      carbs: 10,
      fat: 0.2,
      fiber: 3
    },
    allergens: [],
    tags: ["BLW", "betacarotenos", "naranja", "dulce-natural"],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Palitos de Pera Asada",
    description: "Suaves y dulces, ideales para bebés que están aprendiendo a masticar.",
    image: "https://images.pexels.com/photos/5965667/pexels-photo-5965667.jpeg",
    category: "Frutas",
    ageGroup: "8+ meses",
    time: "30 min",
    portions: "2-3",
    rating: 4.5,
    ratingCount: 15,
    isFavorite: false,
    ingredients: "2 peras maduras pero firmes, 1 pizca de canela",
    instructions: "1. Precalentar el horno a 180°C\n2. Cortar las peras en palitos gruesos\n3. Colocar en bandeja de horno\n4. Espolvorear con canela\n5. Hornear 25 minutos hasta que estén tiernas\n6. Dejar enfriar antes de servir",
    prepTime: 5,
    cookTime: 25,
    servings: 3,
    difficulty: "Fácil",
    nutritionalInfo: {
      calories: 70,
      protein: 0.4,
      carbs: 18,
      fat: 0.2,
      fiber: 4
    },
    allergens: [],
    tags: ["BLW", "finger-food", "horno", "dulce"],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Pasta con Salsa de Tomate Natural",
    description: "Una introducción suave a los sabores mediterráneos para bebés mayores.",
    image: "https://images.pexels.com/photos/15926651/pexels-photo-15926651.jpeg",
    category: "Principales",
    ageGroup: "12+ meses",
    time: "25 min",
    portions: "2-3",
    rating: 4.8,
    ratingCount: 28,
    isFavorite: false,
    ingredients: "100g de pasta para bebés, 2 tomates maduros, 1 diente de ajo, 1 cucharada de aceite de oliva, albahaca fresca",
    instructions: "1. Cocinar la pasta según las instrucciones del paquete\n2. Pelar y triturar los tomates\n3. Saltear el ajo en aceite de oliva\n4. Añadir los tomates y cocinar 10 minutos\n5. Mezclar con la pasta\n6. Decorar con albahaca fresca",
    prepTime: 8,
    cookTime: 15,
    servings: 3,
    difficulty: "Intermedio",
    nutritionalInfo: {
      calories: 120,
      protein: 4,
      carbs: 20,
      fat: 3,
      fiber: 2
    },
    allergens: ["gluten"],
    tags: ["BLW", "mediterraneo", "tomate", "pasta"],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

async function seedDatabase() {
  const client = new MongoClient(process.env.MONGO_URL || 'mongodb://localhost:27017');
  
  try {
    await client.connect();
    const db = client.db(process.env.DB_NAME || 'ibardamom_db');
    
    // Clear existing recipes
    await db.collection('recipes').deleteMany({});
    
    // Insert sample recipes
    const result = await db.collection('recipes').insertMany(sampleRecipes);
    console.log(`✅ Successfully inserted ${result.insertedCount} sample recipes!`);
    
    // Display the recipes
    sampleRecipes.forEach((recipe, index) => {
      console.log(`${index + 1}. ${recipe.title} (${recipe.category} - ${recipe.ageGroup})`);
    });
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await client.close();
  }
}

// Run the seed function
seedDatabase().catch(console.error);

module.exports = { sampleRecipes, seedDatabase };
require('dotenv').config();
const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

// Usar exactamente la misma configuración que la API
const url = process.env.MONGO_URL;
const dbName = process.env.DB_NAME || 'ibardamom_db';

const recipes = [
  // DESAYUNOS Y MERIENDAS
  {
    id: uuidv4(),
    title: "Panqueques de banana y kiwi",
    category: "Desayunos y meriendas",
    prepTime: "15 min",
    servings: "2-3 porciones",
    ageGroup: "6+ meses",
    difficulty: "fácil",
    description: "Panqueques naturalmente dulces y nutritivos, perfectos para el desayuno de los más pequeños.",
    ingredients: [
      "1 banana madura pequeña",
      "1 kiwi maduro", 
      "50 g de harina (espelta o trigo)",
      "1 huevo",
      "1/2 cdta de polvo de hornear (opcional)",
      "Mantequilla o aceite de coco para cocinar"
    ],
    instructions: [
      "Triturar la banana y el kiwi hasta hacer puré.",
      "Añadir el huevo y batir bien.",
      "Incorporar la harina y el polvo de hornear.",
      "Cocinar por cucharadas en sartén antiadherente 2–3 min por lado."
    ],
    nutritionalInfo: "Rico en potasio, vitamina C y fibra natural",
    blwNotes: "Perfecto para baby-led weaning. Se pueden congelar para uso posterior.",
    tags: ["sin azúcar añadida", "vegetariano", "BLW"],
    image: "https://images.unsplash.com/photo-1506084868230-bb9d95c24759?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Muffins de banana y zanahoria",
    category: "Desayunos y meriendas", 
    prepTime: "35 min",
    servings: "8-10 muffins",
    ageGroup: "6+ meses",
    difficulty: "fácil",
    description: "Muffins suaves y naturalmente dulces, ideales para desayunos o meriendas saludables.",
    ingredients: [
      "2 bananas maduras (215 g aprox.)",
      "2 zanahorias cocidas (115 g)",
      "100 g de harina (3/4 taza aprox.)",
      "1 1/2 cditas de polvo de hornear",
      "2 huevos medianos",
      "Chips de chocolate (opcional, no para bebés)"
    ],
    instructions: [
      "Triturar las bananas y zanahorias cocidas.",
      "Añadir los huevos y batir.",
      "Incorporar la harina con el polvo de hornear.",
      "Verter en moldes y hornear a 180 °C por 20–25 min."
    ],
    nutritionalInfo: "Beta-caroteno, potasio y fibra",
    blwNotes: "Perfecto para el lunch box. Se conservan hasta 3 días.",
    tags: ["sin azúcar añadida", "vegetariano", "batch cooking"],
    image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Bizcocho saludable de desayuno", 
    category: "Desayunos y meriendas",
    prepTime: "40 min",
    servings: "6-8 porciones",
    ageGroup: "6+ meses",
    difficulty: "fácil",
    description: "Bizcocho esponjoso y nutritivo, perfecto para desayunos familiares.",
    ingredients: [
      "1 banana madura (1/2 taza puré aprox.)",
      "3 huevos",
      "1/2 taza de leche (100 ml)",
      "1 1/2 tazas de harina leudante (180 g)",
      "1 cdta de polvo de hornear (si la harina no es leudante)",
      "3–4 cdas de azúcar morena (opcional)",
      "Toppings opcionales: fresas, frambuesas, arándanos"
    ],
    instructions: [
      "Precalentar el horno a 180 °C.",
      "Machacar la banana y mezclarla con los huevos y la leche.",
      "Agregar la harina y el polvo de hornear.",
      "Verter la mezcla en un molde engrasado, añadir toppings.",
      "Hornear 25–30 min hasta que un palillo salga limpio."
    ],
    nutritionalInfo: "Proteínas, potasio y antioxidantes",
    blwNotes: "Desde los 6 meses sin azúcar. Congelable hasta 2 meses. Air fryer: 160 °C, 20–25 min (revisar a los 18 min).",
    tags: ["versátil", "congelable", "air fryer"],
    image: "https://images.unsplash.com/photo-1571115764595-644a1f56a55c?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Galletas de camote y manzana",
    category: "Desayunos y meriendas",
    prepTime: "35 min", 
    servings: "12-15 galletas",
    ageGroup: "6+ meses",
    difficulty: "fácil",
    description: "Galletas suaves y naturalmente dulces, perfectas para que los bebés practiquen la pinza.",
    ingredients: [
      "100 g de puré de manzana (2/3 taza)",
      "100 g de puré de camote (2/3 taza)", 
      "40 g de mantequilla o aceite (1/4 taza)",
      "180 g de harina leudante (1 1/2 tazas)"
    ],
    instructions: [
      "Precalentar el horno a 180 °C.",
      "Mezclar los purés con la mantequilla derretida.",
      "Añadir la harina y unir hasta formar masa.",
      "Formar galletitas, colocarlas en bandeja y hornear 20–25 min."
    ],
    nutritionalInfo: "Beta-caroteno, fibra y vitamina A",
    blwNotes: "Ideales para la práctica de la pinza. Se conservan hasta 1 semana.",
    tags: ["BLW", "sin azúcar añadida", "finger food"],
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },

  // ALMUERZOS Y CENAS
  {
    id: uuidv4(),
    title: "Pasta cremosa con tomate y queso crema",
    category: "Almuerzos y cenas",
    prepTime: "20 min",
    servings: "2-3 porciones", 
    ageGroup: "8+ meses",
    difficulty: "fácil",
    description: "Pasta cremosa y deliciosa que encanta a toda la familia.",
    ingredients: [
      "1 cda de aceite de oliva extra virgen",
      "1/4 de cebolla o 1 diente de ajo, picado",
      "150–200 g de tomates cherry, en cuartos",
      "2 cdas colmadas de queso crema",
      "150 g de pasta",
      "Queso parmesano al gusto (opcional, después del año)"
    ],
    instructions: [
      "Sofreír el ajo o la cebolla en aceite de oliva.",
      "Añadir los tomates y cocinar hasta que se ablanden.",
      "Incorporar el queso crema y mezclar bien.",
      "Agregar la pasta cocida y unir todo.",
      "Servir con parmesano rallado (opcional)."
    ],
    nutritionalInfo: "Licopeno, vitamina C y carbohidratos complejos",
    blwNotes: "Usar pasta integral para más fibra. Se puede hacer con crema vegana.",
    tags: ["familiar", "comfort food", "vegetariano"],
    image: "https://images.unsplash.com/photo-1621996346565-e3dbc68d2717?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Rollitos de brócoli y espinaca",
    category: "Almuerzos y cenas",
    prepTime: "15 min",
    servings: "8-10 rollitos",
    ageGroup: "8+ meses", 
    difficulty: "fácil",
    description: "Rollitos nutritivos perfectos para introducir vegetales verdes de forma divertida.",
    ingredients: [
      "1 huevo grande",
      "1 puñado de espinaca fresca",
      "1–2 ramitos pequeños de brócoli (crudo o al vapor)",
      "1 puñado pequeño de queso rallado (opcional, después del año)",
      "1 cdita de aceite de oliva"
    ],
    instructions: [
      "Picar el brócoli y la espinaca.",
      "Batir el huevo y mezclar con las verduras y el queso.",
      "Calentar una sartén antiadherente con aceite.",
      "Formar rollitos pequeños con la mezcla y cocinar hasta dorar."
    ],
    nutritionalInfo: "Hierro, ácido fólico y vitamina K",
    blwNotes: "Perfectos para finger food. Se pueden hacer en el horno también.",
    tags: ["verde", "BLW", "proteínas"],
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },

  // SNACKS Y ACOMPAÑAMIENTOS
  {
    id: uuidv4(),
    title: "Breadsticks de camote y zanahoria",
    category: "Snacks y acompañamientos",
    prepTime: "50 min",
    servings: "15-20 breadsticks",
    ageGroup: "6+ meses",
    difficulty: "media",
    description: "Breadsticks caseros perfectos para la dentición y como snack saludable.",
    ingredients: [
      "2/3 taza de puré de camote cocido (150 g)",
      "1/2 taza de puré de zanahoria cocida (100 g)",
      "1 1/2 tazas de harina (200 g aprox.)",
      "2 cditas de polvo de hornear",
      "3 cdas de mantequilla sin sal, derretida"
    ],
    instructions: [
      "Precalentar el horno a 180 °C.",
      "Mezclar el puré de camote y zanahoria con la mantequilla.",
      "Agregar la harina con el polvo de hornear hasta formar una masa suave.",
      "Estirar la masa (1–1.5 cm de grosor) sobre papel manteca.",
      "Cortar en tiras tipo breadsticks.",
      "Hornear 25–40 minutos hasta que los bordes estén dorados.",
      "Dejar enfriar antes de servir."
    ],
    nutritionalInfo: "Beta-caroteno, vitamina A y fibra",
    blwNotes: "Apto desde los 6 meses. Se conservan 2–3 días en envase hermético o hasta 2 meses en congelador.",
    tags: ["dentición", "BLW", "congelable"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: uuidv4(),
    title: "Omelette de brócoli",
    category: "Snacks y acompañamientos",
    prepTime: "12 min",
    servings: "2-3 porciones",
    ageGroup: "8+ meses", 
    difficulty: "fácil",
    description: "Omelette nutritivo perfecto como finger food o snack proteico.",
    ingredients: [
      "2 huevos",
      "1–2 ramitos de brócoli crudo, picado",
      "2 cdas de harina leudante",
      "1 cda de queso rallado (opcional, después del año)",
      "1 cdita de aceite de oliva o mantequilla para cocinar"
    ],
    instructions: [
      "Batir los huevos y añadir el brócoli, la harina y el queso.",
      "Calentar el aceite en una sartén y verter la mezcla.",
      "Cocinar a fuego medio hasta que cuaje.",
      "Voltear con cuidado y cocinar unos minutos más."
    ],
    nutritionalInfo: "Proteínas, vitamina C y vitamina K",
    blwNotes: "Se puede cortar en tiras para BLW. Perfecto para usar brócoli que sobró.",
    tags: ["proteínas", "finger food", "rápido"],
    image: "https://images.unsplash.com/photo-1568055438537-cd2d6267f887?w=400",
    author: "Creciendo Juntos - @ibardamom",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

async function addRecipesToCorrectDB() {
  let client;
  
  try {
    console.log(`🔗 Conectando a: ${url}`);
    console.log(`📁 Base de datos: ${dbName}`);
    
    client = new MongoClient(url);
    await client.connect();
    console.log('✅ Conectado a MongoDB');
    
    const db = client.db(dbName);
    const collection = db.collection('recipes');
    
    // Verificar recetas existentes
    const existingCount = await collection.countDocuments();
    console.log(`📊 Recetas existentes: ${existingCount}`);
    
    // Insertar las nuevas recetas
    const result = await collection.insertMany(recipes);
    console.log(`🎉 Se agregaron ${result.insertedCount} recetas nuevas`);
    
    // Verificar el total
    const newCount = await collection.countDocuments();
    console.log(`📊 Total de recetas ahora: ${newCount}`);
    
    // Mostrar resumen por categorías
    const categories = [...new Set(recipes.map(r => r.category))];
    for (const category of categories) {
      const count = recipes.filter(r => r.category === category).length;
      console.log(`   📁 Agregadas en ${category}: ${count} recetas`);
    }
    
    console.log('✅ ¡Recetas agregadas a la base de datos correcta!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Conexión cerrada');
    }
  }
}

addRecipesToCorrectDB();
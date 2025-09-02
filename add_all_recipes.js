require('dotenv').config();
const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const url = process.env.MONGO_URL || 'mongodb://localhost:27017/ibardamom';

const recipes = [
  // DESAYUNOS Y MERIENDAS
  {
    id: uuidv4(),
    title: "Panqueques de banana y kiwi",
    category: "Desayunos y meriendas",
    prepTime: "15 min",
    servings: "2-3 porciones",
    ageRange: "6+ meses",
    difficulty: "Fácil",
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
    tips: [
      "Perfecto para baby-led weaning",
      "Se pueden congelar para uso posterior"
    ],
    nutritionalBenefits: ["Rico en potasio", "Vitamina C", "Fibra natural"],
    tags: ["Sin azúcar añadida", "Vegetariano", "BLW"],
    image: "https://images.unsplash.com/photo-1506084868230-bb9d95c24759?w=400"
  },
  {
    id: uuidv4(),
    title: "Muffins de banana y zanahoria",
    category: "Desayunos y meriendas", 
    prepTime: "35 min",
    servings: "8-10 muffins",
    ageRange: "6+ meses",
    difficulty: "Fácil",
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
    tips: [
      "Perfecto para el lunch box",
      "Se conservan hasta 3 días"
    ],
    nutritionalBenefits: ["Beta-caroteno", "Potasio", "Fibra"],
    tags: ["Sin azúcar añadida", "Vegetariano", "Batch cooking"],
    image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400"
  },
  {
    id: uuidv4(),
    title: "Bizcocho saludable de desayuno", 
    category: "Desayunos y meriendas",
    prepTime: "40 min",
    servings: "6-8 porciones",
    ageRange: "6+ meses",
    difficulty: "Fácil",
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
    tips: [
      "Desde los 6 meses sin azúcar",
      "Congelable hasta 2 meses",
      "Air fryer: 160 °C, 20–25 min (revisar a los 18 min)"
    ],
    nutritionalBenefits: ["Proteínas", "Potasio", "Antioxidantes"],
    tags: ["Versatil", "Congelable", "Air fryer"],
    image: "https://images.unsplash.com/photo-1571115764595-644a1f56a55c?w=400"
  },
  {
    id: uuidv4(),
    title: "Galletas de camote y manzana",
    category: "Desayunos y meriendas",
    prepTime: "35 min", 
    servings: "12-15 galletas",
    ageRange: "6+ meses",
    difficulty: "Fácil",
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
    tips: [
      "Ideales para la práctica de la pinza",
      "Se conservan hasta 1 semana"
    ],
    nutritionalBenefits: ["Beta-caroteno", "Fibra", "Vitamina A"],
    tags: ["BLW", "Sin azúcar añadida", "Finger food"],
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400"
  },

  // ALMUERZOS Y CENAS
  {
    id: uuidv4(),
    title: "Pasta cremosa con tomate y queso crema",
    category: "Almuerzos y cenas",
    prepTime: "20 min",
    servings: "2-3 porciones", 
    ageRange: "8+ meses",
    difficulty: "Fácil",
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
    tips: [
      "Usar pasta integral para más fibra",
      "Se puede hacer con crema vegana"
    ],
    nutritionalBenefits: ["Licopeno", "Vitamina C", "Carbohidratos complejos"],
    tags: ["Familiar", "Comfort food", "Vegetariano"],
    image: "https://images.unsplash.com/photo-1621996346565-e3dbc68d2717?w=400"
  },
  {
    id: uuidv4(),
    title: "Rollitos de brócoli y espinaca",
    category: "Almuerzos y cenas",
    prepTime: "15 min",
    servings: "8-10 rollitos",
    ageRange: "8+ meses", 
    difficulty: "Fácil",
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
    tips: [
      "Perfectos para finger food",
      "Se pueden hacer en el horno también"
    ],
    nutritionalBenefits: ["Hierro", "Ácido fólico", "Vitamina K"],
    tags: ["Verde", "BLW", "Proteínas"],
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400"
  },
  {
    id: uuidv4(),
    title: "Orzo cremoso con vegetales",
    category: "Almuerzos y cenas",
    prepTime: "25 min",
    servings: "2-3 porciones",
    ageRange: "8+ meses",
    difficulty: "Fácil", 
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
    tips: [
      "Como un risotto pero más fácil",
      "Se puede hacer con cualquier vegetal"
    ],
    nutritionalBenefits: ["Beta-caroteno", "Fibra", "Vitaminas"],
    tags: ["One pot", "Comfort food", "Vegetales"],
    image: "https://images.unsplash.com/photo-1563379091339-03246978d1ca?w=400"
  },
  {
    id: uuidv4(),
    title: "Orzo cremoso con brócoli", 
    category: "Almuerzos y cenas",
    prepTime: "20 min",
    servings: "2-3 porciones",
    ageRange: "8+ meses",
    difficulty: "Fácil",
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
    tips: [
      "Super rápido de hacer",
      "Los niños aman el brócoli así"
    ],
    nutritionalBenefits: ["Vitamina C", "Vitamina K", "Hierro"],
    tags: ["Rápido", "Verde", "Cremoso"],
    image: "https://images.unsplash.com/photo-1609501676725-7186f648e4b2?w=400"
  },
  {
    id: uuidv4(),
    title: "Pasta cremosa con espinaca",
    category: "Almuerzos y cenas", 
    prepTime: "15 min",
    servings: "1-2 porciones",
    ageRange: "8+ meses",
    difficulty: "Fácil",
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
    tips: [
      "La espinaca se cocina con el calor de la pasta",
      "Agregar un poco de agua de cocción si queda seco"
    ],
    nutritionalBenefits: ["Hierro", "Ácido fólico", "Antioxidantes"],
    tags: ["Súper rápido", "Verde", "Hierro"],
    image: "https://images.unsplash.com/photo-1572441713132-51c75654db73?w=400"
  },
  {
    id: uuidv4(),
    title: "Mac and cheese de camote",
    category: "Almuerzos y cenas",
    prepTime: "20 min", 
    servings: "2-3 porciones",
    ageRange: "10+ meses",
    difficulty: "Fácil",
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
    tips: [
      "Más nutritivo que el tradicional",
      "Se puede hacer sin queso para menores de 1 año"
    ],
    nutritionalBenefits: ["Beta-caroteno", "Fibra", "Calcio"],
    tags: ["Comfort food", "Nutritivo", "Familiar"],
    image: "https://images.unsplash.com/photo-1574635411775-b8d3ba0fd743?w=400"
  },

  // SNACKS Y ACOMPAÑAMIENTOS
  {
    id: uuidv4(),
    title: "Breadsticks de camote y zanahoria",
    category: "Snacks y acompañamientos",
    prepTime: "50 min",
    servings: "15-20 breadsticks",
    ageRange: "6+ meses",
    difficulty: "Media",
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
    tips: [
      "Apto desde los 6 meses",
      "Se conservan 2–3 días en envase hermético o hasta 2 meses en congelador"
    ],
    nutritionalBenefits: ["Beta-caroteno", "Vitamina A", "Fibra"],
    tags: ["Dentición", "BLW", "Congelable"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400"
  },
  {
    id: uuidv4(),
    title: "Omelette de brócoli",
    category: "Snacks y acompañamientos",
    prepTime: "12 min",
    servings: "2-3 porciones",
    ageRange: "8+ meses", 
    difficulty: "Fácil",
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
    tips: [
      "Se puede cortar en tiras para BLW",
      "Perfecto para usar brócoli que sobró"
    ],
    nutritionalBenefits: ["Proteínas", "Vitamina C", "Vitamina K"],
    tags: ["Proteínas", "Finger food", "Rápido"],
    image: "https://images.unsplash.com/photo-1568055438537-cd2d6267f887?w=400"
  }
];

async function addRecipes() {
  let client;
  
  try {
    client = new MongoClient(url);
    await client.connect();
    console.log('✅ Conectado a MongoDB');
    
    const db = client.db();
    const collection = db.collection('recipes');
    
    // Verificar si ya existen algunas recetas para evitar duplicados
    const existingCount = await collection.countDocuments();
    console.log(`📊 Recetas existentes: ${existingCount}`);
    
    // Insertar todas las recetas
    const result = await collection.insertMany(recipes);
    console.log(`🎉 Se agregaron ${result.insertedCount} recetas nuevas`);
    
    // Mostrar resumen por categorías
    const categories = [...new Set(recipes.map(r => r.category))];
    for (const category of categories) {
      const count = recipes.filter(r => r.category === category).length;
      console.log(`   📁 ${category}: ${count} recetas`);
    }
    
    console.log('✅ ¡Todas las recetas agregadas exitosamente!');
    
  } catch (error) {
    console.error('❌ Error agregando recetas:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Conexión cerrada');
    }
  }
}

addRecipes();
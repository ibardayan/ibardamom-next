const { MongoClient } = require('mongodb')

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017'
const DB_NAME = process.env.DB_NAME || 'ibardamom_db'

const newRecipes = [
  {
    id: 'galletas-avena-maple-001',
    title: 'Galletas de avena con maple',
    description: 'Deliciosas galletas de avena endulzadas naturalmente con jarabe de maple, perfectas como snack saludable para toda la familia.',
    ingredients: [
      '⅓ taza de jarabe de maple',
      '1 huevo',
      '3 cdas de mantequilla derretida (enfriada)',
      '1 cdta de extracto de vainilla',
      '1 taza de avena en hojuelas',
      '½ taza de harina de trigo',
      '1 cdta de polvo de hornear',
      '⅓ taza de chispas de chocolate (más extra para encima)'
    ],
    instructions: [
      'Precalentar el horno a 180 °C.',
      'Mezclar maple, mantequilla, huevo y vainilla.',
      'Añadir avena, harina y polvo de hornear.',
      'Incorporar las chispas de chocolate.',
      'Formar galletas y hornear 12 min hasta doradas.'
    ],
    preparationTime: '18 min total (6 min prep + 12 min cocción)',
    difficulty: 'fácil',
    servings: 15,
    category: 'Snacks',
    ageGroup: '8+ meses',
    image: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/g6zsxo06_Easy-maple-oatmeal-cookies.jpg',
    tags: ['sin azúcar refinada', 'snack saludable', 'maple'],
    author: 'Receta original de Lily Payen – Feeding Tiny Bellies',
    blwNotes: 'Perfectas para el agarre en pinza, estas galletas son ideales para bebés que ya pueden autoalimentarse. El jarabe de maple proporciona dulzor natural sin azúcar refinada.',
    nutritionalInfo: 'Rica en fibra por la avena, proteína del huevo, y grasas saludables de la mantequilla.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'tortitas-salmon-camote-002',
    title: 'Tortitas de salmón y camote',
    description: 'Mini tortitas nutritivas combinando salmón rico en omega-3 con camote dulce, perfectas para toda la familia.',
    ingredients: [
      '½ taza de camote cocido y hecho puré',
      '1 lata de salmón (5 oz)',
      '¼ taza de pan molido tipo Panko',
      '2 cdas de cebolla morada picada finamente',
      '¼ cdta de ajo en polvo'
    ],
    instructions: [
      'Hacer puré de camote.',
      'Escurrir salmón.',
      'Mezclar todo y formar tortitas.',
      'Dorar en sartén con poco aceite.'
    ],
    preparationTime: '15 min total (10 min prep + 5 min cocción)',
    difficulty: 'fácil',
    servings: '10 mini tortitas',
    category: 'Principales',
    ageGroup: '8+ meses',
    image: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/a5nknptb_Sweet-potato-salmon-cakes-served-with-broccoli.webp',
    tags: ['omega-3', 'proteína', 'camote', 'salmón'],
    author: 'Receta original de Lily Payen – Feeding Tiny Bellies',
    blwNotes: 'Excelente fuente de omega-3 para el desarrollo cerebral. El tamaño mini es perfecto para las manos pequeñas y la textura suave es ideal para bebés.',
    nutritionalInfo: 'Alto contenido en proteína, omega-3, betacarotenos del camote, y vitaminas del complejo B.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'nuggets-salmon-papa-003',
    title: 'Nuggets de salmón y papa',
    description: 'Nuggets horneados saludables con salmón fresco y papa, una alternativa nutritiva a los nuggets comerciales.',
    ingredients: [
      '220 g salmón (sin piel)',
      '270 g papa cocida y hecha puré',
      '1 huevo',
      '½ taza de queso cheddar rallado',
      '½ cdta de ajo en polvo',
      '1 cda aceite de oliva'
    ],
    instructions: [
      'Precalentar horno a 180 °C.',
      'Procesar salmón con huevo y aceite.',
      'Mezclar con papa y queso.',
      'Formar nuggets y hornear 20 min.'
    ],
    preparationTime: '35 min total (15 min prep + 20 min cocción)',
    difficulty: 'intermedio',
    servings: '20 unidades',
    category: 'Principales',
    ageGroup: '10+ meses',
    image: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/wbb8dx7x_image-17.png',
    tags: ['horneado', 'proteína', 'salmón', 'queso'],
    author: 'Receta original de Lily Payen – Feeding Tiny Bellies',
    blwNotes: 'Versión casera y saludable de los nuggets. La forma familiar ayuda a introducir el pescado en la dieta de manera atractiva.',
    nutritionalInfo: 'Rico en proteína de alta calidad, omega-3, calcio del queso, y carbohidratos complejos de la papa.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'nuggets-brocoli-queso-004',
    title: 'Nuggets de brócoli con queso',
    description: 'Nuggets vegetarianos crujientes por fuera y suaves por dentro, perfectos para introducir vegetales de forma divertida.',
    ingredients: [
      '1 brócoli grande (al vapor)',
      '1 taza pan molido Panko',
      '1 taza queso cheddar rallado',
      '2 huevos'
    ],
    instructions: [
      'Cocinar brócoli al vapor y picar.',
      'Mezclar con pan, queso y huevos.',
      'Formar nuggets.',
      'Hornear 20 min.'
    ],
    preparationTime: '35 min total (15 min prep + 20 min cocción)',
    difficulty: 'fácil',
    servings: '18-20 unidades',
    category: 'Verduras',
    ageGroup: '10+ meses',
    image: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/9hrxx9sh_image-17.png',
    tags: ['vegetariano', 'brócoli', 'queso', 'horneado'],
    author: 'Receta original de Lily Payen – Feeding Tiny Bellies',
    blwNotes: 'Excelente manera de introducir vegetales verdes. La textura crujiente y el sabor del queso hacen que el brócoli sea más atractivo.',
    nutritionalInfo: 'Rico en vitamina C, ácido fólico, fibra del brócoli, calcio y proteína del queso.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pancakes-proteina-fibra-005',
    title: 'Pancakes altos en proteína y fibra',
    description: 'Pancakes nutritivos y esponjosos hechos con requesón y avena, perfectos para desayunos saludables.',
    ingredients: [
      '½ taza requesón',
      '½ taza avena',
      '1 huevo',
      '1 banana madura',
      '1 cda miel de maple (opcional)',
      '1 cdta polvo de hornear',
      '2 cdas leche'
    ],
    instructions: [
      'Licuar todo hasta mezcla homogénea.',
      'Cocinar en sartén 2–3 min por lado.'
    ],
    preparationTime: '10 min total',
    difficulty: 'fácil',
    servings: 'Variable según tamaño',
    category: 'Desayunos',
    ageGroup: '8+ meses',
    image: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/tr1u7q8r_IMG_8372-scaled.webp',
    tags: ['proteína', 'fibra', 'requesón', 'avena', 'banana'],
    author: 'Receta original de Lily Payen – Feeding Tiny Bellies',
    blwNotes: 'Textura suave y fácil de agarrar. La banana proporciona dulzor natural y la avena aporta fibra para una digestión saludable.',
    nutritionalInfo: 'Alto en proteína del requesón, fibra de la avena, potasio de la banana, y grasas saludables.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pasta-hulk-pesto-espinaca-006',
    title: 'Pasta Hulk (pesto de espinaca)',
    description: 'Pasta verde divertida con pesto casero de espinaca, rica en hierro y perfecta para introducir vegetales de hoja verde.',
    ingredients: [
      '2 tazas de espinaca fresca',
      '¼ taza nuez picada',
      '2½ cdas queso parmesano rallado',
      '¼ taza aceite de oliva',
      '¼ cdta ajo en polvo',
      '¼–½ cdta sal',
      '⅛ cdta pimienta',
      '4–6 oz pasta cocida'
    ],
    instructions: [
      'Cocinar pasta y reservar un poco de agua.',
      'Licuar espinaca, nuez, parmesano, aceite y condimentos hasta cremoso.',
      'Si queda espeso, agregar chorritos de agua de la pasta.',
      'Mezclar con la pasta (no muy caliente para que no se oscurezca).',
      'Ajustar sazón y servir con parmesano encima.'
    ],
    preparationTime: '15 min total (5 min prep + 10 min cocción)',
    difficulty: 'fácil',
    servings: '4 porciones',
    category: 'Principales',
    ageGroup: '10+ meses',
    image: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/dg0yg5p0_Hulk-pasta.jpg',
    tags: ['espinaca', 'pesto', 'hierro', 'pasta', 'verde'],
    author: 'Receta original de Lily Payen – Feeding Tiny Bellies',
    blwNotes: 'El color verde divertido (como Hulk) hace atractivos los vegetales. La pasta es perfecta para practicar la coordinación ojo-mano.',
    nutritionalInfo: 'Rico en hierro de la espinaca, grasas saludables de las nueces y aceite de oliva, calcio del parmesano.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

async function updateRecipes() {
  const client = new MongoClient(MONGO_URL)

  try {
    await client.connect()
    console.log('✅ Conectado a MongoDB')

    const db = client.db(DB_NAME)
    const collection = db.collection('recipes')

    // Eliminar todas las recetas existentes
    const deleteResult = await collection.deleteMany({})
    console.log(`🗑️ Eliminadas ${deleteResult.deletedCount} recetas existentes`)

    // Insertar las nuevas recetas
    const insertResult = await collection.insertMany(newRecipes)
    console.log(`✅ Insertadas ${insertResult.insertedCount} nuevas recetas`)

    console.log('\n🍽️ Recetas actualizadas:')
    newRecipes.forEach((recipe, index) => {
      console.log(`${index + 1}. ${recipe.title} - ${recipe.category} (${recipe.ageGroup})`)
    })

    console.log('\n🎉 ¡Actualización de recetas completada exitosamente!')

  } catch (error) {
    console.error('❌ Error actualizando recetas:', error)
  } finally {
    await client.close()
  }
}

updateRecipes()
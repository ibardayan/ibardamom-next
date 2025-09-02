const { MongoClient } = require('mongodb')
const { v4: uuidv4 } = require('uuid')

// MongoDB connection setup
const uri = process.env.MONGO_URL || 'mongodb://localhost:27017'
const client = new MongoClient(uri)

const sampleBlogPosts = [
  {
    id: uuidv4(),
    slug: 'primeros-pasos-blw',
    title: 'Primeros pasos en el Baby Led Weaning',
    content: `
      <h2>¿Qué es el Baby Led Weaning?</h2>
      <p>El Baby Led Weaning (BLW) es un método de alimentación complementaria que permite al bebé explorar y comer alimentos sólidos por sí mismo, siguiendo sus propios ritmos y preferencias.</p>
      
      <h3>Beneficios del BLW</h3>
      <ul>
        <li>Desarrollo de habilidades motoras finas</li>
        <li>Mayor autonomía del bebé</li>
        <li>Mejor relación con la comida</li>
        <li>Participación en las comidas familiares</li>
      </ul>
      
      <h3>¿Cuándo comenzar?</h3>
      <p>La mayoría de los bebés están listos para el BLW alrededor de los 6 meses, cuando:</p>
      <ul>
        <li>Pueden sentarse sin apoyo</li>
        <li>Han perdido el reflejo de extrusión</li>
        <li>Muestran interés por la comida</li>
        <li>Pueden llevarse objetos a la boca</li>
      </ul>
      
      <h3>Primeros alimentos recomendados</h3>
      <p>Algunos alimentos ideales para comenzar:</p>
      <ul>
        <li>Bastones de brócoli al vapor</li>
        <li>Trozos de aguacate maduro</li>
        <li>Bastones de zanahoria cocida</li>
        <li>Tiras de pollo bien cocido</li>
      </ul>
    `,
    excerpt: 'Descubre los fundamentos del Baby Led Weaning y cómo iniciar este método de alimentación complementaria con tu bebé de manera segura y efectiva.',
    category: 'BLW',
    tags: ['baby led weaning', 'alimentación complementaria', 'primeros alimentos', 'bebés'],
    featuredImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80'
    ],
    seoTitle: 'Primeros pasos en el Baby Led Weaning - Guía completa para padres',
    seoDescription: 'Aprende todo sobre el Baby Led Weaning: qué es, cuándo comenzar, beneficios y primeros alimentos recomendados para tu bebé.',
    status: 'published',
    publishDate: new Date('2024-12-01'),
    authorId: 'admin',
    createdAt: new Date('2024-12-01'),
    updatedAt: new Date('2024-12-01'),
    views: 156,
    likes: 23,
    comments: []
  },
  {
    id: uuidv4(),
    slug: 'alergias-alimentarias-bebe',
    title: 'Cómo prevenir y detectar alergias alimentarias en bebés',
    content: `
      <h2>Introducción a las alergias alimentarias</h2>
      <p>Las alergias alimentarias en bebés son más comunes de lo que pensamos. Conocer cómo prevenirlas y detectarlas a tiempo es fundamental para la salud de nuestros pequeños.</p>
      
      <h3>Alimentos más alergénicos</h3>
      <p>Los 8 alimentos que causan el 90% de las reacciones alérgicas:</p>
      <ul>
        <li>Leche de vaca</li>
        <li>Huevos</li>
        <li>Maní (cacahuetes)</li>
        <li>Frutos secos</li>
        <li>Pescado</li>
        <li>Mariscos</li>
        <li>Soja</li>
        <li>Trigo</li>
      </ul>
      
      <h3>Síntomas de alergia alimentaria</h3>
      <p>Mantente atenta a estos síntomas:</p>
      <ul>
        <li>Erupciones cutáneas o urticaria</li>
        <li>Vómitos o diarrea</li>
        <li>Hinchazón de cara, labios o lengua</li>
        <li>Dificultad para respirar</li>
        <li>Llanto excesivo después de comer</li>
      </ul>
      
      <h3>Estrategias de prevención</h3>
      <p>Nuevas recomendaciones sugieren:</p>
      <ul>
        <li>Introducir alimentos alergénicos temprano (6-12 meses)</li>
        <li>Ofrecer pequeñas cantidades regularmente</li>
        <li>Mantener la lactancia materna</li>
        <li>Introducir un alimento nuevo cada 3-5 días</li>
      </ul>
    `,
    excerpt: 'Guía completa sobre alergias alimentarias en bebés: cómo prevenirlas, detectarlas y actuar ante una reacción alérgica.',
    category: 'Salud',
    tags: ['alergias', 'alimentación', 'prevención', 'salud infantil'],
    featuredImage: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80'
    ],
    seoTitle: 'Alergias alimentarias en bebés: prevención y detección temprana',
    seoDescription: 'Aprende a prevenir y detectar alergias alimentarias en bebés. Síntomas, alimentos alergénicos y estrategias de introducción segura.',
    status: 'published',
    publishDate: new Date('2024-11-28'),
    authorId: 'admin',
    createdAt: new Date('2024-11-28'),
    updatedAt: new Date('2024-11-28'),
    views: 89,
    likes: 12,
    comments: []
  },
  {
    id: uuidv4(),
    slug: 'recetas-nutritivas-6-meses',
    title: '10 recetas nutritivas para bebés de 6 meses',
    content: `
      <h2>Alimentación a los 6 meses</h2>
      <p>A los 6 meses, tu bebé está listo para explorar nuevos sabores y texturas. Estas recetas están diseñadas específicamente para esta etapa crucial del desarrollo.</p>
      
      <h3>1. Puré de aguacate y plátano</h3>
      <p><strong>Ingredientes:</strong> 1/2 aguacate maduro, 1/2 plátano maduro</p>
      <p><strong>Preparación:</strong> Machaca ambos ingredientes con un tenedor hasta obtener una consistencia cremosa.</p>
      
      <h3>2. Papilla de calabaza</h3>
      <p><strong>Ingredientes:</strong> 200g de calabaza, agua o leche materna</p>
      <p><strong>Preparación:</strong> Cuece la calabaza al vapor y tritura añadiendo líquido hasta la consistencia deseada.</p>
      
      <h3>3. Puré de manzana y pera</h3>
      <p><strong>Ingredientes:</strong> 1 manzana, 1 pera (ambas peladas)</p>
      <p><strong>Preparación:</strong> Cuece las frutas al vapor y tritura hasta obtener una textura suave.</p>
      
      <h3>4. Papilla de boniato</h3>
      <p><strong>Ingredientes:</strong> 1 boniato mediano</p>
      <p><strong>Preparación:</strong> Hornea el boniato a 200°C durante 45 min, pela y machaca.</p>
      
      <h3>Consejos importantes</h3>
      <ul>
        <li>Introduce un alimento nuevo cada 3-5 días</li>
        <li>Observa posibles reacciones alérgicas</li>
        <li>Respeta las señales de saciedad del bebé</li>
        <li>No añadas sal ni azúcar</li>
      </ul>
    `,
    excerpt: 'Colección de 10 recetas nutritivas y seguras especialmente diseñadas para bebés de 6 meses que inician su alimentación complementaria.',
    category: 'Recetas',
    tags: ['recetas', '6 meses', 'alimentación complementaria', 'nutrición'],
    featuredImage: 'https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80'
    ],
    seoTitle: '10 recetas nutritivas para bebés de 6 meses - Alimentación complementaria',
    seoDescription: 'Descubre 10 recetas fáciles y nutritivas para bebés de 6 meses. Ideales para iniciar la alimentación complementaria de forma segura.',
    status: 'published',
    publishDate: new Date('2024-11-25'),
    authorId: 'admin',
    createdAt: new Date('2024-11-25'),
    updatedAt: new Date('2024-11-25'),
    views: 234,
    likes: 41,
    comments: []
  },
  {
    id: uuidv4(),
    slug: 'texturas-segun-edad-bebe',
    title: 'Texturas apropiadas según la edad del bebé',
    content: `
      <h2>La importancia de las texturas</h2>
      <p>La progresión de texturas es fundamental para el desarrollo oral y motor de tu bebé. Cada etapa requiere texturas específicas para promover un desarrollo saludable.</p>
      
      <h3>6-8 meses: Primeras texturas</h3>
      <ul>
        <li><strong>Purés lisos:</strong> Consistencia cremosa, sin grumos</li>
        <li><strong>Alimentos para agarrar:</strong> Bastones de verduras blandas</li>
        <li><strong>Frutas blandas:</strong> Plátano maduro, aguacate</li>
      </ul>
      
      <h3>8-10 meses: Texturas granuladas</h3>
      <ul>
        <li><strong>Purés con pequeños trozos:</strong> Textura ligeramente grumosa</li>
        <li><strong>Finger foods:</strong> Trozos pequeños que se deshacen fácilmente</li>
        <li><strong>Pasta muy cocida:</strong> Formas pequeñas y blandas</li>
      </ul>
      
      <h3>10-12 meses: Alimentos triturados</h3>
      <ul>
        <li><strong>Comida familiar:</strong> Versiones adaptadas de comidas familiares</li>
        <li><strong>Trozos más grandes:</strong> Que el bebé pueda masticar</li>
        <li><strong>Texturas mixtas:</strong> Combinación de líquidos y sólidos</li>
      </ul>
      
      <h3>12+ meses: Transición completa</h3>
      <ul>
        <li><strong>Comida familiar:</strong> Adaptada en tamaño y condimentos</li>
        <li><strong>Alimentos duros:</strong> Con supervisión (manzana cruda, zanahoria)</li>
        <li><strong>Texturas complejas:</strong> Ensaladas simples, sopas</li>
      </ul>
      
      <h3>Señales de que está listo para avanzar</h3>
      <ul>
        <li>Mastica moviendo la mandíbula de lado a lado</li>
        <li>Transfiere comida de un lado de la boca al otro</li>
        <li>Muestra interés por la comida familiar</li>
        <li>Puede recoger objetos pequeños con el pulgar e índice</li>
      </ul>
    `,
    excerpt: 'Guía completa sobre las texturas apropiadas para cada edad del bebé, desde purés hasta la comida familiar.',
    category: 'Desarrollo',
    tags: ['texturas', 'desarrollo', 'alimentación complementaria', 'etapas'],
    featuredImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80'
    ],
    seoTitle: 'Texturas apropiadas según la edad del bebé - Guía de alimentación',
    seoDescription: 'Conoce las texturas apropiadas para cada edad del bebé: desde purés lisos hasta comida familiar. Guía completa de progresión alimentaria.',
    status: 'draft',
    publishDate: new Date('2024-12-05'),
    authorId: 'admin',
    createdAt: new Date('2024-12-02'),
    updatedAt: new Date('2024-12-02'),
    views: 0,
    likes: 0,
    comments: []
  },
  {
    id: uuidv4(),
    slug: 'mitos-alimentacion-complementaria',
    title: 'Mitos y realidades sobre la alimentación complementaria',
    content: `
      <h2>Desmitificando la alimentación complementaria</h2>
      <p>Existen muchos mitos alrededor de la alimentación complementaria que pueden generar confusión en los padres. Vamos a aclarar algunos de los más comunes.</p>
      
      <h3>MITO: Hay que dar jugos de fruta</h3>
      <p><strong>REALIDAD:</strong> Los jugos de fruta no son necesarios y pueden causar caries y diarrea. Es mejor ofrecer la fruta entera.</p>
      
      <h3>MITO: El bebé debe terminar todo lo que le sirves</h3>
      <p><strong>REALIDAD:</strong> Los bebés regulan naturalmente su apetito. Forzarlos a comer puede crear problemas alimentarios.</p>
      
      <h3>MITO: No se puede dar huevo antes del año</h3>
      <p><strong>REALIDAD:</strong> El huevo se puede introducir a partir de los 6 meses, comenzando con pequeñas cantidades.</p>
      
      <h3>MITO: Los bebés necesitan cereal de arroz como primer alimento</h3>
      <p><strong>REALIDAD:</strong> No hay evidencia de que sea el mejor primer alimento. Las verduras, frutas y carnes son opciones igualmente válidas.</p>
      
      <h3>MITO: La comida casera siempre es mejor que la comercial</h3>
      <p><strong>REALIDAD:</strong> Los alimentos comerciales para bebés tienen estrictos controles de calidad y pueden ser una opción práctica y nutritiva.</p>
      
      <h3>MITO: Si rechaza un alimento una vez, ya no le gusta</h3>
      <p><strong>REALIDAD:</strong> Los bebés pueden necesitar hasta 10 exposiciones a un alimento antes de aceptarlo.</p>
      
      <h3>Consejos basados en evidencia</h3>
      <ul>
        <li>Sigue las señales del bebé</li>
        <li>Ofrece variedad sin presionar</li>
        <li>Mantén un ambiente relajado durante las comidas</li>
        <li>Consulta con profesionales ante dudas</li>
      </ul>
    `,
    excerpt: 'Desmitificamos los principales mitos sobre alimentación complementaria con información basada en evidencia científica.',
    category: 'Educación',
    tags: ['mitos', 'realidades', 'educación', 'evidencia científica'],
    featuredImage: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80'
    ],
    seoTitle: 'Mitos y realidades sobre la alimentación complementaria - Educación nutricional',
    seoDescription: 'Desmitificamos los principales mitos sobre alimentación complementaria. Información basada en evidencia científica para padres.',
    status: 'scheduled',
    publishDate: new Date('2024-12-10'),
    authorId: 'admin',
    createdAt: new Date('2024-12-03'),
    updatedAt: new Date('2024-12-03'),
    views: 0,
    likes: 0,
    comments: []
  }
]

async function seedBlogPosts() {
  try {
    console.log('Connecting to MongoDB...')
    await client.connect()
    
    const db = client.db('ibardamom_db')
    const collection = db.collection('blog_posts')
    
    console.log('Seeding blog posts...')
    
    // Clear existing blog posts
    await collection.deleteMany({})
    console.log('Cleared existing blog posts')
    
    // Insert sample blog posts
    const result = await collection.insertMany(sampleBlogPosts)
    console.log(`Inserted ${result.insertedCount} blog posts`)
    
    // Create indexes for better performance
    await collection.createIndex({ slug: 1 }, { unique: true })
    await collection.createIndex({ status: 1 })
    await collection.createIndex({ category: 1 })
    await collection.createIndex({ publishDate: -1 })
    await collection.createIndex({ createdAt: -1 })
    
    console.log('Blog posts seeded successfully!')
    console.log(`Total blog posts: ${sampleBlogPosts.length}`)
    
    // Show summary
    const published = sampleBlogPosts.filter(post => post.status === 'published').length
    const drafts = sampleBlogPosts.filter(post => post.status === 'draft').length
    const scheduled = sampleBlogPosts.filter(post => post.status === 'scheduled').length
    
    console.log(`- Published: ${published}`)
    console.log(`- Drafts: ${drafts}`)
    console.log(`- Scheduled: ${scheduled}`)
    
  } catch (error) {
    console.error('Error seeding blog posts:', error)
  } finally {
    await client.close()
    console.log('Database connection closed')
  }
}

// Run the seeding function
if (require.main === module) {
  seedBlogPosts()
    .then(() => process.exit(0))
    .catch(error => {
      console.error('Fatal error:', error)
      process.exit(1)
    })
}

module.exports = { seedBlogPosts }
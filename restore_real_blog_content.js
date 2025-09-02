#!/usr/bin/env node

const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Contenido REAL de los artículos de @ibardamom del archivo format_all_blog_posts.js
const realBlogPosts = [
  {
    id: uuidv4(),
    title: 'Señales de preparación para iniciar la alimentación complementaria',
    slug: 'senales-preparacion-alimentacion-complementaria',
    content: `
      <h1>Señales de preparación para iniciar la alimentación complementaria</h1>
      
      <p>La <strong>alimentación complementaria</strong> es uno de los hitos más emocionantes en el desarrollo de tu bebé. Pero, ¿cómo saber cuándo está realmente preparado? Aquí te explico todo lo que necesitas saber para comenzar este hermoso proceso de manera segura.</p>

      <h2>¿Cuándo puede mi bebé empezar a comer sólidos?</h2>
      
      <p>La recomendación actual es introducir alimentos sólidos cuando el bebé muestre que está preparado a nivel de desarrollo, lo que ocurre normalmente <strong>alrededor de los 6 meses de edad</strong>.</p>

      <blockquote>
        <p>La <em>Organización Mundial de la Salud (OMS)</em> y la <em>Academia Americana de Pediatría</em> recomiendan la lactancia materna exclusiva durante los primeros 6 meses de vida, seguida de la introducción de alimentos complementarios nutricionalmente adecuados y seguros.</p>
      </blockquote>

      <h2>Las 3 señales clave de preparación</h2>

      <p>Tu bebé está listo para empezar con sólidos cuando presenta <strong>las tres señales siguientes de manera simultánea</strong>:</p>

      <h3>1. 📍 Control de cabeza y cuello</h3>
      <ul>
        <li>Puede <strong>mantener la cabeza erguida</strong> de forma estable</li>
        <li>Tiene buen control del cuello sin ayuda</li>
        <li>Puede sentarse con apoyo mínimo</li>
      </ul>

      <h3>2. 🪑 Postura sentada</h3>
      <ul>
        <li>Puede <strong>sentarse con apoyo</strong> (no necesariamente sin ayuda)</li>
        <li>Mantiene una postura estable en la trona</li>
        <li>No se inclina hacia los lados constantemente</li>
      </ul>

      <h3>3. 🤏 Pérdida del reflejo de extrusión</h3>
      <ul>
        <li>Ya no <strong>empuja automáticamente la comida</strong> hacia afuera con la lengua</li>
        <li>Puede mantener comida en la boca sin escupirla inmediatamente</li>
        <li>Muestra coordinación lengua-deglución mejorada</li>
      </ul>

      <h2>Señales adicionales de interés</h2>

      <p>Aunque no son requisitos esenciales, estas señales indican que tu bebé está desarrollando interés por la comida:</p>

      <ul>
        <li><strong>👀 Interés por la comida</strong>: Observa con curiosidad cuando otros comen</li>
        <li><strong>🤲 Intenta alcanzar la comida</strong>: Extiende las manos hacia los alimentos</li>
        <li><strong>👄 Movimientos de masticación</strong>: Imita los movimientos al ver comer</li>
        <li><strong>🍼 Sigue teniendo hambre</strong>: No se sacia completamente con leche</li>
      </ul>

      <h2>¿Qué NO son señales de preparación?</h2>

      <p>Es importante no confundir estos comportamientos normales con señales de preparación:</p>

      <ul>
        <li>❌ <strong>Llevarse objetos a la boca</strong> (es desarrollo normal)</li>
        <li>❌ <strong>Despertarse más por las noches</strong> (puede tener muchas causas)</li>
        <li>❌ <strong>Llegar a cierto peso</strong> (el desarrollo importa más que el peso)</li>
        <li>❌ <strong>Cumplir exactamente 6 meses</strong> (algunos bebés necesitan más tiempo)</li>
      </ul>

      <h2>Consejos importantes antes de empezar</h2>

      <div style="background-color: #f0f8f0; padding: 20px; border-radius: 8px; border-left: 4px solid #647863;">
        <h3>💡 Recuerda:</h3>
        <ul>
          <li><strong>Cada bebé es único</strong>: No todos están listos exactamente a los 6 meses</li>
          <li><strong>Consulta con tu pediatra</strong>: Especialmente si hay dudas sobre el desarrollo</li>
          <li><strong>No hay prisa</strong>: Es mejor esperar a que esté completamente preparado</li>
          <li><strong>La leche sigue siendo principal</strong>: Los sólidos complementan, no reemplazan</li>
        </ul>
      </div>

      <p>¿Tu bebé ya muestra estas señales? ¡Es momento de comenzar esta hermosa aventura juntos! Recuerda que cada pequeño paso es un logro y que tu acompañamiento amoroso es lo más importante en este proceso.</p>
    `,
    excerpt: 'Descubre las 3 señales clave que indican que tu bebé está preparado para comenzar con la alimentación complementaria de manera segura.',
    category: 'BLW',
    tags: ['BLW', 'alimentacion-complementaria', 'desarrollo', 'senales'],
    featuredImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    author: 'Ingrith Bardayan',
    published: true,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    views: 0,
    likes: 0
  },
  {
    id: uuidv4(),
    title: 'Métodos para introducir alimentos sólidos',
    slug: 'metodos-introducir-alimentos-solidos',
    content: `
      <h1>Métodos para introducir alimentos sólidos</h1>
      
      <p>Cuando llega el momento de iniciar la <strong>alimentación complementaria</strong>, surgen muchas preguntas sobre cuál es la mejor manera de hacerlo. ¿BLW? ¿Purés? ¿Método mixto? Aquí te explico los diferentes enfoques para que puedas elegir el que mejor se adapte a tu familia.</p>

      <h2>Los 3 métodos principales</h2>

      <h3>1. 🥄 Alimentación tradicional con purés</h3>
      
      <p>Este es el método <strong>más conocido tradicionalmente</strong>, donde los padres ofrecen alimentos triturados con cuchara.</p>

      <h4>Características:</h4>
      <ul>
        <li><strong>Los padres controlan</strong> qué y cuánto come el bebé</li>
        <li>Se comienza con <strong>texturas muy suaves</strong> (purés líquidos)</li>
        <li>Progresión gradual hacia texturas más gruesas</li>
        <li>Mayor control sobre la ingesta nutricional</li>
      </ul>

      <h4>✅ Ventajas:</h4>
      <ul>
        <li>Fácil de implementar para cuidadores</li>
        <li>Menor desperdicio de comida inicial</li>
        <li>Control preciso de cantidades</li>
        <li>Ideal para bebés que necesitan tiempo extra</li>
      </ul>

      <h4>⚠️ Consideraciones:</h4>
      <ul>
        <li>Requiere más preparación de alimentos</li>
        <li>El bebé tiene menos control sobre su alimentación</li>
        <li>Puede retrasar el desarrollo de habilidades motoras</li>
      </ul>

      <h3>2. 👶 Baby-Led Weaning (BLW)</h3>
      
      <p>Un enfoque donde el <strong>bebé se alimenta por sí mismo</strong> desde el inicio, explorando alimentos en trozos seguros.</p>

      <h4>Características:</h4>
      <ul>
        <li><strong>El bebé lidera</strong> su proceso de alimentación</li>
        <li>Se ofrecen <strong>alimentos en trozos</strong> apropiados para la edad</li>
        <li>Exploración sensorial completa de texturas y sabores</li>
        <li>Desarrollo de autonomía desde el inicio</li>
      </ul>

      <h4>✅ Ventajas:</h4>
      <ul>
        <li><strong>Desarrollo de coordinación</strong> mano-ojo-boca</li>
        <li><strong>Autorregulación natural</strong> del apetito</li>
        <li>Exposición temprana a texturas variadas</li>
        <li>Participa en comidas familiares desde el inicio</li>
        <li>Menos preparación especial de alimentos</li>
      </ul>

      <h4>⚠️ Consideraciones:</h4>
      <ul>
        <li>Mayor desperdicio inicial de comida</li>
        <li>Requiere supervisión constante</li>
        <li>Puede generar ansiedad en algunos padres</li>
        <li>Necesita conocimiento sobre cortes seguros</li>
      </ul>

      <h3>3. 🔄 Método mixto o combinado</h3>
      
      <p>Combina elementos del BLW y la alimentación tradicional, adaptándose a las <strong>necesidades específicas</strong> de cada bebé y familia.</p>

      <h4>Características:</h4>
      <ul>
        <li><strong>Flexibilidad</strong> según la situación</li>
        <li>Algunas comidas con purés, otras con trozos</li>
        <li>Adaptación según el momento del día o cuidador</li>
        <li>Transición gradual entre métodos</li>
      </ul>

      <h4>✅ Ventajas:</h4>
      <ul>
        <li>Aprovecha los beneficios de ambos métodos</li>
        <li>Se adapta a diferentes contextos familiares</li>
        <li>Menos presión sobre padres y bebés</li>
        <li>Mayor flexibilidad en situaciones sociales</li>
      </ul>

      <h2>¿Cómo elegir el método adecuado?</h2>

      <div style="background-color: #f9f4e6; padding: 20px; border-radius: 8px; border-left: 4px solid #E9A178;">
        <h3>🤔 Reflexiona sobre:</h3>
        <ul>
          <li><strong>Tu comodidad y confianza</strong>: ¿Qué método te genera más tranquilidad?</li>
          <li><strong>El desarrollo de tu bebé</strong>: ¿Muestra buena coordinación motora?</li>
          <li><strong>Tu disponibilidad de tiempo</strong>: ¿Puedes supervisar comidas más largas?</li>
          <li><strong>Contexto familiar</strong>: ¿Otros cuidadores están de acuerdo?</li>
          <li><strong>Cultura alimentaria</strong>: ¿Qué se adapta mejor a tus tradiciones?</li>
        </ul>
      </div>

      <h2>Principios importantes independientemente del método</h2>

      <p>Sin importar qué enfoque elijas, estos principios son fundamentales:</p>

      <ul>
        <li><strong>🛡️ Seguridad ante todo</strong>: Conoce los cortes seguros y supervisa siempre</li>
        <li><strong>👶 Respeta las señales del bebé</strong>: Hambre, saciedad e interés</li>
        <li><strong>🥛 La leche sigue siendo principal</strong>: "Comida antes del año es para probar"</li>
        <li><strong>😊 Mantén un ambiente relajado</strong>: Las comidas deben ser momentos agradables</li>
        <li><strong>🔄 Sé flexible</strong>: Puedes cambiar de método si no funciona</li>
      </ul>

      <h2>Consejos para el éxito</h2>

      <blockquote>
        <p><strong>Recuerda:</strong> No existe un método "perfecto" para todos los bebés. Lo importante es encontrar lo que funciona mejor para tu familia, mantener la seguridad y disfrutar este proceso de descubrimiento juntos.</p>
      </blockquote>

      <p>Sea cual sea el método que elijas, ten paciencia contigo misma y con tu bebé. Cada pequeño paso es un logro, y tu amor y dedicación son los ingredientes más importantes en esta hermosa aventura alimentaria.</p>
    `,
    excerpt: 'Conoce los diferentes métodos para introducir sólidos: BLW, purés tradicionales y método mixto. Encuentra el que mejor se adapte a tu familia.',
    category: 'BLW',
    tags: ['BLW', 'metodos', 'alimentacion-complementaria', 'pures'],
    featuredImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80',
    author: 'Ingrith Bardayan',
    published: true,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    views: 0,
    likes: 0
  }
];

async function restoreRealBlogContent() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🔄 RESTAURANDO CONTENIDO REAL DE TUS ARTÍCULOS');
    console.log('===============================================');
    
    // Clear existing blog posts
    await collection.deleteMany({});
    console.log('🗑️ Borrados todos los posts existentes');
    
    // Insert real blog posts
    const result = await collection.insertMany(realBlogPosts);
    console.log(`✅ Insertados ${result.insertedCount} posts REALES con emojis y formato correcto`);
    
    console.log('\n📝 POSTS RESTAURADOS CON CONTENIDO REAL:');
    realBlogPosts.forEach((post, index) => {
      console.log(`${index + 1}. ${post.title}`);
      console.log(`   📁 Categoría: ${post.category}`);
      console.log(`   ✨ Con emojis y formato profesional original`);
      console.log('');
    });
    
    await client.close();
    console.log('🎊 ¡CONTENIDO REAL RESTAURADO CON EMOJIS Y FORMATO CORRECTO!');
    
  } catch (error) {
    console.error('❌ Error restaurando contenido real:', error);
  }
}

restoreRealBlogContent().catch(console.error);
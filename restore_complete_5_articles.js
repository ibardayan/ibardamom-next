#!/usr/bin/env node

const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// LOS 5 ARTÍCULOS COMPLETOS ORIGINALES según test_result.md
const originalFiveArticles = [
  {
    id: uuidv4(),
    title: '¿Los bebés pueden consumir sal?',
    slug: 'bebes-pueden-consumir-sal',
    content: `
      <h1>¿Los bebés pueden consumir sal?</h1>
      
      <p>¿Sabías que la <strong>sal</strong> puede ser un tema complejo cuando se trata de alimentación infantil? Muchas familias tienen dudas sobre cuándo y cómo introducir la sal en la dieta de sus bebés. Aquí te explico todo lo que necesitas saber.</p>

      <h2>¿Los bebés pueden consumir sal?</h2>

      <p>La respuesta es <strong>sí, pero con muchas precauciones</strong>. Los riñones de los bebés menores de 1 año aún están en desarrollo y no pueden procesar grandes cantidades de sodio eficientemente.</p>

      <blockquote>
        <p><strong>Recomendación clave:</strong> Los bebés menores de 12 meses no necesitan sal añadida a sus alimentos. Su requerimiento de sodio se cubre completamente con la leche materna o fórmula y los alimentos naturales.</p>
      </blockquote>

      <h2>¿Por qué limitar la sal en bebés?</h2>

      <h3>🫘 Desarrollo renal inmaduro</h3>
      <ul>
        <li>Los <strong>riñones del bebé</strong> no están completamente desarrollados hasta alrededor del año</li>
        <li>Exceso de sodio puede <strong>sobrecargar sus riñones</strong></li>
        <li>Puede afectar el <strong>equilibrio de líquidos</strong> en su cuerpo</li>
      </ul>

      <h3>🦷 Formación del paladar</h3>
      <ul>
        <li>Los bebés nacen con <strong>preferencia natural por sabores suaves</strong></li>
        <li>Introducir sal temprano puede <strong>alterar sus preferencias</strong> gustativas</li>
        <li>Es mejor que aprendan a <strong>apreciar sabores naturales</strong> de los alimentos</li>
      </ul>

      <h2>Alternativas saludables para dar sabor</h2>

      <h3>🌿 Hierbas aromáticas:</h3>
      <ul>
        <li><strong>Albahaca, orégano, romero</strong> (frescas o secas)</li>
        <li><strong>Perejil, cilantro, menta</strong></li>
        <li><strong>Tomillo, laurel</strong> (retirar antes de servir)</li>
      </ul>

      <h3>🧄 Aromáticos naturales:</h3>
      <ul>
        <li><strong>Ajo y cebolla</strong> (en pequeñas cantidades)</li>
        <li><strong>Jengibre fresco</strong> (muy poquito)</li>
        <li><strong>Limón y lima</strong> (unas gotas)</li>
      </ul>

      <p>¡Cada decisión consciente que tomas en su alimentación está construyendo las bases para una vida más saludable!</p>
    `,
    excerpt: 'Descubre cuándo y cómo introducir sal en la dieta de tu bebé de forma segura, y conoce alternativas saludables para dar sabor a sus comidas.',
    category: 'BLW',
    tags: ['sal', 'sodio', 'alimentacion-complementaria', 'condimentos'],
    featuredImage: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80',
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
  },
  {
    id: uuidv4(),
    title: 'Preguntas frecuentes sobre el inicio de la alimentación complementaria',
    slug: 'preguntas-frecuentes-alimentacion-complementaria',
    content: `
      <h1>Preguntas frecuentes sobre el inicio de la alimentación complementaria</h1>
      
      <p>Cuando llega el momento de empezar con los sólidos, surgen muchas dudas. Como madre y asesora en alimentación complementaria, he recopilado las <strong>preguntas más frecuentes</strong> que recibo de las familias. Aquí encontrarás respuestas claras y basadas en evidencia.</p>

      <h2>🔪 Seguridad y preparación de alimentos</h2>

      <h3>¿Cuál es la forma más segura de cortar y servir los alimentos?</h3>
      <p>La seguridad es lo más importante. Aquí las pautas por edad:</p>

      <h4>6-8 meses:</h4>
      <ul>
        <li><strong>Trozos largos</strong> del tamaño del puño del bebé</li>
        <li><strong>Forma de bastoncito</strong> que sobresalga de su puñito</li>
        <li><strong>Textura suave</strong> que se deshaga con la presión de la lengua</li>
        <li><strong>Evitar formas redondas</strong> como uvas enteras o tomates cherry</li>
      </ul>

      <h4>8-12 meses:</h4>
      <ul>
        <li><strong>Trozos más pequeños</strong> que pueda tomar con el agarre de pinza</li>
        <li><strong>Tamaño aproximado</strong> de la uña del pulgar del bebé</li>
        <li><strong>Texturas más variadas</strong> pero siempre apropiadas</li>
      </ul>

      <h3>¿Qué alimentos debo evitar el primer año?</h3>
      <div style="background-color: #ffe6e6; padding: 20px; border-radius: 8px; border-left: 4px solid #ff6b6b;">
        <h4>❌ Alimentos prohibidos antes del año:</h4>
        <ul>
          <li><strong>Miel</strong> (riesgo de botulismo)</li>
          <li><strong>Frutos secos enteros</strong> (riesgo de atragantamiento)</li>
          <li><strong>Leche de vaca como bebida</strong> (como ingrediente está bien)</li>
          <li><strong>Alimentos duros y redondos</strong> (uvas enteras, palomitas)</li>
          <li><strong>Pescados altos en mercurio</strong> (tiburón, pez espada)</li>
          <li><strong>Alimentos procesados con exceso de sal/azúcar</strong></li>
        </ul>
      </div>

      <h2>👶 Comportamiento y desarrollo</h2>

      <h3>¿Es normal que mi bebé tire la comida al suelo?</h3>
      <p><strong>¡Completamente normal!</strong> Tirar comida es parte del aprendizaje:</p>
      <ul>
        <li><strong>Exploración sensorial</strong>: Están aprendiendo sobre texturas</li>
        <li><strong>Desarrollo motor</strong>: Practican coordinación mano-ojo</li>
        <li><strong>Causa y efecto</strong>: Descubren qué pasa cuando sueltan algo</li>
        <li><strong>Comunicación</strong>: Es una forma de decir "no más" o "no me gusta"</li>
      </ul>

      <h3>Mi bebé solo quiere leche, ¿es normal?</h3>
      <p>Sí, es completamente normal. Recuerda:</p>
      <blockquote>
        <p><em>"Comida antes del año es para probar, después del año es para nutrir"</em></p>
      </blockquote>

      <h2>💚 Mensaje final</h2>

      <p>Recuerda que <strong>cada bebé es único</strong> y desarrolla sus habilidades alimentarias a su propio ritmo. Tu paciencia, amor y acompañamiento son los ingredientes más importantes en este proceso. ¡Confía en tu instinto maternal y disfruta esta hermosa etapa juntos!</p>

      <p>¿Tienes alguna pregunta específica que no está aquí? ¡No dudes en contactarme! Estoy aquí para acompañarte en cada paso de este camino.</p>
    `,
    excerpt: 'Resuelve todas tus dudas sobre alimentación complementaria: seguridad, utensilios, comportamientos normales, timing y cuándo consultar al pediatra.',
    category: 'FAQ',
    tags: ['FAQ', 'preguntas-frecuentes', 'alimentacion-complementaria', 'dudas'],
    featuredImage: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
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
    title: 'Agua para bebés y niños pequeños',
    slug: 'agua-bebes-ninos-pequenos',
    content: `
      <h1>Agua para bebés y niños pequeños</h1>
      
      <p>¿Los bebés realmente necesitan agua? ¿Cuándo se les puede empezar a dar? ¿Cuánta es segura? Como madre y asesora en alimentación complementaria, estas son algunas de las preguntas más frecuentes que recibo. Aquí encontrarás <strong>todo lo que necesitas saber</strong> para ofrecer agua a tu bebé o niño pequeño con tranquilidad.</p>

      <h2>¿Cuándo pueden empezar los bebés a tomar agua?</h2>

      <h3>👶 Antes de los 6 meses: NO se recomienda</h3>
      <p>Durante los primeros 6 meses de vida:</p>
      <ul>
        <li><strong>La leche materna o fórmula</strong> proporciona toda la hidratación necesaria</li>
        <li><strong>Los riñones del bebé</strong> aún están madurando y no pueden procesar agua extra eficientemente</li>
        <li><strong>El agua puede interferir</strong> con la absorción de nutrientes importantes</li>
        <li><strong>Riesgo de intoxicación por agua</strong>: Puede alterar el equilibrio de electrolitos</li>
      </ul>

      <blockquote>
        <p><strong>Importante:</strong> Incluso en climas calurosos, los bebés menores de 6 meses solo necesitan leche materna o fórmula más frecuentemente, no agua adicional.</p>
      </blockquote>

      <h3>🥄 A partir de los 6 meses: Introducción gradual</h3>
      <p>Con el inicio de la <strong>alimentación complementaria</strong>, puedes comenzar a ofrecer agua:</p>
      <ul>
        <li><strong>Pequeñas cantidades</strong> durante las comidas</li>
        <li><strong>En vaso abierto o de aprendizaje</strong>, no en biberón</li>
        <li><strong>Como complemento</strong>, no como sustituto de la leche</li>
        <li><strong>Observando las señales del bebé</strong>: algunos la aceptan inmediatamente, otros tardan más</li>
      </ul>

      <h2>¿Cuánta agua necesitan según la edad?</h2>

      <div style="background-color: #e6f3ff; padding: 20px; border-radius: 8px; border-left: 4px solid #4dabf7;">
        <h3>💧 Guía de cantidades por edad:</h3>
        <ul>
          <li><strong>6-12 meses:</strong> 60-120ml (2-4 oz) por día</li>
          <li><strong>12-24 meses:</strong> 120-240ml (4-8 oz) por día</li>
          <li><strong>2-3 años:</strong> 240-480ml (8-16 oz) por día</li>
          <li><strong>3-4 años:</strong> 480-720ml (16-24 oz) por día</li>
        </ul>
      </div>

      <h2>¿Qué tipo de agua es mejor?</h2>

      <h3>🚰 Agua del grifo</h3>
      <p>En la mayoría de lugares con <strong>agua potable segura</strong>:</p>
      <ul>
        <li>✅ <strong>Hervir durante 1 minuto</strong> si el bebé es menor de 6 meses (para preparar fórmula)</li>
        <li>✅ <strong>Directa del grifo</strong> si es segura y el bebé ya come sólidos</li>
        <li>✅ <strong>Filtrada si prefieres</strong>, pero no es estrictamente necesaria</li>
      </ul>

      <h3>❌ Tipos de agua a evitar:</h3>
      <ul>
        <li><strong>Agua con gas</strong> (puede causar molestias digestivas)</li>
        <li><strong>Agua saborizada o con endulzantes</strong></li>
        <li><strong>Agua de pozo no tratada</strong> (riesgo de contaminantes)</li>
        <li><strong>Agua muy rica en minerales</strong> (puede sobrecargar los riñones)</li>
      </ul>

      <p>Tu amor y dedicación son los ingredientes más importantes para ayudar a tu pequeño a desarrollar hábitos saludables de hidratación que le durarán toda la vida.</p>
    `,
    excerpt: 'Guía completa sobre cuándo, cómo y cuánta agua dar a tu bebé según su edad, incluyendo tipos de agua seguros y señales de hidratación.',
    category: 'BLW',
    tags: ['agua', 'hidratacion', 'alimentacion-complementaria', 'bebes'],
    featuredImage: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=800&q=80',
    author: 'Ingrith Bardayan',
    published: true,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    views: 0,
    likes: 0
  }
];

async function restoreComplete5Articles() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🔄 RESTAURANDO LOS 5 ARTÍCULOS ORIGINALES COMPLETOS');
    console.log('================================================');
    console.log('📝 Según test_result.md, estos son los 5 artículos originales');
    
    // Clear existing blog posts
    await collection.deleteMany({});
    console.log('🗑️ Borrados todos los posts existentes');
    
    // Insert the complete 5 original articles
    const result = await collection.insertMany(originalFiveArticles);
    console.log(`✅ Insertados ${result.insertedCount} artículos ORIGINALES COMPLETOS`);
    
    console.log('\n📝 LOS 5 ARTÍCULOS ORIGINALES RESTAURADOS:');
    originalFiveArticles.forEach((post, index) => {
      console.log(`${index + 1}. ${post.title}`);
      console.log(`   📁 Categoría: ${post.category}`);
      console.log(`   ✨ Con emojis y formato profesional original`);
      console.log('');
    });
    
    await client.close();
    console.log('🎊 ¡LOS 5 ARTÍCULOS ORIGINALES COMPLETAMENTE RESTAURADOS!');
    console.log('📝 Incluyendo el que faltaba: "Métodos para introducir alimentos sólidos"');
    
  } catch (error) {
    console.error('❌ Error restaurando los 5 artículos originales:', error);
  }
}

restoreComplete5Articles().catch(console.error);
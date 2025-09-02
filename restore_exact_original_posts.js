#!/usr/bin/env node

const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// LOS 5 POSTS EXACTOS COMO APARECEN EN TUS IMÁGENES
const exactOriginalPosts = [
  {
    id: uuidv4(),
    title: "¿Los bebés pueden consumir sal?",
    slug: "bebes-pueden-consumir-sal",
    content: `¿Sabías que la sal puede ser un tema complejo cuando se trata de alimentación infantil? Muchas familias tienen dudas sobre cuándo y cómo introducir la sal en la dieta de sus bebés. Aquí te explico todo lo que necesitas saber.

## ¿Los bebés pueden consumir sal?

La respuesta es **sí, pero con muchas precauciones y en cantidades muy limitadas**.

Los riñones de los bebés están en desarrollo y no pueden procesar grandes cantidades de sodio. Por eso, es fundamental ser muy cuidadosos con la cantidad y el momento de introducción.

## ¿Cuándo introducir la sal?

### Antes de los 6 meses
**Nunca**. La leche materna o de fórmula proporciona todo el sodio que el bebé necesita.

### Entre 6 y 12 meses
**Muy poca o ninguna**. Los alimentos naturales ya contienen sodio suficiente para las necesidades del bebé.

### Después de los 12 meses
Se puede introducir **gradualmente y en cantidades muy pequeñas**.

## Cantidades recomendadas por edad

* **6-12 meses**: Menos de 1 gramo de sal al día (aproximadamente 400mg de sodio)
* **1-3 años**: Máximo 2 gramos de sal al día (aproximadamente 800mg de sodio)

Para darte una perspectiva: una pizca de sal contiene aproximadamente 155mg de sodio.

## Alimentos naturalmente ricos en sodio

Muchos alimentos contienen sodio naturalmente, por lo que no es necesario agregar sal:

* Apio
* Espinacas  
* Zanahorias
* Queso (en pequeñas cantidades)
* Huevos

## Consejos prácticos

### Para cocinar
* Usa hierbas y especias naturales para dar sabor
* Ajo, cebolla, orégano, albahaca son excelentes opciones
* Limón y lima pueden realzar sabores sin sodio

### En el BLW
* Ofrece los alimentos en su sabor natural
* No agregues sal a las preparaciones del bebé
* Si cocinas para toda la familia, separa la porción del bebé antes de salar

## Conclusión

La sal no es necesaria en la dieta de los bebés menores de 12 meses. Después del primer año, se puede introducir gradualmente pero siempre en cantidades mínimas. 

Recuerda que crear hábitos alimentarios saludables desde el inicio es la mejor inversión en la salud futura de tu bebé.

**Consulta siempre con tu pediatra** si tienes dudas específicas sobre la alimentación de tu bebé.`,
    excerpt: "¿Los bebés pueden consumir sal? Descubre cuándo y cómo introducir sal en la dieta de tu bebé de forma segura, y conoce alternativas saludables para dar sabor a sus comidas.",
    featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/irf4tbqg_IMG_1029.HEIC",
    category: "BLW",
    tags: ["sal", "sodio", "alimentacion-complementaria", "condimentos"],
    author: "Ingrith Bardayan",
    readTime: "5 min",
    published: true,
    createdAt: new Date("2024-12-18"),
    updatedAt: new Date("2024-12-18"),
    publishedAt: new Date("2024-12-18"),
    views: 0,
    likes: 0
  },
  {
    id: uuidv4(),
    title: "Señales de preparación para iniciar la alimentación complementaria",
    slug: "senales-preparacion-alimentacion-complementaria",
    content: `La alimentación complementaria es uno de los hitos más emocionantes en el desarrollo de tu bebé. Pero, ¿cómo saber cuándo está realmente preparado? Aquí te explico todo lo que necesitas saber para comenzar este hermoso proceso de manera segura.

## ¿Cuándo puede mi bebé empezar a comer sólidos?

La recomendación actual es introducir alimentos sólidos cuando el bebé muestre que está preparado a nivel de desarrollo, lo que ocurre normalmente **alrededor de los 6 meses de edad**.

> La Organización Mundial de la Salud (OMS) y la Academia Americana de Pediatría recomiendan la lactancia materna exclusiva durante los primeros 6 meses de vida, seguida de la introducción de alimentos complementarios nutricionalmente adecuados y seguros.

## Las 3 señales clave de preparación

Tu bebé está listo para empezar con sólidos cuando presenta **las tres señales siguientes de manera simultánea**:

### 1. 📍 Control de cabeza y cuello
* Puede **mantener la cabeza erguida** de forma estable
* Tiene buen control del cuello sin ayuda
* Puede sentarse con apoyo mínimo

### 2. 🪑 Postura sentada
* Puede **sentarse con apoyo** (no necesariamente sin ayuda)
* Mantiene una postura estable en la trona
* No se inclina hacia los lados constantemente

### 3. 🤏 Pérdida del reflejo de extrusión
* Ya no **empuja automáticamente la comida** hacia afuera con la lengua
* Puede mantener comida en la boca sin escupirla inmediatamente
* Muestra coordinación lengua-deglución mejorada

## Señales adicionales de interés

Aunque no son requisitos esenciales, estas señales indican que tu bebé está desarrollando interés por la comida:

* **👀 Interés por la comida**: Observa con curiosidad cuando otros comen
* **🤲 Intenta alcanzar la comida**: Extiende las manos hacia los alimentos
* **👄 Movimientos de masticación**: Imita los movimientos al ver comer
* **🍼 Sigue teniendo hambre**: No se sacia completamente con leche

## ¿Qué NO son señales de preparación?

Es importante no confundir estos comportamientos normales con señales de preparación:

* ❌ **Llevarse objetos a la boca** (es desarrollo normal)
* ❌ **Despertarse más por las noches** (puede tener muchas causas)
* ❌ **Llegar a cierto peso** (el desarrollo importa más que el peso)
* ❌ **Cumplir exactamente 6 meses** (algunos bebés necesitan más tiempo)

## Consejos importantes antes de empezar

💡 **Recuerda:**
* **Cada bebé es único**: No todos están listos exactamente a los 6 meses
* **Consulta con tu pediatra**: Especialmente si hay dudas sobre el desarrollo
* **No hay prisa**: Es mejor esperar a que esté completamente preparado
* **La leche sigue siendo principal**: Los sólidos complementan, no reemplazan

¿Tu bebé ya muestra estas señales? ¡Es momento de comenzar esta hermosa aventura juntos! Recuerda que cada pequeño paso es un logro y que tu acompañamiento amoroso es lo más importante en este proceso.`,
    excerpt: "Descubre las 3 señales clave que indican que tu bebé está preparado para comenzar con la alimentación complementaria de manera segura.",
    featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/qq3q9tqs_IMG_1029.HEIC",
    category: "BLW",
    tags: ["BLW", "alimentacion-complementaria", "desarrollo", "senales"],
    author: "Ingrith Bardayan",
    readTime: "5 min",
    published: true,
    createdAt: new Date("2024-12-15"),
    updatedAt: new Date("2024-12-15"),
    publishedAt: new Date("2024-12-15"),
    views: 0,
    likes: 0
  },
  {
    id: uuidv4(),
    title: "Métodos para introducir alimentos sólidos",
    slug: "metodos-introducir-alimentos-solidos",
    content: `Cuando llega el momento de iniciar la alimentación complementaria, surgen muchas preguntas sobre cuál es la mejor manera de hacerlo. ¿BLW? ¿Purés? ¿Método mixto? Aquí te explico los diferentes enfoques para que puedas elegir el que mejor se adapte a tu familia.

## Los 3 métodos principales

### 1. 🥄 Alimentación tradicional con purés

Este es el método **más conocido tradicionalmente**, donde los padres ofrecen alimentos triturados con cuchara.

**Características:**
* **Los padres controlan** qué y cuánto come el bebé
* Se comienza con **texturas muy suaves** (purés líquidos)
* Progresión gradual hacia texturas más gruesas
* Mayor control sobre la ingesta nutricional

**✅ Ventajas:**
* Fácil de implementar para cuidadores
* Menor desperdicio de comida inicial
* Control preciso de cantidades
* Ideal para bebés que necesitan tiempo extra

### 2. 👶 Baby-Led Weaning (BLW)

Un enfoque donde el **bebé se alimenta por sí mismo** desde el inicio, explorando alimentos en trozos seguros.

**Características:**
* **El bebé lidera** su proceso de alimentación
* Se ofrecen **alimentos en trozos** apropiados para la edad
* Exploración sensorial completa de texturas y sabores
* Desarrollo de autonomía desde el inicio

**✅ Ventajas:**
* **Desarrollo de coordinación** mano-ojo-boca
* **Autorregulación natural** del apetito
* Exposición temprana a texturas variadas
* Participa en comidas familiares desde el inicio
* Menos preparación especial de alimentos

### 3. 🔄 Método mixto o combinado

Combina elementos del BLW y la alimentación tradicional, adaptándose a las **necesidades específicas** de cada bebé y familia.

**Características:**
* **Flexibilidad** según la situación
* Algunas comidas con purés, otras con trozos
* Adaptación según el momento del día o cuidador
* Transición gradual entre métodos

## ¿Cómo elegir el método adecuado?

🤔 **Reflexiona sobre:**
* **Tu comodidad y confianza**: ¿Qué método te genera más tranquilidad?
* **El desarrollo de tu bebé**: ¿Muestra buena coordinación motora?
* **Tu disponibilidad de tiempo**: ¿Puedes supervisar comidas más largas?
* **Contexto familiar**: ¿Otros cuidadores están de acuerdo?
* **Cultura alimentaria**: ¿Qué se adapta mejor a tus tradiciones?

## Principios importantes independientemente del método

Sin importar qué enfoque elijas, estos principios son fundamentales:

* **🛡️ Seguridad ante todo**: Conoce los cortes seguros y supervisa siempre
* **👶 Respeta las señales del bebé**: Hambre, saciedad e interés
* **🥛 La leche sigue siendo principal**: "Comida antes del año es para probar"
* **😊 Mantén un ambiente relajado**: Las comidas deben ser momentos agradables
* **🔄 Sé flexible**: Puedes cambiar de método si no funciona

## Consejos para el éxito

> **Recuerda:** No existe un método "perfecto" para todos los bebés. Lo importante es encontrar lo que funciona mejor para tu familia, mantener la seguridad y disfrutar este proceso de descubrimiento juntos.

Sea cual sea el método que elijas, ten paciencia contigo misma y con tu bebé. Cada pequeño paso es un logro, y tu amor y dedicación son los ingredientes más importantes en esta hermosa aventura alimentaria.`,
    excerpt: "Conoce los diferentes métodos para introducir sólidos: BLW, purés tradicionales y método mixto. Encuentra el que mejor se adapte a tu familia.",
    featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/prfe1i56_IMG_1043.HEIC",
    category: "BLW",
    tags: ["BLW", "metodos", "alimentacion-complementaria", "pures"],
    author: "Ingrith Bardayan",
    readTime: "7 min",
    published: true,
    createdAt: new Date("2024-12-12"),
    updatedAt: new Date("2024-12-12"),
    publishedAt: new Date("2024-12-12"),
    views: 0,
    likes: 0
  },
  {
    id: uuidv4(),
    title: "Preguntas frecuentes sobre el inicio de la alimentación complementaria",
    slug: "preguntas-frecuentes-alimentacion-complementaria",
    content: `Cuando llega el momento de empezar con los sólidos, surgen muchas dudas. Como madre y asesora en alimentación complementaria, he recopilado las **preguntas más frecuentes** que recibo de las familias. Aquí encontrarás respuestas claras y basadas en evidencia.

## 🔪 Seguridad y preparación de alimentos

### ¿Cuál es la forma más segura de cortar y servir los alimentos?

La seguridad es lo más importante. Aquí las pautas por edad:

**6-8 meses:**
* **Trozos largos** del tamaño del puño del bebé
* **Forma de bastoncito** que sobresalga de su puñito
* **Textura suave** que se deshaga con la presión de la lengua
* **Evitar formas redondas** como uvas enteras o tomates cherry

**8-12 meses:**
* **Trozos más pequeños** que pueda tomar con el agarre de pinza
* **Tamaño aproximado** de la uña del pulgar del bebé
* **Texturas más variadas** pero siempre apropiadas

### ¿Qué alimentos debo evitar el primer año?

❌ **Alimentos prohibidos antes del año:**
* **Miel** (riesgo de botulismo)
* **Frutos secos enteros** (riesgo de atragantamiento)
* **Leche de vaca como bebida** (como ingrediente está bien)
* **Alimentos duros y redondos** (uvas enteras, palomitas)
* **Pescados altos en mercurio** (tiburón, pez espada)
* **Alimentos procesados con exceso de sal/azúcar**

## 👶 Comportamiento y desarrollo

### ¿Es normal que mi bebé tire la comida al suelo?

**¡Completamente normal!** Tirar comida es parte del aprendizaje:

* **Exploración sensorial**: Están aprendiendo sobre texturas
* **Desarrollo motor**: Practican coordinación mano-ojo
* **Causa y efecto**: Descubren qué pasa cuando sueltan algo
* **Comunicación**: Es una forma de decir "no más" o "no me gusta"

### Mi bebé solo quiere leche, ¿es normal?

Sí, es completamente normal. Recuerda:

> *"Comida antes del año es para probar, después del año es para nutrir"*

## 🍽️ Utensilios y equipamiento

### ¿Qué utensilios necesito para empezar?

**Esenciales:**
* Trona segura y estable
* Baberos (muchos baberos)
* Vasos abiertos o de aprendizaje
* Cucharas de silicona suave (opcional)

**No necesarios:**
* Platos con ventosa (pueden ser útiles pero no esenciales)
* Utensilios especiales BLW
* Procesadores de comida específicos

## 📅 Timing y progresión

### ¿Cuántas comidas al día debo ofrecer?

**6-8 meses:** 1-2 comidas al día
**8-10 meses:** 2-3 comidas al día
**10-12 meses:** 3 comidas + 1-2 snacks

### ¿Cuánto tiempo debe durar una comida?

**15-30 minutos** es suficiente. Si el bebé pierde interés, retira la comida sin presionar.

## 🚨 Cuándo consultar al pediatra

Contacta a tu pediatra si observas:
* Erupciones cutáneas después de comer
* Vómitos persistentes
* Diarrea severa
* Dificultad para respirar
* Pérdida de peso
* Rechazo total a los sólidos después de varias semanas

## 💚 Mensaje final

Recuerda que **cada bebé es único** y desarrolla sus habilidades alimentarias a su propio ritmo. Tu paciencia, amor y acompañamiento son los ingredientes más importantes en este proceso. ¡Confía en tu instinto maternal y disfruta esta hermosa etapa juntos!

¿Tienes alguna pregunta específica que no está aquí? ¡No dudes en contactarme! Estoy aquí para acompañarte en cada paso de este camino.`,
    excerpt: "Resuelve todas tus dudas sobre alimentación complementaria: seguridad, utensilios, comportamientos normales, timing y cuándo consultar al pediatra.",
    featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/830c3ybb_IMG_1018.HEIC",
    category: "FAQ",
    tags: ["FAQ", "preguntas-frecuentes", "alimentacion-complementaria", "dudas"],
    author: "Ingrith Bardayan",
    readTime: "8 min",
    published: true,
    createdAt: new Date("2024-12-10"),
    updatedAt: new Date("2024-12-10"),
    publishedAt: new Date("2024-12-10"),
    views: 0,
    likes: 0
  },
  {
    id: uuidv4(),
    title: "Agua para bebés y niños pequeños",
    slug: "agua-para-bebes-y-ninos-pequenos",
    content: `¿Los bebés realmente necesitan agua? ¿Cuándo se les puede empezar a dar? ¿Cuánta es segura? Aquí encontrarás todo lo que necesitas saber para ofrecer agua a tu bebé o niño pequeño con tranquilidad.

## ¿Cuándo pueden empezar los bebés a tomar agua?

* **Antes de los 6 meses**: No se recomienda. La leche materna o de fórmula ya aporta toda el agua que el bebé necesita. Dar agua en esta etapa puede ser peligroso, ya que puede causar desequilibrio de electrolitos y reducir el aporte de nutrientes.

* **Alrededor de los 6 meses**: Se pueden ofrecer pequeños sorbos de agua, principalmente para que el bebé practique beber en vaso.

* **Después de los 12 meses**: El agua pasa a ser necesaria, ya que los sólidos aumentan y la leche disminuye.

**Consejo**: ofrece siempre agua en un vaso abierto o con popote/pitillo, nunca en biberón.

## ¿Cuánta agua es segura?

* **6 a 12 meses**: entre 60 y 120 ml al día (2–4 onzas).
* **12 a 24 meses**: al menos 237 ml al día (8 onzas).

**Señales de buena hidratación**: 4 a 6 pañales mojados en 24 horas, buen nivel de energía, sin labios resecos ni orina oscura.

## ¿Qué tipo de agua pueden tomar?

El bebé puede beber la misma agua segura que consume la familia, siempre que la calidad sea apta para consumo humano.

**¿Y el agua con gas?** Un sorbo no hace daño, pero puede causar gases, reflujo o malestar, por lo que conviene evitarla.

## ¿Cuál es la mejor forma de ofrecer agua?

* Usa un vaso pequeño abierto (30–90 ml) o un vaso con popote.
* Es normal que al inicio el bebé tosa o se atragante un poco: el agua fluye rápido y requiere nuevas habilidades. Con práctica mejorará.
* Evita vasos entrenadores ("sippy cups") y biberones, ya que no favorecen el desarrollo de las habilidades orales.

## Preguntas frecuentes

**1. Mi bebé no quiere tomar agua, ¿qué hago?**
Dale el ejemplo: toma agua frente a él, ofrécele tu vaso o popote y ofrece pequeños sorbos varias veces al día. Con los más grandes, hazlo divertido: deja que se sirvan solos o agrega pedacitos de fruta para dar sabor.

**2. ¿El agua ayuda contra el estreñimiento?**
Sí, pero con moderación:
* 6–9 meses: menos de 120 ml al día.
* 9–12 meses: menos de 240 ml al día.

Acompaña siempre con frutas ricas en fibra como pera, papaya, ciruela, durazno o alimentos como frijoles, chía o linaza.

**3. ¿Puedo diluir la fórmula con agua si está estreñido?**
No. Diluir la fórmula es peligroso y puede causar intoxicación por agua. Consulta siempre con tu pediatra.

**4. Después del año, ¿debo tener agua disponible todo el día?**
Sí. A partir de los 12 meses es ideal dejar agua accesible durante el día, además de la que se ofrece en las comidas. Esto fomenta independencia y hábitos saludables.

**5. ¿Qué pasa si toma demasiada agua?**
Antes de los 12 meses, más de 240 ml (8 onzas) al día es excesivo. Si notas síntomas como náuseas, vómitos, confusión, sueño inusual o demasiados pañales mojados, consulta al pediatra.

## Conclusión

El agua no es esencial antes de los 12 meses, pero sí es útil para que el bebé practique con el vaso. Después del primer año, el agua debe formar parte de la rutina diaria del niño, siempre en cantidades adecuadas y como un hábito saludable desde temprano.`,
    excerpt: "¿Los bebés realmente necesitan agua? ¿Cuándo se les puede empezar a dar? ¿Cuánta es segura? Aquí encontrarás todo lo que necesitas saber para ofrecer agua a tu bebé o niño pequeño con tranquilidad.",
    featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/uw4r3efg_IMG_1067.HEIC",
    category: "BLW",
    tags: ["agua", "hidratacion", "bebes", "ninos-pequenos", "BLW", "alimentacion-complementaria"],
    author: "Ingrith Bardayan",
    readTime: "6 min",
    published: true,
    createdAt: new Date("2024-12-20"),
    updatedAt: new Date("2024-12-20"),
    publishedAt: new Date("2024-12-20"),
    views: 0,
    likes: 0
  }
];

async function restoreExactOriginalPosts() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🔄 RESTAURANDO TUS POSTS EXACTOS COMO EN LAS IMÁGENES');
    console.log('==================================================');
    
    // Clear existing blog posts
    await collection.deleteMany({});
    console.log('🗑️ Borrados todos los posts existentes');
    
    // Insert exact original posts
    const result = await collection.insertMany(exactOriginalPosts);
    console.log(`✅ Insertados ${result.insertedCount} posts EXACTOS`);
    
    console.log('\n📝 LOS 5 POSTS EXACTOS RESTAURADOS:');
    exactOriginalPosts.forEach((post, index) => {
      console.log(`${index + 1}. ${post.title}`);
      console.log(`   📁 Categoría: ${post.category}`);
      console.log(`   ⏱️ Lectura: ${post.readTime}`);
      console.log(`   📸 Imagen: ${post.featuredImage.includes('customer-assets') ? 'Tu imagen original' : 'Imagen estándar'}`);
      console.log('');
    });
    
    await client.close();
    console.log('🎊 ¡TUS POSTS EXACTOS RESTAURADOS CON ÉXITO!');
    console.log('📝 Con "Las 3 señales clave" con emojis 📍🪑🤏');
    console.log('📝 Con tus imágenes originales de los archivos subidos');
    console.log('📝 Con el contenido profesional exacto');
    
  } catch (error) {
    console.error('❌ Error restaurando posts exactos:', error);
  }
}

restoreExactOriginalPosts().catch(console.error);
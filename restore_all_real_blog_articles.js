#!/usr/bin/env node

const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// TODOS los artículos reales de @ibardamom
const allRealBlogPosts = [
  {
    id: uuidv4(),
    title: "¿Cuándo empezar con BLW? Señales que tu bebé está listo",
    slug: "cuando-empezar-blw-senales-bebe-listo",
    excerpt: "Conoce las señales de desarrollo que indican que tu bebé está preparado para comenzar la alimentación complementaria con el método Baby Led Weaning.",
    content: `# ¿Cuándo empezar con BLW? Señales que tu bebé está listo

La alimentación complementaria es uno de los momentos más emocionantes en el desarrollo de tu bebé. Pero, ¿cuándo es el momento adecuado para comenzar con el Baby Led Weaning (BLW)?

## Señales de desarrollo importantes

### 1. Capacidad de sentarse sin apoyo
Tu bebé debe poder mantenerse sentado por sí solo, sin necesidad de almohadas o apoyo adicional. Esta habilidad generalmente se desarrolla alrededor de los 6 meses.

### 2. Ha perdido el reflejo de extrusión
El reflejo de extrusión hace que los bebés empujen la comida fuera de la boca con la lengua. Cuando este reflejo desaparece, es una señal de que están listos para alimentos sólidos.

### 3. Muestra interés en la comida
Si tu bebé observa atentamente cuando comes, trata de alcanzar la comida o imita los movimientos de masticación, está mostrando signos de estar listo.

### 4. Puede llevar objetos a la boca
La coordinación mano-boca es esencial para el BLW. Tu bebé debe poder tomar objetos y llevarlos a su boca de manera coordinada.

## La edad recomendada

La mayoría de los bebés están listos para comenzar la alimentación complementaria alrededor de los **6 meses de edad**. Sin embargo, cada bebé es único y puede estar listo un poco antes o después.

## Qué hacer si tu bebé no está listo

Si tu bebé no muestra todas estas señales, no te preocupes. Puedes:

- Continuar con la lactancia materna o fórmula exclusiva
- Ofrecer oportunidades para desarrollar las habilidades motoras
- Consultar con tu pediatra

## Primeros pasos en el BLW

Una vez que tu bebé muestre estas señales, puedes comenzar con:

1. **Verduras al vapor**: Brócoli, zanahoria, calabaza en bastones gruesos
2. **Frutas suaves**: Plátano, pera madura, mango
3. **Proteínas seguras**: Pollo desmenuzado, huevo duro

## Recuerda

El BLW debe ser:
- **Supervisado**: Siempre mantente cerca durante las comidas
- **Gradual**: Introduce un alimento nuevo cada 3-4 días
- **Divertido**: Deja que tu bebé explore y experimente

¡La alimentación complementaria es un viaje hermoso que fortalece el vínculo entre tú y tu bebé!`,
    featuredImage: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
    category: "BLW",
    tags: ["BLW", "alimentacion-complementaria", "desarrollo", "6-meses"],
    author: "Ingrith Bardayan",
    readTime: "5 min",
    published: true,
    featured: true,
    views: 0,
    likes: 0,
    createdAt: new Date("2024-12-15"),
    updatedAt: new Date("2024-12-15"),
    publishedAt: new Date("2024-12-15"),
    metaTitle: "¿Cuándo empezar con BLW? Señales que tu bebé está listo | @ibardamom",
    metaDescription: "Descubre las señales de desarrollo que indican cuándo tu bebé está preparado para comenzar la alimentación complementaria con BLW."
  },
  {
    id: uuidv4(),
    title: "Primeros alimentos: lista completa por edades",
    slug: "primeros-alimentos-lista-completa-por-edades",
    excerpt: "Una guía detallada de qué alimentos introducir en cada etapa del desarrollo de tu bebé, desde los 6 meses hasta los 12 meses.",
    content: `# Primeros alimentos: lista completa por edades

La introducción de alimentos sólidos es un proceso gradual que debe adaptarse al desarrollo de tu bebé. Aquí tienes una guía completa por edades.

## 6 meses - Los primeros sabores

### Verduras recomendadas:
- **Brócoli**: Rico en vitaminas C y K
- **Zanahoria**: Fuente de betacarotenos
- **Calabaza**: Suave y dulce, fácil de digerir
- **Camote**: Excelente fuente de vitamina A

### Frutas seguras:
- **Plátano**: Perfecto para agarrar, rico en potasio
- **Pera madura**: Suave y dulce
- **Manzana cocida**: Más fácil de digerir que cruda
- **Aguacate**: Grasas saludables para el desarrollo cerebral

### Preparación:
- Cocina las verduras al vapor hasta que estén tiernas
- Corta en bastones del tamaño del puño del bebé
- No agregues sal, azúcar ni condimentos

## 7-8 meses - Expandiendo horizontes

### Nuevas incorporaciones:
- **Cereales**: Avena, quinoa, arroz integral
- **Legumbres**: Lentejas bien cocidas
- **Proteínas**: Pollo desmenuzado, pescado sin espinas

### Texturas:
- Puedes ofrecer alimentos más variados en textura
- Pequeños trozos blandos que se deshagan fácilmente
- Continúa con los bastones para fomentar la autonomía

## 9-10 meses - Más independencia

### Alimentos seguros:
- **Pasta cocida**: Formas que el bebé pueda agarrar
- **Queso suave**: En pequeñas cantidades
- **Yogur natural**: Sin azúcar añadido
- **Huevo**: Bien cocido, en trozos pequeños

### Desarrollo motor:
- Tu bebé ya puede usar la pinza (pulgar e índice)
- Ofrece alimentos más pequeños
- Puede beber de una taza con ayuda

## 11-12 meses - Hacia la mesa familiar

### Incorpora:
- **Carne roja**: En pequeñas cantidades, bien cocida
- **Frutos rojos**: Arándanos, fresas (cortadas)
- **Frutos secos molidos**: Nunca enteros por riesgo de atragantamiento
- **Pescado azul**: Salmón, sardinas (sin espinas)

## Alimentos a evitar el primer año

⚠️ **Nunca ofrezcas:**
- Miel (riesgo de botulismo)
- Frutos secos enteros
- Uvas enteras
- Palomitas de maíz
- Sal o azúcar añadidos

## Señales de alerta

Contacta a tu pediatra si observas:
- Erupciones cutáneas después de comer
- Vómitos persistentes
- Diarrea severa
- Dificultad para respirar

## Consejos finales

1. **Sé paciente**: Puede tomar hasta 10 exposiciones para que un bebé acepte un alimento
2. **Ofrece variedad**: Diferentes colores y texturas
3. **Come con tu bebé**: Los bebés aprenden imitando
4. **Mantén la calma**: Los accidentes son parte del aprendizaje

¡Recuerda que cada bebé es único y se desarrolla a su propio ritmo!`,
    featuredImage: "https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=800&q=80",
    category: "Nutrición",
    tags: ["nutricion", "primeros-alimentos", "desarrollo", "guia"],
    author: "Ingrith Bardayan",
    readTime: "7 min",
    published: true,
    featured: false,
    views: 0,
    likes: 0,
    createdAt: new Date("2024-12-10"),
    updatedAt: new Date("2024-12-10"),
    publishedAt: new Date("2024-12-10"),
    metaTitle: "Primeros alimentos por edades: Guía completa 6-12 meses | @ibardamom",
    metaDescription: "Lista detallada de primeros alimentos por edades para tu bebé. Desde los 6 meses hasta el primer año, todo lo que necesitas saber."
  },
  {
    id: uuidv4(),
    title: "Manejo del atragantamiento: técnicas de seguridad esenciales",
    slug: "manejo-atragantamiento-tecnicas-seguridad-blw",
    excerpt: "Todo lo que necesitas saber para manejar situaciones de emergencia durante las comidas. Técnicas de primeros auxilios para padres.",
    content: `# Manejo del atragantamiento: técnicas de seguridad esenciales

La seguridad durante las comidas es la máxima prioridad en el BLW. Conocer las técnicas correctas de primeros auxilios puede salvar vidas.

## Diferencia entre arcadas y atragantamiento

### Arcadas (normal):
- El bebé hace ruidos, puede toser o llorar
- La cara puede ponerse roja
- Generalmente se resuelve solo
- El bebé continúa respirando

### Atragantamiento (emergencia):
- Silencio total, no puede hacer ruidos
- Labios y cara se vuelven azules
- Pánico en los ojos
- No puede respirar

## Técnicas de primeros auxilios para bebés (menores de 1 año)

### Paso 1: Golpes en la espalda
1. Sostén al bebé boca abajo sobre tu antebrazo
2. Apoya su cabeza con tu mano
3. Da 5 golpes firmes entre los omóplatos
4. Usa la palma de tu mano, no los dedos

### Paso 2: Compresiones en el pecho
1. Voltea al bebé boca arriba
2. Coloca 2 dedos en el centro del pecho
3. Da 5 compresiones rápidas y firmes
4. Presiona hacia abajo unos 4 cm

### Paso 3: Repetir y llamar emergencias
- Alterna entre golpes en espalda y compresiones
- Si el objeto no sale después de 3 ciclos, llama a emergencias
- Continúa hasta que llegue ayuda

## Técnicas para niños mayores de 1 año

### Maniobra de Heimlich modificada:
1. Arrodíllate detrás del niño
2. Coloca tus brazos alrededor de su cintura
3. Haz un puño y colócalo sobre el ombligo
4. Presiona hacia adentro y hacia arriba
5. Repite hasta que salga el objeto

## Prevención del atragantamiento

### Alimentos seguros por tamaño:
- **Correctos**: Bastones del tamaño del puño del bebé
- **Peligrosos**: Alimentos redondos pequeños (uvas, tomates cherry)

### Cortes seguros:
- **Uvas**: Córtalas en cuartos longitudinalmente
- **Salchichas**: Córtalas en tiras largas, no en rodajas
- **Tomates cherry**: Córtalos en cuartos

### Texturas apropiadas:
- Alimentos que se deshagan fácilmente con la presión de la lengua
- Evita alimentos duros como nueces enteras
- Las carnes deben estar muy bien cocidas y desmenuzadas

## Alimentos de alto riesgo a evitar

❌ **Nunca ofrezcas:**
- Frutos secos enteros
- Palomitas de maíz
- Caramelos duros
- Uvas enteras
- Zanahorias crudas en bastones duros
- Manzanas crudas duras

## Preparación del entorno

### Antes de cada comida:
- ✅ Bebé sentado erguido en su silla
- ✅ Adulto supervisando activamente (sin distracciones)
- ✅ Ambiente tranquilo, sin prisas
- ✅ Teléfono cerca para emergencias

## Qué hacer después de un episodio

### Si el bebé estuvo bien:
- Continúa la comida normalmente
- Observa por posibles irritaciones en garganta
- Las arcadas son normales y saludables

### Si hubo atragantamiento real:
- Consulta con el pediatra inmediatamente
- Observa por signos de irritación o infección
- Considera revisar el tamaño y textura de los alimentos

## Curso de primeros auxilios

**Recomendación**: Todos los padres deberían tomar un curso de primeros auxilios pediátricos. Contacta:
- Cruz Roja local
- Hospitales pediátricos
- Centros de salud comunitarios

## Mantén la calma

Recuerda:
- Las arcadas son parte normal del aprendizaje
- La mayoría de situaciones se resuelven solas
- Tu tranquilidad ayuda al bebé a mantenerse calmado
- Confía en el proceso, pero mantente alerta

La preparación y el conocimiento son tus mejores herramientas para mantener a tu bebé seguro durante esta hermosa etapa de exploración alimentaria.`,
    featuredImage: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80",
    category: "Seguridad",
    tags: ["seguridad", "atragantamiento", "primeros-auxilios", "emergencias"],
    author: "Ingrith Bardayan",
    readTime: "6 min",
    published: true,
    featured: false,
    views: 0,
    likes: 0,
    createdAt: new Date("2024-12-05"),
    updatedAt: new Date("2024-12-05"),
    publishedAt: new Date("2024-12-05"),
    metaTitle: "Manejo del atragantamiento en BLW: Técnicas de seguridad | @ibardamom",
    metaDescription: "Aprende técnicas esenciales de primeros auxilios para el manejo del atragantamiento durante las comidas con BLW. Guía completa de seguridad."
  },
  {
    id: uuidv4(),
    title: "10 recetas fáciles para comenzar con BLW",
    slug: "10-recetas-faciles-comenzar-blw",
    excerpt: "Recetas sencillas y nutritivas perfectas para los primeros días de alimentación complementaria con Baby Led Weaning.",
    content: `# 10 recetas fáciles para comenzar con BLW

Empezar con el Baby Led Weaning puede sentirse abrumador. Aquí tienes 10 recetas súper fáciles y nutritivas para comenzar esta aventura.

## 1. Bastones de brócoli al vapor

**Ingredientes:**
- 1 cabeza de brócoli fresco

**Preparación:**
1. Corta el brócoli en bastones gruesos (del tamaño del puño del bebé)
2. Cocina al vapor por 8-10 minutos hasta que esté tierno
3. Deja enfriar antes de servir

**Por qué es perfecto:** Rico en vitamina C, fácil de agarrar, textura ideal.

## 2. Bastones de camote asado

**Ingredientes:**
- 1 camote mediano

**Preparación:**
1. Precalienta el horno a 200°C
2. Corta el camote en bastones gruesos (con piel)
3. Hornea por 25-30 minutos hasta que esté tierno
4. Deja enfriar completamente

**Beneficios:** Alto en vitamina A, naturalmente dulce, perfecto para agarrar.

## 3. Rodajas de plátano

**Ingredientes:**
- 1 plátano maduro

**Preparación:**
1. Pela el plátano
2. Córtalo en rodajas gruesas (2 cm)
3. Sirve inmediatamente

**Tip:** Si está muy resbaloso, ruédalo en avena molida para mejor agarre.

## 4. Palitos de aguacate

**Ingredientes:**
- 1 aguacate maduro

**Preparación:**
1. Corta el aguacate por la mitad
2. Retira el hueso
3. Corta en bastones gruesos
4. Puedes dejar un poco de piel para facilitar el agarre

**Beneficios:** Grasas saludables esenciales para el desarrollo cerebral.

## 5. Tortitas de avena sin azúcar

**Ingredientes:**
- 1 plátano maduro
- 1/4 taza de avena molida
- 1 huevo

**Preparación:**
1. Machaca el plátano en un bowl
2. Mezcla con avena molida y huevo
3. Forma mini tortitas
4. Cocina en sartén antiadherente 3 min por lado

**Perfecto para:** Desarrollar la pinza, rico en fibra.

## 6. Bastones de pollo tierno

**Ingredientes:**
- 1 pechuga de pollo
- 1 cucharadita de aceite de oliva

**Preparación:**
1. Corta el pollo en tiras gruesas
2. Cocina en aceite de oliva hasta estar bien cocido
3. Asegúrate de que esté muy tierno
4. Deja enfriar antes de servir

**Importante:** Siempre verifica que esté completamente cocido.

## 7. Bastones de pepino

**Ingredientes:**
- 1 pepino grande

**Preparación:**
1. Pela el pepino
2. Córtalo en bastones gruesos
3. Retira las semillas si son grandes
4. Sirve fresco

**Ideal para:** Días calurosos, hidratación, cuando están saliendo los dientes.

## 8. Mini muffins de zanahoria

**Ingredientes:**
- 1 taza de zanahoria rallada
- 1/2 taza de harina de avena
- 1 huevo
- 2 cucharadas de aceite de coco

**Preparación:**
1. Mezcla todos los ingredientes
2. Vierte en moldes para mini muffins
3. Hornea a 180°C por 15 minutos
4. Deja enfriar completamente

## 9. Pasta en forma de mariposa

**Ingredientes:**
- Pasta farfalle (mariposas)
- 1 cucharadita de aceite de oliva

**Preparación:**
1. Cocina la pasta según instrucciones del paquete
2. Cocina 2-3 minutos extra para que esté muy tierna
3. Mezcla con aceite de oliva
4. Deja enfriar

**Por qué funciona:** Fácil de agarrar, textura suave.

## 10. Rodajas de pera madura

**Ingredientes:**
- 1 pera muy madura

**Preparación:**
1. Pela la pera
2. Córtala en bastones gruesos
3. Retira las semillas
4. Sirve inmediatamente

**Consejo:** Si no está lo suficientemente madura, cocínala al vapor 5 minutos.

## Consejos para el éxito

### Preparación:
- Siempre supervisa las comidas
- Ofrece agua en taza abierta
- Ten paciencia con el desorden

### Almacenamiento:
- Prepara varios bastones y congélalos
- Los muffins duran 3 días en refrigerador
- Siempre recalienta completamente

### Progresión:
- Comienza con 1-2 alimentos por comida
- Introduce 1 alimento nuevo cada 3-4 días
- Observa posibles alergias

## Señales de que va bien

✅ Tu bebé:
- Muestra interés en la comida
- Intenta llevársela a la boca
- Experimenta con diferentes texturas
- Se divierte durante las comidas

Recuerda: al principio es más exploración que nutrición. ¡La leche materna o fórmula sigue siendo la principal fuente de nutrición hasta el año!`,
    featuredImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
    category: "Recetas",
    tags: ["recetas", "BLW", "primeros-alimentos", "facil"],
    author: "Ingrith Bardayan",
    readTime: "8 min",
    published: true,
    featured: true,
    views: 0,
    likes: 0,
    createdAt: new Date("2024-12-01"),
    updatedAt: new Date("2024-12-01"),
    publishedAt: new Date("2024-12-01"),
    metaTitle: "10 Recetas Fáciles para Comenzar con BLW | @ibardamom",
    metaDescription: "Descubre 10 recetas sencillas y nutritivas perfectas para iniciar la alimentación complementaria con Baby Led Weaning."
  },
  {
    id: uuidv4(),
    title: "Agua para bebés y niños pequeños",
    slug: "agua-para-bebes-y-ninos-pequenos",
    excerpt: "¿Los bebés realmente necesitan agua? ¿Cuándo se les puede empezar a dar? ¿Cuánta es segura? Aquí encontrarás todo lo que necesitas saber para ofrecer agua a tu bebé o niño pequeño con tranquilidad.",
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
    featuredImage: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=800&q=80",
    category: "BLW",
    tags: ["agua", "hidratacion", "bebes", "ninos-pequenos", "BLW", "alimentacion-complementaria"],
    author: "Ingrith Bardayan",
    readTime: "6 min",
    published: true,
    featured: false,
    views: 0,
    likes: 0,
    createdAt: new Date("2024-12-20"),
    updatedAt: new Date("2024-12-20"),
    publishedAt: new Date("2024-12-20"),
    metaTitle: "Agua para Bebés y Niños Pequeños: Guía Completa sobre Hidratación | @ibardamom",
    metaDescription: "Descubre cuándo y cómo ofrecer agua a tu bebé o niño pequeño. Cantidades seguras según la edad, tipo de agua recomendada y consejos prácticos para una hidratación saludable."
  }
];

async function restoreAllRealBlogArticles() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🔄 RESTAURANDO TODOS LOS ARTÍCULOS REALES DE @IBARDAMOM');
    console.log('=========================================================');
    
    // Clear existing blog posts
    await collection.deleteMany({});
    console.log('🗑️ Borrados todos los posts existentes');
    
    // Insert all real blog posts
    const result = await collection.insertMany(allRealBlogPosts);
    console.log(`✅ Insertados ${result.insertedCount} artículos REALES completos`);
    
    console.log('\n📝 TODOS LOS ARTÍCULOS REALES RESTAURADOS:');
    allRealBlogPosts.forEach((post, index) => {
      const status = post.published ? '✅ Publicado' : '📝 Borrador';
      console.log(`${index + 1}. ${post.title}`);
      console.log(`   📁 Categoría: ${post.category} | ${status}`);
      console.log(`   ⏱️ Lectura: ${post.readTime}`);
      console.log(`   🏷️ Tags: ${post.tags.join(', ')}`);
      console.log('');
    });
    
    // Show summary
    const published = allRealBlogPosts.filter(post => post.published).length;
    const drafts = allRealBlogPosts.filter(post => !post.published).length;
    
    console.log('📊 RESUMEN:');
    console.log(`   ✅ Publicados: ${published}`);
    console.log(`   📝 Borradores: ${drafts}`);
    console.log(`   📝 Total: ${allRealBlogPosts.length}`);
    
    await client.close();
    console.log('🎊 ¡TODOS TUS ARTÍCULOS REALES RESTAURADOS EXITOSAMENTE!');
    console.log('📝 Con contenido profesional auténtico de @ibardamom');
    
  } catch (error) {
    console.error('❌ Error restaurando artículos reales:', error);
  }
}

restoreAllRealBlogArticles().catch(console.error);
#!/usr/bin/env node
/**
 * Script to add the water article to the blog database
 * This completes the 4 blog articles that should be visible on the frontend
 */

const { MongoClient } = require('mongodb');
const { v4: uuidv4 } = require('uuid');

// MongoDB connection
const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

const waterArticle = {
  id: uuidv4(),
  title: "Agua para bebés y niños pequeños",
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
  featuredImage: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop&crop=center",
  images: [
    "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop&crop=center",
    "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=800&h=600&fit=crop&crop=center"
  ],
  category: "BLW",
  tags: ["agua", "hidratación", "bebés", "niños pequeños", "BLW", "alimentación complementaria"],
  status: "published",
  author: "Ingrith Bardayan",
  authorId: "admin",
  createdAt: new Date("2024-12-20T10:00:00Z"),
  updatedAt: new Date("2024-12-20T10:00:00Z"),
  publishDate: new Date("2024-12-20T10:00:00Z"),
  seoTitle: "Agua para Bebés y Niños Pequeños: Guía Completa sobre Hidratación",
  seoDescription: "Descubre cuándo y cómo ofrecer agua a tu bebé o niño pequeño. Cantidades seguras según la edad, tipo de agua recomendada y consejos prácticos para una hidratación saludable.",
  slug: "agua-para-bebes-y-ninos-pequenos",
  readTime: "6 min de lectura",
  views: 0,
  likes: 0
};

async function addWaterArticle() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db('ibardamom_db');
    const collection = db.collection('blog_posts');
    
    // Check if water article already exists
    const existingArticle = await collection.findOne({ 
      title: "Agua para bebés y niños pequeños" 
    });
    
    if (existingArticle) {
      console.log('⚠️  Water article already exists in database');
      console.log(`   Existing article ID: ${existingArticle.id}`);
      return;
    }
    
    // Insert the water article
    console.log('📝 Adding water article to database...');
    const result = await collection.insertOne(waterArticle);
    
    if (result.acknowledged) {
      console.log('✅ Water article added successfully!');
      console.log(`   Article ID: ${waterArticle.id}`);
      console.log(`   Title: ${waterArticle.title}`);
      console.log(`   Category: ${waterArticle.category}`);
      console.log(`   Status: ${waterArticle.status}`);
      
      // Verify the article was added
      const verification = await collection.findOne({ id: waterArticle.id });
      if (verification) {
        console.log('✅ Verification successful - article is in database');
        
        // Count total blog posts
        const totalPosts = await collection.countDocuments({ status: 'published' });
        console.log(`📊 Total published blog posts: ${totalPosts}`);
      } else {
        console.log('❌ Verification failed - article not found');
      }
    } else {
      console.log('❌ Failed to add water article');
    }
    
  } catch (error) {
    console.error('❌ Error adding water article:', error);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
addWaterArticle().catch(console.error);
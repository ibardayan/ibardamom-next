#!/usr/bin/env node
/**
 * Script to improve the formatting of existing blog articles for better readability
 */

const { MongoClient } = require('mongodb');

// MongoDB connection
const uri = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

// Improved content for the water article
const improvedWaterArticle = `¿Los bebés realmente necesitan agua? ¿Cuándo se les puede empezar a dar? ¿Cuánta es segura? Aquí encontrarás todo lo que necesitas saber para ofrecer agua a tu bebé o niño pequeño con tranquilidad.

## ¿Cuándo pueden empezar los bebés a tomar agua?

**Antes de los 6 meses**: No se recomienda. La leche materna o de fórmula ya aporta toda el agua que el bebé necesita. Dar agua en esta etapa puede ser peligroso, ya que puede causar desequilibrio de electrolitos y reducir el aporte de nutrientes.

**Alrededor de los 6 meses**: Se pueden ofrecer pequeños sorbos de agua, principalmente para que el bebé practique beber en vaso.

**Después de los 12 meses**: El agua pasa a ser necesaria, ya que los sólidos aumentan y la leche disminuye.

**Consejo**: ofrece siempre agua en un vaso abierto o con popote/pitillo, nunca en biberón.

## ¿Cuánta agua es segura?

* **6 a 12 meses**: entre 60 y 120 ml al día (2–4 onzas)
* **12 a 24 meses**: al menos 237 ml al día (8 onzas)

**Señales de buena hidratación**: 4 a 6 pañales mojados en 24 horas, buen nivel de energía, sin labios resecos ni orina oscura.

## ¿Qué tipo de agua pueden tomar?

El bebé puede beber la misma agua segura que consume la familia, siempre que la calidad sea apta para consumo humano.

**¿Y el agua con gas?** Un sorbo no hace daño, pero puede causar gases, reflujo o malestar, por lo que conviene evitarla.

## ¿Cuál es la mejor forma de ofrecer agua?

* Usa un vaso pequeño abierto (30–90 ml) o un vaso con popote
* Es normal que al inicio el bebé tosa o se atragante un poco: el agua fluye rápido y requiere nuevas habilidades. Con práctica mejorará
* Evita vasos entrenadores ("sippy cups") y biberones, ya que no favorecen el desarrollo de las habilidades orales

## Preguntas frecuentes

### 1. Mi bebé no quiere tomar agua, ¿qué hago?
Dale el ejemplo: toma agua frente a él, ofrécele tu vaso o popote y ofrece pequeños sorbos varias veces al día. Con los más grandes, hazlo divertido: deja que se sirvan solos o agrega pedacitos de fruta para dar sabor.

### 2. ¿El agua ayuda contra el estreñimiento?
Sí, pero con moderación:
* **6–9 meses**: menos de 120 ml al día
* **9–12 meses**: menos de 240 ml al día

Acompaña siempre con frutas ricas en fibra como pera, papaya, ciruela, durazno o alimentos como frijoles, chía o linaza.

### 3. ¿Puedo diluir la fórmula con agua si está estreñido?
**No**. Diluir la fórmula es peligroso y puede causar intoxicación por agua. Consulta siempre con tu pediatra.

### 4. Después del año, ¿debo tener agua disponible todo el día?
**Sí**. A partir de los 12 meses es ideal dejar agua accesible durante el día, además de la que se ofrece en las comidas. Esto fomenta independencia y hábitos saludables.

### 5. ¿Qué pasa si toma demasiada agua?
Antes de los 12 meses, más de 240 ml (8 onzas) al día es excesivo. Si notas síntomas como náuseas, vómitos, confusión, sueño inusual o demasiados pañales mojados, consulta al pediatra.

## Conclusión

El agua no es esencial antes de los 12 meses, pero sí es útil para que el bebé practique con el vaso. Después del primer año, el agua debe formar parte de la rutina diaria del niño, siempre en cantidades adecuadas y como un hábito saludable desde temprano.`;

// Improved content for the salt article  
const improvedSaltArticle = `¿Sabías que la sal puede ser un tema complejo cuando se trata de alimentación infantil? Muchas familias tienen dudas sobre cuándo y cómo introducir la sal en la dieta de sus bebés. Aquí te explico todo lo que necesitas saber.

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

## Señales de exceso de sodio

Está atenta a estas señales que pueden indicar consumo excesivo de sal:

* Sed excesiva
* Hinchazón
* Irritabilidad  
* Problemas para dormir
* Presión arterial elevada (en casos extremos)

## Consejos prácticos

### Para cocinar
* Usa hierbas y especias naturales para dar sabor
* Ajo, cebolla, orégano, albahaca son excelentes opciones
* Limón y lima pueden realzar sabores sin sodio

### Al comprar alimentos
* Lee las etiquetas nutricionales
* Evita productos procesados para bebés
* Elige versiones bajas en sodio cuando sea posible

### En el BLW
* Ofrece los alimentos en su sabor natural
* No agregues sal a las preparaciones del bebé
* Si cocinas para toda la familia, separa la porción del bebé antes de salar

## Mitos comunes sobre la sal

### "Los bebés necesitan sal para crecer"
**Falso**. Los bebés obtienen todo el sodio necesario de los alimentos naturales.

### "Si no le doy sal, no va a comer"
**Falso**. Los bebés desarrollan preferencias por sabores naturales cuando no se exponen a sal añadida tempranamente.

### "La sal del Himalaya es mejor para bebés"
**Falso**. Independientemente del tipo, la sal sigue siendo sodio y debe limitarse.

## Conclusión

La sal no es necesaria en la dieta de los bebés menores de 12 meses. Después del primer año, se puede introducir gradualmente pero siempre en cantidades mínimas. 

Recuerda que crear hábitos alimentarios saludables desde el inicio es la mejor inversión en la salud futura de tu bebé.

**Consulta siempre con tu pediatra** si tienes dudas específicas sobre la alimentación de tu bebé.`;

async function improveArticles() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db('ibardamom_db');
    const collection = db.collection('blog_posts');
    
    console.log('📝 Updating water article...');
    await collection.updateOne(
      { title: "Agua para bebés y niños pequeños" },
      { 
        $set: { 
          content: improvedWaterArticle,
          updatedAt: new Date()
        } 
      }
    );
    
    console.log('📝 Updating salt article...');
    await collection.updateOne(
      { title: "¿Los bebés pueden consumir sal?" },
      { 
        $set: { 
          content: improvedSaltArticle,
          updatedAt: new Date()
        } 
      }
    );
    
    console.log('✅ Articles updated successfully!');
    console.log('✅ Content is now properly formatted with:');
    console.log('   - Clear section headers (## and ###)');
    console.log('   - Proper paragraph breaks');
    console.log('   - Formatted lists with bullet points');
    console.log('   - Bold text for emphasis');
    console.log('   - Better readability and structure');
    
  } catch (error) {
    console.error('❌ Error updating articles:', error);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
improveArticles().catch(console.error);
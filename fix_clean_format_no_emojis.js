#!/usr/bin/env node

const { MongoClient } = require('mongodb');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// FORMATO LIMPIO SIN EMOJIS - EXACTO COMO EN TUS FOTOS
const cleanFormattedContent = {
  "Señales de preparación para iniciar la alimentación complementaria": `La alimentación complementaria es uno de los hitos más emocionantes en el desarrollo de tu bebé. Pero, ¿cómo saber cuándo está realmente preparado? Aquí te explico todo lo que necesitas saber para comenzar este hermoso proceso de manera segura.

## ¿Cuándo puede mi bebé empezar a comer sólidos?

La recomendación actual es introducir alimentos sólidos cuando el bebé muestre que está preparado a nivel de desarrollo, lo que ocurre normalmente **alrededor de los 6 meses de edad**.

> La Organización Mundial de la Salud (OMS) y la Academia Americana de Pediatría recomiendan la lactancia materna exclusiva durante los primeros 6 meses de vida, seguida de la introducción de alimentos complementarios nutricionalmente adecuados y seguros.

## Las 3 señales clave de preparación

Tu bebé está listo para empezar con sólidos cuando presenta **las tres señales siguientes de manera simultánea**:

### 1. Control de cabeza y cuello
* Puede **mantener la cabeza erguida** de forma estable
* Tiene buen control del cuello sin ayuda
* Puede sentarse con apoyo mínimo

### 2. Postura sentada
* Puede **sentarse con apoyo** (no necesariamente sin ayuda)
* Mantiene una postura estable en la trona
* No se inclina hacia los lados constantemente

### 3. Pérdida del reflejo de extrusión
* Ya no **empuja automáticamente la comida** hacia afuera con la lengua
* Puede mantener comida en la boca sin escupirla inmediatamente
* Muestra coordinación lengua-deglución mejorada

## Señales adicionales de interés

Aunque no son requisitos esenciales, estas señales indican que tu bebé está desarrollando interés por la comida:

* **Interés por la comida**: Observa con curiosidad cuando otros comen
* **Intenta alcanzar la comida**: Extiende las manos hacia los alimentos
* **Movimientos de masticación**: Imita los movimientos al ver comer
* **Sigue teniendo hambre**: No se sacia completamente con leche

## ¿Qué NO son señales de preparación?

Es importante no confundir estos comportamientos normales con señales de preparación:

* **Llevarse objetos a la boca** (es desarrollo normal)
* **Despertarse más por las noches** (puede tener muchas causas)
* **Llegar a cierto peso** (el desarrollo importa más que el peso)
* **Cumplir exactamente 6 meses** (algunos bebés necesitan más tiempo)

## Consejos importantes antes de empezar

**Recuerda:**
* **Cada bebé es único**: No todos están listos exactamente a los 6 meses
* **Consulta con tu pediatra**: Especialmente si hay dudas sobre el desarrollo
* **No hay prisa**: Es mejor esperar a que esté completamente preparado
* **La leche sigue siendo principal**: Los sólidos complementan, no reemplazan

¿Tu bebé ya muestra estas señales? Es momento de comenzar esta hermosa aventura juntos. Recuerda que cada pequeño paso es un logro y que tu acompañamiento amoroso es lo más importante en este proceso.`
};

async function fixCleanFormatNoEmojis() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('🧹 ARREGLANDO FORMATO LIMPIO SIN EMOJIS');
    console.log('====================================');
    
    for (const [title, content] of Object.entries(cleanFormattedContent)) {
      console.log(`📝 Actualizando formato LIMPIO: "${title}"`);
      
      const result = await collection.updateOne(
        { title: title },
        { 
          $set: { 
            content: content,
            updatedAt: new Date()
          } 
        }
      );
      
      if (result.matchedCount > 0) {
        console.log(`   ✅ Formato LIMPIO actualizado - SIN EMOJIS`);
      } else {
        console.log(`   ⚠️ Artículo no encontrado`);
      }
    }
    
    console.log('\n🎯 FORMATO LIMPIO APLICADO');
    console.log('=========================');
    console.log('✅ Ahora el artículo tiene formato LIMPIO:');
    console.log('   📝 "Las 3 señales clave de preparación" - SIN EMOJIS');
    console.log('   📝 "Control de cabeza y cuello" - SIN EMOJIS');
    console.log('   📝 "Postura sentada" - SIN EMOJIS');
    console.log('   📝 "Pérdida del reflejo de extrusión" - SIN EMOJIS');
    console.log('   🎯 FORMATO EXACTO como en tus fotos');
    
    await client.close();
    console.log('🎉 ¡Formato LIMPIO aplicado exitosamente!');
    
  } catch (error) {
    console.error('❌ Error arreglando formato limpio:', error);
  }
}

fixCleanFormatNoEmojis().catch(console.error);
const { MongoClient } = require('mongodb')

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017'
const DB_NAME = process.env.DB_NAME || 'ibardamom_db'

async function fixNuggetsImage() {
  const client = new MongoClient(MONGO_URL)

  try {
    await client.connect()
    console.log('✅ Conectado a MongoDB')

    const db = client.db(DB_NAME)
    const collection = db.collection('recipes')

    // Actualizar la imagen de los nuggets de salmón y papa
    const updateResult = await collection.updateOne(
      { id: 'nuggets-salmon-papa-003' },
      { 
        $set: { 
          image: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/9hrxx9sh_image-17.png',
          updatedAt: new Date().toISOString()
        }
      }
    )

    if (updateResult.matchedCount > 0) {
      console.log('✅ Imagen de nuggets de salmón y papa actualizada correctamente')
    } else {
      console.log('❌ No se encontró la receta de nuggets de salmón y papa')
    }

    // Verificar el cambio
    const recipe = await collection.findOne({ id: 'nuggets-salmon-papa-003' })
    if (recipe) {
      console.log(`✅ Nueva imagen URL: ${recipe.image}`)
    }

  } catch (error) {
    console.error('❌ Error actualizando imagen:', error)
  } finally {
    await client.close()
  }
}

fixNuggetsImage()
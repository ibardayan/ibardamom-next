const { MongoClient } = require('mongodb')

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017'
const DB_NAME = process.env.DB_NAME || 'ibardamom_db'

console.log(`
🔧 MANUAL IMAGE UPDATE SCRIPT
===============================

Este script te permitirá actualizar manualmente la imagen de los nuggets de salmón y papa.

Imágenes disponibles que subiste:
1. Easy-maple-oatmeal-cookies.jpg
2. Hulk-pasta.jpg  
3. Sweet-potato-salmon-cakes-served-with-broccoli.webp
4. image-17.png (primera versión)
5. image-17.png (segunda versión - actualmente usada)
6. IMG_8372-scaled.webp

¿Cuál quieres usar? Aquí tienes las URLs:
`)

// URLs de las imágenes disponibles
const availableImages = {
  1: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/g6zsxo06_Easy-maple-oatmeal-cookies.jpg',
  2: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/dg0yg5p0_Hulk-pasta.jpg',
  3: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/a5nknptb_Sweet-potato-salmon-cakes-served-with-broccoli.webp',
  4: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/wbb8dx7x_image-17.png',
  5: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/9hrxx9sh_image-17.png',
  6: 'https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/tr1u7q8r_IMG_8372-scaled.webp'
}

async function showCurrentImage() {
  const client = new MongoClient(MONGO_URL)
  try {
    await client.connect()
    const db = client.db(DB_NAME)
    const collection = db.collection('recipes')
    
    const recipe = await collection.findOne({ id: 'nuggets-salmon-papa-003' })
    if (recipe) {
      console.log('📸 IMAGEN ACTUAL:')
      console.log(`URL: ${recipe.image}`)
      console.log(`Título: ${recipe.title}`)
      console.log('')
    }
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await client.close()
  }
}

async function updateImage(imageUrl) {
  if (!imageUrl) {
    console.log('❌ No se proporcionó URL de imagen')
    return
  }

  const client = new MongoClient(MONGO_URL)
  try {
    await client.connect()
    const db = client.db(DB_NAME)
    const collection = db.collection('recipes')
    
    const result = await collection.updateOne(
      { id: 'nuggets-salmon-papa-003' },
      { 
        $set: { 
          image: imageUrl,
          updatedAt: new Date().toISOString()
        }
      }
    )
    
    if (result.matchedCount > 0) {
      console.log('✅ Imagen actualizada exitosamente!')
      console.log(`Nueva URL: ${imageUrl}`)
    } else {
      console.log('❌ No se encontró la receta')
    }
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await client.close()
  }
}

// Mostrar imagen actual
showCurrentImage().then(() => {
  console.log('💡 Para cambiar la imagen, ejecuta:')
  console.log('node update_nuggets_image_manual.js [URL_DE_IMAGEN]')
  console.log('')
  console.log('Ejemplo:')
  console.log('node update_nuggets_image_manual.js "https://customer-assets.emergentagent.com/job_motherhood-cms/artifacts/wbb8dx7x_image-17.png"')
})

// Si se proporciona un argumento, actualizar la imagen
const newImageUrl = process.argv[2]
if (newImageUrl) {
  updateImage(newImageUrl)
}
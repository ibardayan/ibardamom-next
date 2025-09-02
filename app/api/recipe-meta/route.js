import { NextResponse } from 'next/server'
import { connectToDatabase } from '../../../lib/db.js'

export const dynamic = 'force-dynamic' // Add this to make it dynamic

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const recipeId = searchParams.get('id')
    
    if (!recipeId) {
      return NextResponse.json({ error: 'Recipe ID is required' }, { status: 400 })
    }

    // Connect to database and fetch recipe data
    const db = await connectToDatabase()
    const collection = db.collection('recipes')
    
    // Try to find recipe by title (since we're passing title as id)
    let recipe = await collection.findOne({ 
      title: { $regex: new RegExp(recipeId, 'i') } 
    })
    
    // If not found, try by id or slug
    if (!recipe) {
      recipe = await collection.findOne({
        $or: [
          { id: recipeId },
          { slug: recipeId }
        ]
      })
    }
    
    // Default values if recipe not found
    const title = recipe ? `${recipe.title} - @ibardamom` : 'Receta Deliciosa - @ibardamom'
    const description = recipe ? recipe.description : 'Descubre esta deliciosa receta de alimentación complementaria y BLW para tu bebé.'
    const image = recipe?.featuredImage || recipe?.image || 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=600&fit=crop'
    const recipeUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://localhost:3000'}/?recipe=${encodeURIComponent(recipeId)}`

    const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  
  <!-- Open Graph Meta Tags for WhatsApp/Social Media -->
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:url" content="${recipeUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="@ibardamom" />
  <meta property="og:locale" content="es_ES" />
  
  <!-- Twitter Card Meta Tags -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />
  
  <!-- WhatsApp specific meta tags -->
  <meta property="whatsapp:title" content="${title}" />
  <meta property="whatsapp:description" content="${description}" />
  <meta property="whatsapp:image" content="${image}" />
  
  <!-- Auto redirect to main app -->
  <script>
    setTimeout(function() {
      window.location.href = "${recipeUrl}";
    }, 1000);
  </script>
</head>
<body>
  <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
    <h1>🍽️ ${recipe?.title || 'Receta Deliciosa'}</h1>
    <p>${description}</p>
    <p>Redirigiendo a la receta...</p>
    <a href="${recipeUrl}" style="color: #647863; text-decoration: none;">
      Haz clic aquí si no eres redirigido automáticamente
    </a>
  </div>
</body>
</html>
    `

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      },
    })
    
  } catch (error) {
    console.error('Error generating recipe meta:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
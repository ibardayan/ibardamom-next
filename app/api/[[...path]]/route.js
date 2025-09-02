import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { connectToDatabase } from '../../../lib/db.js'

// Helper function to handle CORS
function cors(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

// Handle OPTIONS request for CORS
export async function OPTIONS() {
  return cors(new Response(null, { status: 200 }));
}

// GET handler
export async function GET(request) {
  try {
    const db = await connectToDatabase();
    const url = new URL(request.url);
    const path = url.pathname.replace('/api', '');
    
    // Root API endpoint
    if (path === '/' || path === '') {
      return cors(NextResponse.json({ 
        message: 'Bienvenida a @ibardamom API - Sistema de recetas y alimentación complementaria',
        endpoints: {
          recipes: '/api/recipes',
          categories: '/api/categories',
          users: '/api/users',
          blog: '/api/blog',
          products: '/api/products'
        }
      }));
    }

    // Get all recipes
    if (path === '/recipes') {
      const searchParams = url.searchParams;
      const category = searchParams.get('category');
      const ageGroup = searchParams.get('ageGroup');
      const search = searchParams.get('search');
      
      let query = {};
      
      if (category && category !== 'all') {
        query.category = category;
      }
      
      if (ageGroup && ageGroup !== 'all') {
        query.ageGroup = ageGroup;
      }
      
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { ingredients: { $regex: search, $options: 'i' } }
        ];
      }

      const recipes = await db.collection('recipes').find(query).sort({ createdAt: -1 }).toArray();
      return cors(NextResponse.json(recipes));
    }

    // Get single recipe
    if (path.startsWith('/recipes/')) {
      const recipeId = path.split('/')[2];
      const recipe = await db.collection('recipes').findOne({ id: recipeId });
      
      if (!recipe) {
        return cors(NextResponse.json({ error: 'Receta no encontrada' }, { status: 404 }));
      }
      
      return cors(NextResponse.json(recipe));
    }

    // Get categories
    if (path === '/categories') {
      const categories = await db.collection('recipes').distinct('category');
      return cors(NextResponse.json(categories));
    }

    // Get age groups
    if (path === '/age-groups') {
      const ageGroups = await db.collection('recipes').distinct('ageGroup');
      return cors(NextResponse.json(ageGroups));
    }

    // Get blog posts
    if (path === '/blog') {
      const posts = await db.collection('blog_posts').find({}).sort({ createdAt: -1 }).toArray();
      return cors(NextResponse.json(posts));
    }

    // Get products
    if (path === '/products') {
      const products = await db.collection('products').find({}).sort({ createdAt: -1 }).toArray();
      return cors(NextResponse.json(products));
    }

    return cors(NextResponse.json({ error: 'Endpoint no encontrado' }, { status: 404 }));

  } catch (error) {
    console.error('API Error:', error);
    return cors(NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 }));
  }
}

// POST handler
export async function POST(request) {
  try {
    const db = await connectToDatabase();
    const url = new URL(request.url);
    const path = url.pathname.replace('/api', '');

    // Toggle recipe favorite (no body needed)
    if (path.startsWith('/recipes/') && path.includes('/favorite')) {
      const recipeId = path.split('/')[2];
      const recipe = await db.collection('recipes').findOne({ id: recipeId });
      
      if (!recipe) {
        return cors(NextResponse.json({ error: 'Receta no encontrada' }, { status: 404 }));
      }

      // Ensure isFavorite is a boolean, default to false if undefined
      const currentFavorite = recipe.isFavorite === true;
      
      // Use updateOne instead of findOneAndUpdate to avoid the null return issue
      await db.collection('recipes').updateOne(
        { id: recipeId },
        { 
          $set: { 
            isFavorite: !currentFavorite,
            updatedAt: new Date()
          }
        }
      );

      // Get the updated recipe
      const updatedRecipe = await db.collection('recipes').findOne({ id: recipeId });

      return cors(NextResponse.json(updatedRecipe));
    }

    // For other POST requests, parse the body
    const body = await request.json();

    // Create new recipe
    if (path === '/recipes') {
      const newRecipe = {
        id: uuidv4(),
        ...body,
        createdAt: new Date(),
        updatedAt: new Date(),
        isFavorite: false,
        rating: 0,
        ratingCount: 0
      };

      const result = await db.collection('recipes').insertOne(newRecipe);
      return cors(NextResponse.json(newRecipe, { status: 201 }));
    }

    // Create blog post
    if (path === '/blog') {
      const newPost = {
        id: uuidv4(),
        ...body,
        createdAt: new Date(),
        updatedAt: new Date(),
        published: body.published || false
      };

      const result = await db.collection('blog_posts').insertOne(newPost);
      return cors(NextResponse.json(newPost, { status: 201 }));
    }

    // Create product
    if (path === '/products') {
      const newProduct = {
        id: uuidv4(),
        ...body,
        createdAt: new Date(),
        updatedAt: new Date(),
        active: body.active || true
      };

      const result = await db.collection('products').insertOne(newProduct);
      return cors(NextResponse.json(newProduct, { status: 201 }));
    }

    return cors(NextResponse.json({ error: 'Endpoint no encontrado' }, { status: 404 }));

  } catch (error) {
    console.error('API Error:', error);
    return cors(NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 }));
  }
}

// PUT handler
export async function PUT(request) {
  try {
    const db = await connectToDatabase();
    const url = new URL(request.url);
    const path = url.pathname.replace('/api', '');
    const body = await request.json();

    // Update recipe
    if (path.startsWith('/recipes/')) {
      const recipeId = path.split('/')[2];
      
      // First check if recipe exists
      const existingRecipe = await db.collection('recipes').findOne({ id: recipeId });
      if (!existingRecipe) {
        return cors(NextResponse.json({ error: 'Receta no encontrada' }, { status: 404 }));
      }
      
      // Use updateOne instead of findOneAndUpdate to avoid the null return issue
      await db.collection('recipes').updateOne(
        { id: recipeId },
        { 
          $set: { 
            ...body,
            updatedAt: new Date()
          }
        }
      );

      // Get the updated recipe
      const updatedRecipe = await db.collection('recipes').findOne({ id: recipeId });

      return cors(NextResponse.json(updatedRecipe));
    }

    // Update blog post
    if (path.startsWith('/blog/')) {
      const postId = path.split('/')[2];
      
      const updatedPost = await db.collection('blog_posts').findOneAndUpdate(
        { id: postId },
        { 
          $set: { 
            ...body,
            updatedAt: new Date()
          }
        },
        { returnDocument: 'after' }
      );

      if (!updatedPost.value) {
        return cors(NextResponse.json({ error: 'Post no encontrado' }, { status: 404 }));
      }

      return cors(NextResponse.json(updatedPost.value));
    }

    return cors(NextResponse.json({ error: 'Endpoint no encontrado' }, { status: 404 }));

  } catch (error) {
    console.error('API Error:', error);
    return cors(NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 }));
  }
}

// DELETE handler
export async function DELETE(request) {
  try {
    const db = await connectToDatabase();
    const url = new URL(request.url);
    const path = url.pathname.replace('/api', '');

    // Delete recipe
    if (path.startsWith('/recipes/')) {
      const recipeId = path.split('/')[2];
      
      const result = await db.collection('recipes').deleteOne({ id: recipeId });

      if (result.deletedCount === 0) {
        return cors(NextResponse.json({ error: 'Receta no encontrada' }, { status: 404 }));
      }

      return cors(NextResponse.json({ message: 'Receta eliminada exitosamente' }));
    }

    // Delete blog post
    if (path.startsWith('/blog/')) {
      const postId = path.split('/')[2];
      
      const result = await db.collection('blog_posts').deleteOne({ id: postId });

      if (result.deletedCount === 0) {
        return cors(NextResponse.json({ error: 'Post no encontrado' }, { status: 404 }));
      }

      return cors(NextResponse.json({ message: 'Post eliminado exitosamente' }));
    }

    return cors(NextResponse.json({ error: 'Endpoint no encontrado' }, { status: 404 }));

  } catch (error) {
    console.error('API Error:', error);
    return cors(NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 }));
  }
}
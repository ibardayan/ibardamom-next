import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { connectToDatabase } from '../../../lib/db.js'

// Helper function to handle CORS
function cors(response) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

// Handle OPTIONS request for CORS
export async function OPTIONS() {
  return cors(new Response(null, { status: 200 }));
}

export async function GET(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const ageGroup = searchParams.get('ageGroup');
    const showAll = searchParams.get('showAll') === 'true';
    
    let query = {};
    
    // If not showing all (admin mode), only show visible recipes
    if (!showAll) {
      query.visible = { $ne: false };
    }
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (ageGroup && ageGroup !== 'all') {
      query.ageGroup = ageGroup;
    }
    
    const recipes = await db.collection('recipes').find(query).toArray();
    
    return cors(NextResponse.json(recipes));
  } catch (error) {
    console.error('Recipes GET error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to fetch recipes'
    }, { status: 500 }));
  }
}

export async function POST(request) {
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    // Validate required fields
    if (!body.title) {
      return cors(NextResponse.json({
        success: false,
        error: 'Title is required'
      }, { status: 400 }));
    }
    
    const recipeData = {
      id: uuidv4(),
      title: body.title,
      description: body.description || '',
      ingredients: body.ingredients || [],
      instructions: body.instructions || [],
      preparationTime: body.preparationTime || '',
      difficulty: body.difficulty || 'fácil',
      category: body.category || '',
      ageGroup: body.ageGroup || '',
      image: body.image || '',
      tags: body.tags || [],
      servings: body.servings || 1,
      visible: body.visible !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('recipes').insertOne(recipeData);
    
    if (result.insertedId) {
      return cors(NextResponse.json({
        success: true,
        recipe: recipeData,
        message: 'Recipe created successfully'
      }));
    } else {
      throw new Error('Failed to create recipe');
    }
  } catch (error) {
    console.error('Recipes POST error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to create recipe'
    }, { status: 500 }));
  }
}

export async function PUT(request) {
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    if (!body.id) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe ID is required'
      }, { status: 400 }));
    }
    
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    // Remove id from update data to avoid conflicts
    delete updateData.id;
    
    const result = await db.collection('recipes').updateOne(
      { id: body.id },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Recipe updated successfully'
    }));
  } catch (error) {
    console.error('Recipes PUT error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update recipe'
    }, { status: 500 }));
  }
}

export async function DELETE(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const recipeId = searchParams.get('id');
    
    if (!recipeId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe ID is required'
      }, { status: 400 }));
    }
    
    const result = await db.collection('recipes').deleteOne({ id: recipeId });
    
    if (result.deletedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Recipe deleted successfully'
    }));
  } catch (error) {
    console.error('Recipes DELETE error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to delete recipe'
    }, { status: 500 }));
  }
}
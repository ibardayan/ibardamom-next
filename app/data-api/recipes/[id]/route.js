import { NextResponse } from 'next/server'
import { connectToDatabase } from '../../../../lib/db.js'

// Helper function to handle CORS
function cors(response) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

// Handle OPTIONS request for CORS
export async function OPTIONS() {
  return cors(new Response(null, { status: 200 }));
}

export async function GET(request, { params }) {
  try {
    const db = await connectToDatabase();
    const recipeId = params.id;
    
    if (!recipeId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe ID is required'
      }, { status: 400 }));
    }
    
    const recipe = await db.collection('recipes').findOne({ id: recipeId });
    
    if (!recipe) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      recipe: recipe
    }));
  } catch (error) {
    console.error('Recipe GET error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to fetch recipe'
    }, { status: 500 }));
  }
}

export async function PUT(request, { params }) {
  try {
    const db = await connectToDatabase();
    const recipeId = params.id;
    const body = await request.json();
    
    if (!recipeId) {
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
      { id: recipeId },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe not found'
      }, { status: 404 }));
    }
    
    // Fetch updated recipe
    const updatedRecipe = await db.collection('recipes').findOne({ id: recipeId });
    
    return cors(NextResponse.json({
      success: true,
      message: 'Recipe updated successfully',
      recipe: updatedRecipe
    }));
  } catch (error) {
    console.error('Recipe PUT error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update recipe'
    }, { status: 500 }));
  }
}

export async function PATCH(request, { params }) {
  try {
    const db = await connectToDatabase();
    const recipeId = params.id;
    const body = await request.json();
    
    console.log('🔄 PATCH Recipe', recipeId, 'with:', body);
    
    if (!recipeId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe ID is required'
      }, { status: 400 }));
    }
    
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('recipes').updateOne(
      { id: recipeId },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Recipe not found'
      }, { status: 404 }));
    }
    
    console.log('✅ Recipe field updated:', recipeId);
    
    return cors(NextResponse.json({
      success: true,
      message: 'Recipe updated successfully'
    }));
  } catch (error) {
    console.error('Recipe PATCH error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update recipe'
    }, { status: 500 }));
  }
}

export async function DELETE(request, { params }) {
  try {
    const db = await connectToDatabase();
    const recipeId = params.id;
    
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
    console.error('Recipe DELETE error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to delete recipe'
    }, { status: 500 }));
  }
}
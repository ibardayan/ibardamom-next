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
    
    let query = {};
    if (category && category !== 'all') {
      query.category = category;
    }
    
    const products = await db.collection('products').find(query).toArray();
    
    return cors(NextResponse.json({
      success: true,
      products: products
    }));
  } catch (error) {
    console.error('Products GET error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to fetch products'
    }, { status: 500 }));
  }
}

export async function POST(request) {
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.price) {
      return cors(NextResponse.json({
        success: false,
        error: 'Name and price are required fields'
      }, { status: 400 }));
    }
    
    const productData = {
      id: uuidv4(),
      name: body.name,
      price: parseFloat(body.price),
      cost: body.cost ? parseFloat(body.cost) : 0,
      description: body.description || '',
      category: body.category || 'general',
      images: body.images || [],
      featuredImage: body.featuredImage || '',
      variants: body.variants || [],
      features: body.features || [],
      tags: body.tags || [],
      stock: body.stock || 0,
      stockManagement: body.stockManagement || false,
      isDigital: body.isDigital || false,
      visible: body.visible !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('products').insertOne(productData);
    
    if (result.insertedId) {
      return cors(NextResponse.json({
        success: true,
        product: productData,
        message: 'Product created successfully'
      }));
    } else {
      throw new Error('Failed to create product');
    }
  } catch (error) {
    console.error('Products POST error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to create product'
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
        error: 'Product ID is required'
      }, { status: 400 }));
    }
    
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    // Remove id from update data to avoid conflicts
    delete updateData.id;
    
    const result = await db.collection('products').updateOne(
      { id: body.id },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Product not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Product updated successfully'
    }));
  } catch (error) {
    console.error('Products PUT error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update product'
    }, { status: 500 }));
  }
}

export async function DELETE(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('id');
    
    if (!productId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Product ID is required'
      }, { status: 400 }));
    }
    
    const result = await db.collection('products').deleteOne({ id: productId });
    
    if (result.deletedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Product not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    }));
  } catch (error) {
    console.error('Products DELETE error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to delete product'
    }, { status: 500 }));
  }
}
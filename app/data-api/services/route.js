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
    
    const services = await db.collection('services').find(query).toArray();
    
    return cors(NextResponse.json({
      success: true,
      services: services
    }));
  } catch (error) {
    console.error('Services GET error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to fetch services'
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
    
    const serviceData = {
      id: uuidv4(),
      name: body.name,
      price: parseFloat(body.price),
      description: body.description || '',
      category: body.category || 'general',
      duration: body.duration || '',
      includes: body.includes || [],
      features: body.features || [],
      image: body.image || '',
      visible: body.visible !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('services').insertOne(serviceData);
    
    if (result.insertedId) {
      return cors(NextResponse.json({
        success: true,
        service: serviceData,
        message: 'Service created successfully'
      }));
    } else {
      throw new Error('Failed to create service');
    }
  } catch (error) {
    console.error('Services POST error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to create service'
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
        error: 'Service ID is required'
      }, { status: 400 }));
    }
    
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    // Remove id from update data to avoid conflicts
    delete updateData.id;
    
    const result = await db.collection('services').updateOne(
      { id: body.id },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Service not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Service updated successfully'
    }));
  } catch (error) {
    console.error('Services PUT error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update service'
    }, { status: 500 }));
  }
}

export async function DELETE(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const serviceId = searchParams.get('id');
    
    if (!serviceId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Service ID is required'
      }, { status: 400 }));
    }
    
    const result = await db.collection('services').deleteOne({ id: serviceId });
    
    if (result.deletedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Service not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Service deleted successfully'
    }));
  } catch (error) {
    console.error('Services DELETE error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to delete service'
    }, { status: 500 }));
  }
}
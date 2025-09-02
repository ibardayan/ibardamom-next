import { MongoClient } from 'mongodb'
import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'

// MongoDB connection
let client;
let db;

async function connectToDatabase() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL);
    await client.connect();
    db = client.db(process.env.DB_NAME || 'ibardamom_db');
  }
  return db;
}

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

// GET - Get all services
export async function GET(request) {
  try {
    const db = await connectToDatabase()
    
    // Get URL params
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const status = searchParams.get('status')
    
    // If requesting specific service by ID
    if (id) {
      const service = await db.collection('services').findOne({ id })
      
      if (!service) {
        return cors(NextResponse.json({ 
          success: false, 
          error: 'Servicio no encontrado' 
        }, { status: 404 }))
      }
      
      return cors(NextResponse.json(service))
    }
    
    // Build filter query
    let filter = {}
    if (status) {
      filter.status = status
    }
    
    // Get all services with optional filtering
    const services = await db.collection('services')
      .find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .toArray()
    
    console.log(`✅ Services API: Found ${services.length} services`);
    
    return cors(NextResponse.json(services))
    
  } catch (error) {
    console.error('Error fetching services:', error)
    return cors(NextResponse.json({ 
      success: false, 
      error: 'Error interno del servidor' 
    }, { status: 500 }))
  }
}

// POST - Create new service
export async function POST(request) {
  try {
    const db = await connectToDatabase()
    
    const serviceData = await request.json()
    
    // Validate required fields
    if (!serviceData.name?.trim()) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'El nombre del servicio es obligatorio' 
      }, { status: 400 }))
    }
    
    if (!serviceData.price || serviceData.price <= 0) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'El precio debe ser mayor a 0' 
      }, { status: 400 }))
    }
    
    // Create service object
    const newService = {
      id: uuidv4(),
      name: serviceData.name.trim(),
      price: parseFloat(serviceData.price),
      shortDescription: serviceData.shortDescription?.trim() || '',
      description: serviceData.description?.trim() || '',
      images: Array.isArray(serviceData.images) ? serviceData.images : [],
      duration: serviceData.duration?.trim() || '',
      idealFor: serviceData.idealFor?.trim() || '',
      delivery: serviceData.delivery?.trim() || '',
      features: Array.isArray(serviceData.features) ? serviceData.features.filter(f => f.trim()) : [],
      status: serviceData.status || 'draft',
      featured: Boolean(serviceData.featured),
      popular: Boolean(serviceData.popular),
      rating: parseFloat(serviceData.rating) || 5.0,
      reviewCount: parseInt(serviceData.reviewCount) || 0,
      sortOrder: parseInt(serviceData.sortOrder) || 0,
      productType: 'service',
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    // Insert into database
    const result = await db.collection('services').insertOne(newService)
    
    if (result.acknowledged) {
      return cors(NextResponse.json({ 
        success: true, 
        id: newService.id, 
        message: 'Servicio creado correctamente' 
      }, { status: 201 }))
    } else {
      throw new Error('No se pudo insertar el servicio')
    }
    
  } catch (error) {
    console.error('Error creating service:', error)
    return cors(NextResponse.json({ 
      success: false, 
      error: error.message || 'Error interno del servidor' 
    }, { status: 500 }))
  }
}

// PUT - Update existing service
export async function PUT(request) {
  try {
    const db = await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'ID del servicio es requerido' 
      }, { status: 400 }))
    }
    
    const serviceData = await request.json()
    
    // Validate required fields
    if (!serviceData.name?.trim()) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'El nombre del servicio es obligatorio' 
      }, { status: 400 }))
    }
    
    if (!serviceData.price || serviceData.price <= 0) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'El precio debe ser mayor a 0' 
      }, { status: 400 }))
    }
    
    // Prepare update data
    const updateData = {
      name: serviceData.name.trim(),
      price: parseFloat(serviceData.price),
      shortDescription: serviceData.shortDescription?.trim() || '',
      description: serviceData.description?.trim() || '',
      images: Array.isArray(serviceData.images) ? serviceData.images : [],
      duration: serviceData.duration?.trim() || '',
      idealFor: serviceData.idealFor?.trim() || '',
      delivery: serviceData.delivery?.trim() || '',
      features: Array.isArray(serviceData.features) ? serviceData.features.filter(f => f.trim()) : [],
      status: serviceData.status || 'draft',
      featured: Boolean(serviceData.featured),
      popular: Boolean(serviceData.popular),
      rating: parseFloat(serviceData.rating) || 5.0,
      reviewCount: parseInt(serviceData.reviewCount) || 0,
      sortOrder: parseInt(serviceData.sortOrder) || 0,
      productType: 'service',
      updatedAt: new Date()
    }
    
    // Update in database
    const result = await db.collection('services').updateOne(
      { id },
      { $set: updateData }
    )
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'Servicio no encontrado' 
      }, { status: 404 }))
    }
    
    return cors(NextResponse.json({ 
      success: true, 
      message: 'Servicio actualizado correctamente' 
    }))
    
  } catch (error) {
    console.error('Error updating service:', error)
    return cors(NextResponse.json({ 
      success: false, 
      error: error.message || 'Error interno del servidor' 
    }, { status: 500 }))
  }
}

// DELETE - Delete service
export async function DELETE(request) {
  try {
    const db = await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'ID del servicio es requerido' 
      }, { status: 400 }))
    }
    
    // Delete from database
    const result = await db.collection('services').deleteOne({ id })
    
    if (result.deletedCount === 0) {
      return cors(NextResponse.json({ 
        success: false, 
        error: 'Servicio no encontrado' 
      }, { status: 404 }))
    }
    
    return cors(NextResponse.json({ 
      success: true, 
      message: 'Servicio eliminado correctamente' 
    }))
    
  } catch (error) {
    console.error('Error deleting service:', error)
    return cors(NextResponse.json({ 
      success: false, 
      error: error.message || 'Error interno del servidor' 
    }, { status: 500 }))
  }
}
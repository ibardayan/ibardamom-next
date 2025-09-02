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
    const limit = parseInt(searchParams.get('limit')) || 50;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;
    
    const [messages, totalCount] = await Promise.all([
      db.collection('contacts').find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('contacts').countDocuments({})
    ]);
    
    return cors(NextResponse.json({
      success: true,
      messages: messages,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    }));
  } catch (error) {
    console.error('Contacts GET error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to fetch contact messages'
    }, { status: 500 }));
  }
}

export async function POST(request) {
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.email || !body.message) {
      return cors(NextResponse.json({
        success: false,
        error: 'Name, email, and message are required fields'
      }, { status: 400 }));
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return cors(NextResponse.json({
        success: false,
        error: 'Invalid email format'
      }, { status: 400 }));
    }
    
    const contactData = {
      id: uuidv4(),
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone ? body.phone.trim() : '',
      subject: body.subject ? body.subject.trim() : '',
      message: body.message.trim(),
      status: 'unread',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('contacts').insertOne(contactData);
    
    if (result.insertedId) {
      return cors(NextResponse.json({
        success: true,
        message: 'Mensaje enviado exitosamente. Te responderemos pronto.',
        contact: contactData
      }));
    } else {
      throw new Error('Failed to create contact message');
    }
  } catch (error) {
    console.error('Contacts POST error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Error al enviar el mensaje. Por favor intenta de nuevo.'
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
        error: 'Contact ID is required'
      }, { status: 400 }));
    }
    
    const updateData = {
      status: body.status || 'read',
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('contacts').updateOne(
      { id: body.id },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Contact message not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Contact message updated successfully'
    }));
  } catch (error) {
    console.error('Contacts PUT error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update contact message'
    }, { status: 500 }));
  }
}

export async function DELETE(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const contactId = searchParams.get('id');
    
    if (!contactId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Contact ID is required'
      }, { status: 400 }));
    }
    
    const result = await db.collection('contacts').deleteOne({ id: contactId });
    
    if (result.deletedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Contact message not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Contact message deleted successfully'
    }));
  } catch (error) {
    console.error('Contacts DELETE error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to delete contact message'
    }, { status: 500 }));
  }
}
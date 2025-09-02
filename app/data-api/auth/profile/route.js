import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import jwt from 'jsonwebtoken'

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

function verifyToken(request) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  
  try {
    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET || 'fallback_secret_key_change_in_production'
    );
    return decoded;
  } catch (error) {
    return null;
  }
}

// Get user profile
export async function GET(request) {
  try {
    await connectToDatabase();
    
    const tokenData = verifyToken(request);
    if (!tokenData) {
      return NextResponse.json({ 
        success: false, 
        message: 'Token inválido o expirado' 
      }, { status: 401 });
    }
    
    const user = await db.collection('users').findOne({ id: tokenData.userId });
    
    if (!user) {
      return NextResponse.json({ 
        success: false, 
        message: 'Usuario no encontrado' 
      }, { status: 404 });
    }
    
    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user;
    
    return NextResponse.json({
      success: true,
      user: userWithoutPassword
    });
    
  } catch (error) {
    console.error('Error getting profile:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 });
  }
}

// Update user profile
export async function PUT(request) {
  try {
    await connectToDatabase();
    
    const tokenData = verifyToken(request);
    if (!tokenData) {
      return NextResponse.json({ 
        success: false, 
        message: 'Token inválido o expirado' 
      }, { status: 401 });
    }
    
    const { name, phone, address, preferences } = await request.json();
    
    // Validation
    if (!name || name.trim().length < 2) {
      return NextResponse.json({ 
        success: false, 
        message: 'El nombre debe tener al menos 2 caracteres' 
      }, { status: 400 });
    }
    
    // Update user data
    const updateData = {
      name: name.trim(),
      updatedAt: new Date()
    };
    
    if (phone !== undefined) {
      updateData.phone = phone;
    }
    
    if (address !== undefined) {
      updateData.address = address;
    }
    
    if (preferences !== undefined) {
      updateData.preferences = { ...preferences };
    }
    
    await db.collection('users').updateOne(
      { id: tokenData.userId },
      { $set: updateData }
    );
    
    // Get updated user
    const updatedUser = await db.collection('users').findOne({ id: tokenData.userId });
    const { password: _, ...userWithoutPassword } = updatedUser;
    
    return NextResponse.json({
      success: true,
      message: 'Perfil actualizado exitosamente',
      user: userWithoutPassword
    });
    
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new Response(null, { 
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
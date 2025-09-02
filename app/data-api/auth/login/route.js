import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { connectToDatabase } from '../../../../lib/db.js'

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

export async function POST(request) {
  try {
    const db = await connectToDatabase();
    const { email, password } = await request.json();
    
    // Validate input
    if (!email || !password) {
      return cors(NextResponse.json({
        success: false,
        error: 'Email y contraseña son requeridos'
      }, { status: 400 }));
    }
    
    // Find user by email
    const user = await db.collection('users').findOne({ 
      email: email.toLowerCase().trim() 
    });
    
    if (!user) {
      return cors(NextResponse.json({
        success: false,
        error: 'Credenciales inválidas'
      }, { status: 401 }));
    }
    
    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return cors(NextResponse.json({
        success: false,
        error: 'Credenciales inválidas'
      }, { status: 401 }));
    }
    
    // Check if user is active
    if (user.status !== 'active') {
      return cors(NextResponse.json({
        success: false,
        error: 'Tu cuenta está inactiva. Contacta al administrador.'
      }, { status: 403 }));
    }
    
    // Generate JWT token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured');
    }
    
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        role: user.role || 'user'
      },
      jwtSecret,
      { expiresIn: '7d' }
    );
    
    // Update last login
    await db.collection('users').updateOne(
      { id: user.id },
      { 
        $set: { 
          lastLogin: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      }
    );
    
    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;
    
    return cors(NextResponse.json({
      success: true,
      message: 'Login exitoso',
      user: userWithoutPassword,
      token: token
    }));
    
  } catch (error) {
    console.error('Login error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Error interno del servidor'
    }, { status: 500 }));
  }
}
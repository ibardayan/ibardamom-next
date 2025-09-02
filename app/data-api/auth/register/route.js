import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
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

export async function POST(request) {
  try {
    await connectToDatabase();
    
    const { name, email, password, confirmPassword } = await request.json();
    
    // Validation
    if (!name || !email || !password) {
      return NextResponse.json({ 
        success: false, 
        message: 'Todos los campos son obligatorios' 
      }, { status: 400 });
    }
    
    if (password !== confirmPassword) {
      return NextResponse.json({ 
        success: false, 
        message: 'Las contraseñas no coinciden' 
      }, { status: 400 });
    }
    
    if (password.length < 6) {
      return NextResponse.json({ 
        success: false, 
        message: 'La contraseña debe tener al menos 6 caracteres' 
      }, { status: 400 });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ 
        success: false, 
        message: 'Email inválido' 
      }, { status: 400 });
    }
    
    // Check if user already exists
    const existingUser = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ 
        success: false, 
        message: 'Este email ya está registrado' 
      }, { status: 400 });
    }
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Create user
    const user = {
      id: uuidv4(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: 'user', // Default role: user, admin, editor
      profilePicture: null,
      phone: null,
      address: {
        street: null,
        city: null,
        state: null,
        zipCode: null,
        country: null
      },
      preferences: {
        newsletter: true,
        emailNotifications: true
      },
      favoriteRecipes: [],
      weeklyPlans: [],
      orderHistory: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLoginAt: null,
      isActive: true
    };
    
    await db.collection('users').insertOne(user);
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET || 'fallback_secret_key_change_in_production',
      { expiresIn: '7d' }
    );
    
    // Return user data (without password)
    const { password: _, ...userWithoutPassword } = user;
    
    return NextResponse.json({
      success: true,
      message: '¡Cuenta creada exitosamente!',
      user: userWithoutPassword,
      token: token
    });
    
  } catch (error) {
    console.error('Error registering user:', error);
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
import { MongoClient } from 'mongodb'
import { NextResponse } from 'next/server'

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
    
    // Get distinct categories from recipes collection
    const categories = await db.collection('recipes').distinct('category');
    
    console.log(`✅ Categories API: Found ${categories.length} categories`);
    
    return cors(NextResponse.json(categories));

  } catch (error) {
    console.error('Categories API Error:', error);
    return cors(NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 }));
  }
}
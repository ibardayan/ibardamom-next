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

// GET handler - Get all services
export async function GET(request) {
  try {
    const db = await connectToDatabase();
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const active = searchParams.get('active');
    
    let query = {};
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (featured === 'true') {
      query.featured = true;
    }
    
    if (active !== 'false') {
      query.active = { $ne: false };
    }

    const services = await db.collection('services')
      .find(query)
      .sort({ popular: -1, featured: -1, price: 1 })
      .toArray();
    
    return cors(NextResponse.json(services));

  } catch (error) {
    console.error('API Error:', error);
    return cors(NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 }));
  }
}
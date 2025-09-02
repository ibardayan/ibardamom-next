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
    
    // Get distinct age groups from recipes collection
    const ageGroups = await db.collection('recipes').distinct('ageGroup');
    
    console.log(`✅ Age Groups API: Found ${ageGroups.length} age groups`);
    
    return cors(NextResponse.json(ageGroups));

  } catch (error) {
    console.error('Age Groups API Error:', error);
    return cors(NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 }));
  }
}
import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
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
    
    const { email } = await request.json();
    
    // Validation
    if (!email) {
      return NextResponse.json({ 
        success: false, 
        message: 'Email es obligatorio' 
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
    
    const cleanEmail = email.toLowerCase().trim();
    
    // Check if email already exists
    const existingSubscriber = await db.collection('newsletter_subscribers').findOne({ 
      email: cleanEmail 
    });
    
    if (existingSubscriber) {
      if (existingSubscriber.status === 'active') {
        return NextResponse.json({ 
          success: false, 
          message: 'Este email ya está suscrito al newsletter' 
        }, { status: 400 });
      } else {
        // Reactivate if was unsubscribed
        await db.collection('newsletter_subscribers').updateOne(
          { email: cleanEmail },
          { 
            $set: { 
              status: 'active',
              resubscribedAt: new Date(),
              updatedAt: new Date()
            }
          }
        );
        
        return NextResponse.json({
          success: true,
          message: '¡Bienvenida de vuelta! Tu suscripción ha sido reactivada. 💛'
        });
      }
    }
    
    // Create new subscriber
    const subscriber = {
      id: uuidv4(),
      email: cleanEmail,
      status: 'active', // active, unsubscribed
      source: 'website_contact', // website_contact, checkout, manual
      preferences: {
        recipeUpdates: true,
        weeklyTips: true,
        productUpdates: true,
        specialOffers: true
      },
      metadata: {
        ipAddress: request.headers.get('x-forwarded-for') || 
                   request.headers.get('x-real-ip') || 
                   'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        referrer: request.headers.get('referer') || 'direct'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.collection('newsletter_subscribers').insertOne(subscriber);
    
    return NextResponse.json({
      success: true,
      message: '¡Suscripción exitosa! Te enviaré contenido valioso sobre BLW y alimentación complementaria. 💛',
      subscriberId: subscriber.id
    });
    
  } catch (error) {
    console.error('Error subscribing to newsletter:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor. Inténtalo de nuevo.' 
    }, { status: 500 });
  }
}

// Get all newsletter subscribers (for admin)
export async function GET(request) {
  try {
    await connectToDatabase();
    
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // active, unsubscribed
    const source = searchParams.get('source'); // website_contact, checkout, manual
    const limit = parseInt(searchParams.get('limit')) || 50;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;
    
    // Build query
    const query = {};
    if (status) {
      query.status = status;
    }
    if (source) {
      query.source = source;
    }
    
    // Get subscribers
    const subscribers = await db.collection('newsletter_subscribers')
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();
    
    // Get total count and stats
    const total = await db.collection('newsletter_subscribers').countDocuments(query);
    const activeCount = await db.collection('newsletter_subscribers').countDocuments({ status: 'active' });
    const unsubscribedCount = await db.collection('newsletter_subscribers').countDocuments({ status: 'unsubscribed' });
    
    return NextResponse.json({
      success: true,
      subscribers: subscribers,
      stats: {
        total: total,
        active: activeCount,
        unsubscribed: unsubscribedCount
      },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
    
  } catch (error) {
    console.error('Error fetching newsletter subscribers:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 });
  }
}

// Update subscriber preferences or unsubscribe
export async function PUT(request) {
  try {
    await connectToDatabase();
    
    const { email, action, preferences } = await request.json();
    
    if (!email) {
      return NextResponse.json({ 
        success: false, 
        message: 'Email es obligatorio' 
      }, { status: 400 });
    }
    
    const cleanEmail = email.toLowerCase().trim();
    
    if (action === 'unsubscribe') {
      await db.collection('newsletter_subscribers').updateOne(
        { email: cleanEmail },
        { 
          $set: { 
            status: 'unsubscribed',
            unsubscribedAt: new Date(),
            updatedAt: new Date()
          }
        }
      );
      
      return NextResponse.json({
        success: true,
        message: 'Te has desuscrito exitosamente. ¡Te echaremos de menos!'
      });
    }
    
    if (preferences) {
      await db.collection('newsletter_subscribers').updateOne(
        { email: cleanEmail },
        { 
          $set: { 
            preferences: preferences,
            updatedAt: new Date()
          }
        }
      );
      
      return NextResponse.json({
        success: true,
        message: 'Preferencias actualizadas exitosamente'
      });
    }
    
    return NextResponse.json({ 
      success: false, 
      message: 'Acción no válida' 
    }, { status: 400 });
    
  } catch (error) {
    console.error('Error updating subscriber:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectToDatabase();
    
    const { searchParams } = new URL(request.url)
    const subscriberId = searchParams.get('id')
    
    if (!subscriberId) {
      return NextResponse.json({ 
        success: false, 
        message: 'ID del suscriptor es obligatorio' 
      }, { status: 400 });
    }

    // Try to delete by id first, then by email as fallback
    let deleteResult = await db.collection('newsletter_subscribers').deleteOne({ id: subscriberId });
    
    // If not found by id, try by email
    if (deleteResult.deletedCount === 0) {
      deleteResult = await db.collection('newsletter_subscribers').deleteOne({ email: subscriberId });
    }
    
    if (deleteResult.deletedCount === 0) {
      return NextResponse.json({ 
        success: false, 
        message: 'Suscriptor no encontrado' 
      }, { status: 404 });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Suscriptor eliminado exitosamente' 
    });
    
  } catch (error) {
    console.error('Error deleting newsletter subscriber:', error)
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 })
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
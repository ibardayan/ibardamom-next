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
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit')) || 50;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;
    
    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    
    const [orders, totalCount] = await Promise.all([
      db.collection('orders').find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('orders').countDocuments(query)
    ]);
    
    return cors(NextResponse.json({
      success: true,
      orders: orders,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    }));
  } catch (error) {
    console.error('Orders GET error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to fetch orders'
    }, { status: 500 }));
  }
}

export async function POST(request) {
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    // Validate required fields
    if (!body.customerInfo || !body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Customer info and items are required'
      }, { status: 400 }));
    }
    
    // Generate order ID
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    // Calculate totals
    const subtotal = body.items.reduce((sum, item) => {
      return sum + (parseFloat(item.price) * parseInt(item.quantity));
    }, 0);
    
    const shipping = body.shippingCost || 0;
    const tax = body.tax || 0;
    const total = subtotal + shipping + tax;
    
    const orderData = {
      id: uuidv4(),
      orderId: orderId,
      customerInfo: {
        name: body.customerInfo.name?.trim(),
        email: body.customerInfo.email?.trim().toLowerCase(),
        phone: body.customerInfo.phone?.trim(),
        address: body.customerInfo.address?.trim(),
        city: body.customerInfo.city?.trim(),
        province: body.customerInfo.province?.trim(),
        postalCode: body.customerInfo.postalCode?.trim(),
        country: body.customerInfo.country?.trim() || 'Panama'
      },
      items: body.items.map(item => ({
        id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        quantity: parseInt(item.quantity),
        variant: item.variant || null,
        image: item.image || '',
        isDigital: item.isDigital || false
      })),
      totals: {
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        total: total
      },
      paymentMethod: body.paymentMethod || 'pending',
      paymentStatus: body.paymentStatus || 'pending',
      orderStatus: body.orderStatus || 'pending',
      shippingMethod: body.shippingMethod || 'standard',
      notes: body.notes || '',
      paypalOrderId: body.paypalOrderId || null,
      transactionId: body.transactionId || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('orders').insertOne(orderData);
    
    if (result.insertedId) {
      return cors(NextResponse.json({
        success: true,
        order: orderData,
        message: 'Order created successfully'
      }));
    } else {
      throw new Error('Failed to create order');
    }
  } catch (error) {
    console.error('Orders POST error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to create order'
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
        error: 'Order ID is required'
      }, { status: 400 }));
    }
    
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    // Remove id from update data to avoid conflicts
    delete updateData.id;
    
    const result = await db.collection('orders').updateOne(
      { id: body.id },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Order not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Order updated successfully'
    }));
  } catch (error) {
    console.error('Orders PUT error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update order'
    }, { status: 500 }));
  }
}

export async function DELETE(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('id');
    
    if (!orderId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Order ID is required'
      }, { status: 400 }));
    }
    
    const result = await db.collection('orders').deleteOne({ id: orderId });
    
    if (result.deletedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Order not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Order deleted successfully'
    }));
  } catch (error) {
    console.error('Orders DELETE error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to delete order'
    }, { status: 500 }));
  }
}
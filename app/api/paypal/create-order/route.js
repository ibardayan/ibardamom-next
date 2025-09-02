import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'

// PayPal imports - using dynamic import to avoid CommonJS issues
let checkoutNodeJssdk;

async function initPayPal() {
  if (!checkoutNodeJssdk) {
    checkoutNodeJssdk = await import('@paypal/checkout-server-sdk');
  }
  return checkoutNodeJssdk;
}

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
    const { items, shipping = 0 } = await request.json();
    
    console.log('🔍 PayPal API called with items:', JSON.stringify(items, null, 2));
    
    if (!items || items.length === 0) {
      return NextResponse.json({ message: 'El carrito está vacío' }, { status: 400 });
    }

    await connectToDatabase();
    
    // Fetch products/services from database to ensure correct pricing
    const itemIds = items.map(item => item.id);
    console.log('🔍 Looking for product IDs:', itemIds);
    
    const products = await db.collection('products').find({ id: { $in: itemIds } }).toArray();
    const services = await db.collection('services').find({ id: { $in: itemIds } }).toArray();
    
    console.log('🔍 Found products:', products.map(p => `${p.id} - ${p.name}`));
    console.log('🔍 Found services:', services.map(s => `${s.id} - ${s.name}`));
    
    const allItems = [...products, ...services];

    // Calculate total and build PayPal order
    let total = 0;
    const paypalItems = [];

    for (const cartItem of items) {
      const item = allItems.find(p => p.id === cartItem.id);
      
      if (!item) {
        return NextResponse.json(
          { message: `Producto no encontrado: ${cartItem.id}` }, 
          { status: 400 }
        );
      }

      const quantity = cartItem.quantity || 1;
      const unitAmount = item.price;
      const lineItemTotal = unitAmount * quantity;
      total += lineItemTotal;

      paypalItems.push({
        name: item.name,
        description: item.description.substring(0, 127),
        unit_amount: {
          currency_code: 'USD',
          value: unitAmount.toFixed(2)
        },
        quantity: quantity.toString(),
        category: item.productType === 'digital' ? 'DIGITAL_GOODS' : 
                  item.productType === 'service' ? 'DIGITAL_GOODS' : 'PHYSICAL_GOODS'
      });
    }

    // Add shipping if needed
    if (shipping > 0) {
      total += parseFloat(shipping);
    }

    // Create PayPal order using REST API directly
    const paypalOrder = {
      intent: 'CAPTURE',
      purchase_units: [{
        amount: {
          currency_code: 'USD',
          value: total.toFixed(2),
          breakdown: {
            item_total: {
              currency_code: 'USD',
              value: (total - parseFloat(shipping || 0)).toFixed(2)
            },
            ...(shipping > 0 && {
              shipping: {
                currency_code: 'USD',
                value: parseFloat(shipping).toFixed(2)
              }
            })
          }
        },
        items: paypalItems
      }],
      application_context: {
        brand_name: '@ibardamom - Alimentación Complementaria',
        landing_page: 'NO_PREFERENCE',
        user_action: 'PAY_NOW',
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancel`
      }
    };

    // Get PayPal access token
    const authResponse = await fetch(`https://api-m.sandbox.paypal.com/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=client_credentials'
    });

    if (!authResponse.ok) {
      throw new Error('Failed to get PayPal access token');
    }

    const { access_token } = await authResponse.json();

    // Create order with PayPal REST API
    const orderResponse = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paypalOrder)
    });

    if (!orderResponse.ok) {
      const errorData = await orderResponse.text();
      console.error('PayPal API Error:', errorData);
      throw new Error(`PayPal API error: ${orderResponse.status}`);
    }

    const order = await orderResponse.json();
    
    console.log('✅ PayPal order created successfully:', order.id);

    return NextResponse.json({
      id: order.id,
      status: 'success',
      links: order.links
    });
    
  } catch (error) {
    console.error('❌ Error creating PayPal order:', error);
    return NextResponse.json(
      { 
        message: 'Error al crear la orden de PayPal', 
        error: error.message,
        details: 'Por favor intenta con ACH o Yappy como alternativa'
      }, 
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 200 });
}
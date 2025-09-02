import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
const checkoutNodeJssdk = require('@paypal/checkout-server-sdk');

// PayPal client setup
const environment = process.env.PAYPAL_MODE === 'live'
  ? new checkoutNodeJssdk.core.LiveEnvironment(
      process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
      process.env.PAYPAL_CLIENT_SECRET
    )
  : new checkoutNodeJssdk.core.SandboxEnvironment(
      process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
      process.env.PAYPAL_CLIENT_SECRET
    );

const paypalClient = new checkoutNodeJssdk.core.PayPalHttpClient(environment);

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
    
    const { items, shipping = 0 } = await request.json();
    
    // Validate cart items
    if (!items || items.length === 0) {
      return NextResponse.json({ message: 'El carrito está vacío' }, { status: 400 });
    }
    
    // Fetch products/services from database to ensure correct pricing
    const itemIds = items.map(item => item.id);
    
    // Check both products and services collections
    const products = await db.collection('products').find({ id: { $in: itemIds } }).toArray();
    const services = await db.collection('services').find({ id: { $in: itemIds } }).toArray();
    
    const allItems = [...products, ...services];
    
    // Create line items with validated prices
    const purchaseUnits = [{
      amount: {
        currency_code: 'USD',
        value: '0', // Will be calculated
        breakdown: {
          item_total: {
            currency_code: 'USD',
            value: '0' // Will be calculated
          }
        }
      },
      items: []
    }];
    
    // Add shipping if any physical products
    const hasPhysicalProducts = items.some(cartItem => {
      const item = allItems.find(p => p.id === cartItem.id);
      return item && item.productType === 'physical';
    });
    
    if (hasPhysicalProducts && shipping > 0) {
      purchaseUnits[0].amount.breakdown.shipping = {
        currency_code: 'USD',
        value: shipping.toFixed(2)
      };
    }
    
    // Calculate totals and build line items
    let itemTotal = 0;
    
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
      
      itemTotal += lineItemTotal;
      
      purchaseUnits[0].items.push({
        name: item.name,
        description: item.description.substring(0, 127), // PayPal limit
        unit_amount: {
          currency_code: 'USD',
          value: unitAmount.toFixed(2)
        },
        quantity: quantity.toString(),
        category: item.productType === 'digital' ? 'DIGITAL_GOODS' : 
                  item.productType === 'service' ? 'DIGITAL_GOODS' : 'PHYSICAL_GOODS'
      });
    }
    
    // Update totals
    const total = itemTotal + (parseFloat(shipping) || 0);
    purchaseUnits[0].amount.value = total.toFixed(2);
    purchaseUnits[0].amount.breakdown.item_total.value = itemTotal.toFixed(2);
    
    // Create PayPal order
    const paypalRequest = new checkoutNodeJssdk.orders.OrdersCreateRequest();
    paypalRequest.prefer('return=representation');
    paypalRequest.requestBody({
      intent: 'CAPTURE',
      purchase_units: purchaseUnits,
      application_context: {
        brand_name: '@ibardamom - Alimentación Complementaria',
        landing_page: 'NO_PREFERENCE',
        user_action: 'PAY_NOW',
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancel`
      }
    });
    
    const order = await paypalClient.execute(paypalRequest);
    
    return NextResponse.json({
      id: order.result.id,
      status: 'success'
    });
    
  } catch (error) {
    console.error('Error creating PayPal order:', error);
    return NextResponse.json(
      { message: 'Error al crear la orden', error: error.message }, 
      { status: 500 }
    );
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
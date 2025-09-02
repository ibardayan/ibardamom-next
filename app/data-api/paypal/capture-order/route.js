import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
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
    
    const { orderID } = await request.json();
    
    if (!orderID) {
      return NextResponse.json({ message: 'Order ID requerido' }, { status: 400 });
    }
    
    // Capture the PayPal order
    const captureRequest = new checkoutNodeJssdk.orders.OrdersCaptureRequest(orderID);
    const response = await paypalClient.execute(captureRequest);
    
    if (response.result.status !== 'COMPLETED') {
      return NextResponse.json({ message: 'Pago no completado' }, { status: 400 });
    }
    
    // Extract order details
    const paypalOrderDetails = response.result;
    const purchaseUnit = paypalOrderDetails.purchase_units[0];
    const payments = purchaseUnit.payments.captures[0];
    
    // Prepare order items
    const orderItems = [];
    const downloadLinks = [];
    
    // Process each item
    for (const item of purchaseUnit.items || []) {
      // Find product/service in database by name
      let dbItem = await db.collection('products').findOne({ name: item.name });
      if (!dbItem) {
        dbItem = await db.collection('services').findOne({ name: item.name });
      }
      
      if (!dbItem) {
        console.error(`Item not found in database: ${item.name}`);
        continue;
      }
      
      orderItems.push({
        itemId: dbItem.id,
        itemType: dbItem.productType,
        name: item.name,
        quantity: parseInt(item.quantity),
        unitPrice: parseFloat(item.unit_amount.value),
        totalPrice: parseFloat(item.unit_amount.value) * parseInt(item.quantity)
      });
      
      // Generate download links for digital products
      if (dbItem.productType === 'digital' && dbItem.fileUrl) {
        // Generate a secure token for download
        const token = uuidv4();
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30); // Links expire in 30 days
        
        downloadLinks.push({
          itemId: dbItem.id,
          itemName: dbItem.name,
          token: token,
          downloadUrl: `/api/download/${token}`,
          expiresAt: expiryDate,
          downloadCount: 0
        });
      }
      
      // For services, we might want to trigger other actions
      if (dbItem.productType === 'service') {
        // Could send confirmation emails, schedule appointments, etc.
        console.log(`Service purchased: ${dbItem.name}`);
      }
    }
    
    // Create order in database
    const order = {
      id: uuidv4(),
      paypalOrderId: orderID,
      paypalCaptureId: payments.id,
      customerEmail: paypalOrderDetails.payer?.email_address || '',
      customerName: paypalOrderDetails.payer?.name ? 
        `${paypalOrderDetails.payer.name.given_name} ${paypalOrderDetails.payer.name.surname}` : '',
      items: orderItems,
      totalAmount: parseFloat(purchaseUnit.amount.value),
      currency: purchaseUnit.amount.currency_code,
      status: 'completed',
      downloadLinks: downloadLinks,
      // Add shipping address if available
      shippingAddress: purchaseUnit.shipping?.address ? {
        fullName: purchaseUnit.shipping.name?.full_name || '',
        addressLine1: purchaseUnit.shipping.address.address_line_1 || '',
        addressLine2: purchaseUnit.shipping.address.address_line_2 || '',
        city: purchaseUnit.shipping.address.admin_area_2 || '',
        state: purchaseUnit.shipping.address.admin_area_1 || '',
        postalCode: purchaseUnit.shipping.address.postal_code || '',
        country: purchaseUnit.shipping.address.country_code || ''
      } : null,
      paymentDetails: {
        method: 'paypal',
        captureId: payments.id,
        captureStatus: payments.status,
        feeAmount: payments.seller_receivable_breakdown?.paypal_fee?.value || '0'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.collection('orders').insertOne(order);
    
    return NextResponse.json({
      orderId: order.id,
      status: 'success',
      message: 'Pago procesado exitosamente',
      customerEmail: order.customerEmail,
      downloadLinks: downloadLinks.length > 0 ? downloadLinks : null,
      totalAmount: order.totalAmount,
      currency: order.currency
    });
    
  } catch (error) {
    console.error('Error capturing PayPal order:', error);
    return NextResponse.json(
      { message: 'Error al procesar el pago', error: error.message }, 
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
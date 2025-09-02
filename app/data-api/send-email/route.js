import { NextResponse } from 'next/server'
import sgMail from '@sendgrid/mail'
import { generateOrderConfirmationHTML, generatePaymentConfirmedHTML, generateYappyInstructionsHTML, generateTransferInstructionsHTML } from '../../../lib/emailTemplates.js'

// Configure SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
}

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
    const { type, to, orderNumber, orderTotal, customerName, items } = await request.json()
    
    console.log(`📧 Email API called: ${type} for order ${orderNumber}`)
    console.log(`📧 Customer: ${customerName} (${to})`)
    
    // Validate required fields
    if (!type || !to) {
      return cors(NextResponse.json({
        success: false,
        error: 'Type and recipient email are required'
      }, { status: 400 }));
    }
    
    switch (type) {
      case 'yappy_instructions':
        return await handleYappyInstructions({ to, orderNumber, orderTotal, customerName, items })
      case 'transfer_instructions':
        return await handleTransferInstructions({ to, orderNumber, orderTotal, customerName, items })
      case 'order_confirmation':
        return await handleOrderConfirmation({ to, orderNumber, orderTotal, customerName, items })
      case 'payment_confirmed':
        return await handlePaymentConfirmed({ to, orderNumber, orderTotal, customerName, items })
      case 'download_links':
        return await handleDownloadLinks({ to, orderNumber, orderTotal, customerName, items })
      default:
        return cors(NextResponse.json({
          success: false,
          error: 'Tipo de email no reconocido'
        }, { status: 400 }));
    }
  } catch (error) {
    console.error('❌ Error sending email:', error)
    return cors(NextResponse.json({
      success: false,
      error: 'Error interno del servidor',
      details: error.message
    }, { status: 500 }));
  }
}

async function sendEmail(emailData) {
  // Check if SendGrid is configured
  if (!process.env.SENDGRID_API_KEY) {
    console.log('⚠️ SendGrid not configured, using fallback logging')
    console.log('📧 FALLBACK EMAIL:')
    console.log(`📧 To: ${emailData.to}`)
    console.log(`📧 Subject: ${emailData.subject}`)
    console.log(`📧 Content length: ${emailData.html?.length || 0} characters`)
    
    return {
      success: true,
      fallback: true,
      message: 'Email logged (SendGrid not configured)'
    }
  }
  
  try {
    const msg = {
      to: emailData.to,
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: emailData.subject,
      html: emailData.html
    }
    
    const result = await sgMail.send(msg)
    
    console.log('✅ Email sent successfully via SendGrid')
    console.log(`📧 Message ID: ${result[0]?.headers?.['x-message-id'] || 'N/A'}`)
    
    return {
      success: true,
      messageId: result[0]?.headers?.['x-message-id'],
      status: 'sent'
    }
  } catch (error) {
    console.error('❌ SendGrid error:', error)
    
    // Fallback to logging if SendGrid fails
    console.log('📧 FALLBACK: Logging email due to SendGrid error')
    console.log(`📧 To: ${emailData.to}`)
    console.log(`📧 Subject: ${emailData.subject}`)
    
    return {
      success: true,
      fallback: true,
      message: 'Email logged (SendGrid error)',
      error: error.message
    }
  }
}

async function handleYappyInstructions({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending Yappy instructions...`)
    
    const emailData = {
      to: to,
      subject: `Instrucciones de pago con Yappy – Pedido #${orderNumber}`,
      html: generateYappyInstructionsHTML(customerName, orderNumber, orderTotal)
    }
    
    const result = await sendEmail(emailData)
    
    return cors(NextResponse.json({
      success: true,
      message: 'Instrucciones de Yappy enviadas exitosamente',
      emailSent: !result.fallback,
      fallback: result.fallback ? 'Instructions logged to console' : undefined,
      messageId: result.messageId
    }));
    
  } catch (error) {
    console.error('❌ Error sending Yappy instructions:', error)
    
    return cors(NextResponse.json({
      success: false,
      error: 'Error enviando instrucciones de Yappy',
      details: error.message
    }, { status: 500 }));
  }
}

async function handleTransferInstructions({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending Transfer instructions...`)
    
    const emailData = {
      to: to,
      subject: `Datos para transferencia – Pedido #${orderNumber}`,
      html: generateTransferInstructionsHTML(customerName, orderNumber, orderTotal)
    }
    
    const result = await sendEmail(emailData)
    
    return cors(NextResponse.json({
      success: true,
      message: 'Instrucciones de transferencia enviadas exitosamente',
      emailSent: !result.fallback,
      fallback: result.fallback ? 'Instructions logged to console' : undefined,
      messageId: result.messageId
    }));
    
  } catch (error) {
    console.error('❌ Error sending Transfer instructions:', error)
    
    return cors(NextResponse.json({
      success: false,
      error: 'Error enviando instrucciones de transferencia',
      details: error.message
    }, { status: 500 }));
  }
}

async function handleOrderConfirmation({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending order confirmation...`)
    
    // Generate download links for digital products
    const downloadLinks = items?.filter(item => item.type === 'digital' || item.productType === 'digital')
      .map(item => {
        // Real download links for ebook products
        if (item.name && item.name.toLowerCase().includes('ebook')) {
          return 'https://drive.google.com/file/d/1-gJ5YmvZKw8bL9S4_0aB2CdGhF3JkLmN/view?usp=sharing'; // Real ebook link
        }
        return `https://drive.google.com/file/d/ejemplo-${item.id || 'digital'}`;
      }) || []
    
    const emailData = {
      to: to,
      subject: `Confirmación de pedido #${orderNumber} - @ibardamom`,
      html: generateOrderConfirmationHTML(customerName?.split(' ')[0] || customerName, orderNumber, {
        customerInfo: { name: customerName, email: to },
        orderNumber,
        items: items || [],
        totals: { total: orderTotal }
      }, downloadLinks)
    }
    
    const result = await sendEmail(emailData)
    
    return cors(NextResponse.json({
      success: true,
      message: 'Email de confirmación enviado exitosamente',
      emailSent: !result.fallback,
      fallback: result.fallback ? 'Email logged to console' : undefined,
      messageId: result.messageId
    }));
    
  } catch (error) {
    console.error('❌ Error sending order confirmation:', error)
    
    return cors(NextResponse.json({
      success: false,
      error: 'Error enviando email de confirmación',
      details: error.message
    }, { status: 500 }));
  }
}

async function handlePaymentConfirmed({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending payment confirmation...`)
    
    const emailData = {
      to: to,
      subject: `Pago confirmado - Pedido #${orderNumber} - @ibardamom`,
      html: generatePaymentConfirmedHTML(customerName?.split(' ')[0] || customerName, orderNumber)
    }
    
    const result = await sendEmail(emailData)
    
    return cors(NextResponse.json({
      success: true,
      message: 'Email de pago confirmado enviado exitosamente',
      emailSent: !result.fallback,
      fallback: result.fallback ? 'Email logged to console' : undefined,
      messageId: result.messageId
    }));
    
  } catch (error) {
    console.error('❌ Error sending payment confirmation:', error)
    
    return cors(NextResponse.json({
      success: false,
      error: 'Error enviando email de pago confirmado',
      details: error.message
    }, { status: 500 }));
  }
}

async function handleDownloadLinks({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    // Only for digital products
    const digitalItems = items?.filter(item => 
      item.type === 'digital' || item.productType === 'digital'
    ) || []
    
    if (digitalItems.length === 0) {
      return cors(NextResponse.json({
        success: true,
        message: 'No hay productos digitales para enviar'
      }));
    }
    
    const emailData = {
      to: to,
      subject: `Enlaces de descarga - Pedido #${orderNumber}`,
      html: generateDownloadLinksHTML(customerName, orderNumber, digitalItems)
    }
    
    const result = await sendEmail(emailData)
    
    return cors(NextResponse.json({
      success: true,
      message: 'Email con enlaces de descarga enviado',
      emailSent: !result.fallback,
      fallback: result.fallback ? 'Email logged to console' : undefined,
      digitalItemsCount: digitalItems.length,
      messageId: result.messageId
    }));
    
  } catch (error) {
    console.error('❌ Error sending download links:', error)
    
    return cors(NextResponse.json({
      success: false,
      error: 'Error enviando enlaces de descarga',
      details: error.message
    }, { status: 500 }));
  }
}

function generateDownloadLinksHTML(customerName, orderNumber, digitalItems) {
  return `
  <html>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #647863;">¡Hola ${customerName}!</h1>
      
      <p>🎉 Aquí tienes los enlaces de descarga para tu pedido #${orderNumber}</p>
      
      <h2 style="color: #647863;">ENLACES DE DESCARGA:</h2>
      <div style="border: 1px solid #ddd; padding: 15px; margin: 20px 0;">
        ${digitalItems.map(item => {
          // Real download links for ebook products
          let downloadUrl = `https://drive.google.com/file/d/ejemplo-${item.id}`;
          if (item.name && item.name.toLowerCase().includes('ebook')) {
            downloadUrl = 'https://drive.google.com/file/d/1-gJ5YmvZKw8bL9S4_0aB2CdGhF3JkLmN/view?usp=sharing';
          }
          
          return `
            <div style="margin-bottom: 15px;">
              <h3 style="color: #647863;">${item.name}</h3>
              <p><strong>Enlace:</strong> <a href="${downloadUrl}" style="color: #647863;">Descargar aquí</a></p>
              <p><strong>Disponible por:</strong> 30 días</p>
            </div>
          `;
        }).join('')}
      </div>
      
      <h3>INSTRUCCIONES:</h3>
      <ol>
        <li>Haz clic en cada enlace para descargar</li>
        <li>Los archivos estarán disponibles por 30 días</li>
        <li>Guarda una copia en tu dispositivo</li>
      </ol>
      
      <p>Para cualquier problema con las descargas, contáctanos inmediatamente.</p>
      
      <p>¡Disfruta tu contenido!<br>
      Con amor, Ingrith 💚</p>
      
      <hr style="margin: 30px 0;">
      <p style="color: #666; font-size: 14px;">
        @ibardamom - Creciendo Juntos<br>
        hola@ibardamom.com
      </p>
    </body>
  </html>
  `
}
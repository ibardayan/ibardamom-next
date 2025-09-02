import { NextResponse } from 'next/server'
import { sendEmail } from '../../../lib/sendgrid.js'
import { generateOrderConfirmationHTML, generatePaymentConfirmedHTML, generateYappyInstructionsHTML, generateTransferInstructionsHTML, generateContactNotificationHTML, generateContactConfirmationHTML } from '../../../lib/emailTemplates.js'

export async function POST(request) {
  try {
    const { type, to, orderNumber, orderTotal, customerName, items, name, email, message } = await request.json()
    
    console.log(`📧 Email API called: ${type}`)
    console.log(`📧 Recipient: ${customerName || name} (${to || email})`)
    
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
      case 'contact_notification':
        return await handleContactNotification({ name, email, message })
      case 'contact_confirmation':
        return await handleContactConfirmation({ name, email })
      default:
        return NextResponse.json({
          success: false,
          error: 'Tipo de email no reconocido'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('❌ Error sending email:', error)
    return NextResponse.json({
      success: false,
      error: 'Error interno del servidor',
      details: error.message
    }, { status: 500 })
  }
}

async function handleYappyInstructions({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending Yappy instructions via SendGrid...`)
    
    const emailData = {
      to: to,
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: `Instrucciones de pago con Yappy – Pedido #${orderNumber}`,
      html: generateYappyInstructionsHTML(customerName, orderNumber, orderTotal)
    }
    
    const result = await sendEmail(emailData)
    console.log('✅ Yappy instructions sent via SendGrid:', result.status)
    
    return NextResponse.json({
      success: true,
      message: 'Instrucciones de Yappy enviadas exitosamente',
      emailId: result.messageId,
      sendgrid: true
    })
    
  } catch (error) {
    console.error('❌ Error sending Yappy instructions:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error enviando instrucciones de Yappy',
      details: error.message
    }, { status: 500 })
  }
}

async function handleTransferInstructions({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending Transfer instructions via SendGrid...`)
    
    const emailData = {
      to: to,
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: `Datos para transferencia – Pedido #${orderNumber}`,
      html: generateTransferInstructionsHTML(customerName, orderNumber, orderTotal)
    }
    
    const result = await sendEmail(emailData)
    console.log('✅ Transfer instructions sent via SendGrid:', result.status)
    
    return NextResponse.json({
      success: true,
      message: 'Instrucciones de transferencia enviadas exitosamente',
      emailId: result.messageId,
      sendgrid: true
    })
    
  } catch (error) {
    console.error('❌ Error sending Transfer instructions:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error enviando instrucciones de transferencia',
      details: error.message
    }, { status: 500 })
  }
}

async function handleOrderConfirmation({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending order confirmation via SendGrid...`)
    
    // Generate download links for digital products
    const downloadLinks = items?.filter(item => item.type === 'digital' || item.productType === 'digital')
      .map(item => {
        // Enlaces reales de descarga por producto
        if (item.name && item.name.toLowerCase().includes('ebook')) {
          return 'https://drive.google.com/file/d/1-gJ5YmvZKw8bL9S4_0aB2CdGhF3JkLmN/view?usp=sharing'; // Enlace real del ebook
        }
        return `https://drive.google.com/file/d/ejemplo-${item.id || 'digital'}`;
      }) || []
    
    const emailData = {
      to: to,
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: `Confirmación de pedido #${orderNumber} - @ibardamom`,
      html: generateOrderConfirmationHTML(customerName?.split(' ')[0] || customerName, orderNumber, {
        customerInfo: { name: customerName, email: to },
        orderNumber,
        items: items || [],
        totals: { total: orderTotal },
        paymentMethod: items?.[0]?.paymentMethod || 'N/A'
      }, downloadLinks)
    }
    
    const result = await sendEmail(emailData)
    console.log('✅ Order confirmation sent via SendGrid:', result.status)
    
    return NextResponse.json({
      success: true,
      message: 'Email de confirmación enviado exitosamente',
      emailId: result.messageId,
      sendgrid: true
    })
    
  } catch (error) {
    console.error('❌ Error sending order confirmation:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error enviando email de confirmación',
      details: error.message
    }, { status: 500 })
  }
}

async function handlePaymentConfirmed({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    console.log(`📧 Sending payment confirmation via SendGrid...`)
    
    const emailData = {
      to: to,
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: `Pago confirmado - Pedido #${orderNumber} - @ibardamom`,
      html: generatePaymentConfirmedHTML(customerName?.split(' ')[0] || customerName, orderNumber)
    }
    
    const result = await sendEmail(emailData)
    console.log('✅ Payment confirmation sent via SendGrid:', result.status)
    
    return NextResponse.json({
      success: true,
      message: 'Email de pago confirmado enviado exitosamente',
      emailId: result.messageId,
      sendgrid: true
    })
    
  } catch (error) {
    console.error('❌ Error sending payment confirmation:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error enviando email de pago confirmado',
      details: error.message
    }, { status: 500 })
  }
}

async function handleDownloadLinks({ to, orderNumber, orderTotal, customerName, items }) {
  try {
    // Only for digital products
    const digitalItems = items?.filter(item => 
      item.type === 'digital' || item.productType === 'digital'
    ) || []
    
    if (digitalItems.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No hay productos digitales para enviar'
      })
    }
    
    const emailData = {
      to: to,
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: `Enlaces de descarga - Pedido #${orderNumber}`,
      html: generateDownloadLinksHTML(customerName, orderNumber, digitalItems)
    }
    
    const result = await sendEmail(emailData)
    console.log('✅ Download links sent via SendGrid:', result.status)
    
    return NextResponse.json({
      success: true,
      message: 'Email con enlaces de descarga enviado',
      digitalItemsCount: digitalItems.length,
      emailId: result.messageId,
      sendgrid: true
    })
    
  } catch (error) {
    console.error('❌ Error sending download links:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error enviando enlaces de descarga',
      details: error.message
    }, { status: 500 })
  }
}

async function handleContactNotification({ name, email, message }) {
  try {
    console.log(`📧 Sending contact notification via SendGrid...`)
    
    const emailData = {
      to: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: `Nuevo mensaje de contacto - ${name}`,
      html: generateContactNotificationHTML(name, email, message)
    }
    
    const result = await sendEmail(emailData)
    console.log('✅ Contact notification sent via SendGrid:', result.status)
    
    return NextResponse.json({
      success: true,
      message: 'Notificación de contacto enviada exitosamente',
      emailId: result.messageId,
      sendgrid: true
    })
    
  } catch (error) {
    console.error('❌ Error sending contact notification:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error enviando notificación de contacto',
      details: error.message
    }, { status: 500 })
  }
}

async function handleContactConfirmation({ name, email }) {
  try {
    console.log(`📧 Sending contact confirmation via SendGrid...`)
    
    const emailData = {
      to: email,
      from: {
        email: process.env.FROM_EMAIL_ADDRESS || 'hola@ibardamom.com',
        name: process.env.FROM_NAME || '@ibardamom'
      },
      subject: `Mensaje recibido - @ibardamom`,
      html: generateContactConfirmationHTML(name)
    }
    
    const result = await sendEmail(emailData)
    console.log('✅ Contact confirmation sent via SendGrid:', result.status)
    
    return NextResponse.json({
      success: true,
      message: 'Confirmación de contacto enviada exitosamente',
      emailId: result.messageId,
      sendgrid: true
    })
    
  } catch (error) {
    console.error('❌ Error sending contact confirmation:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Error enviando confirmación de contacto',
      details: error.message
    }, { status: 500 })
  }
}

function generateDownloadLinksHTML(customerName, orderNumber, digitalItems) {
  return `
  <html>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h1 style="color: #647863;">¡Hola ${customerName}!</h1>
      
      <p>Aquí tienes los enlaces de descarga para tu pedido #${orderNumber}</p>
      
      <h2 style="color: #647863;">ENLACES DE DESCARGA:</h2>
      <div style="border: 1px solid #ddd; padding: 15px; margin: 20px 0;">
        ${digitalItems.map(item => {
          // Enlaces reales de descarga por producto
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
      Con amor, Ingrith</p>
      
      <hr style="margin: 30px 0;">
      <p style="color: #666; font-size: 14px;">
        @ibardamom - Creciendo Juntos<br>
        hola@ibardamom.com
      </p>
    </body>
  </html>
  `
}
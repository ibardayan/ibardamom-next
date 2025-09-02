// Yappy Payment Instructions Template
export function generateYappyInstructionsHTML(customerName, orderNumber, orderTotal) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Instrucciones de pago con Yappy – Pedido #${orderNumber}</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333333; 
          margin: 0; 
          padding: 0; 
          background-color: #f9f7f4;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background-color: white; 
          border-radius: 10px; 
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header { 
          background: linear-gradient(135deg, #647863 0%, #647863 100%); 
          color: white; 
          padding: 20px; 
          text-align: center; 
          border-radius: 10px 10px 0 0;
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(100, 120, 99, 0.3);
          background: white;
          padding: 8px;
          object-fit: cover;
        }
        .logo-old {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
        }
        .content { 
          padding: 30px; 
        }
        .payment-details {
          background-color: #f0f4e8;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #647863;
          margin: 20px 0;
        }
        .footer { 
          background-color: #f8f8f8; 
          color: #666666; 
          text-align: center; 
          padding: 20px; 
          border-radius: 0 0 10px 10px; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://customer-assets.emergentagent.com/job_mongo-connect-4/artifacts/58lsnucw_Screenshot%202025-08-31%20at%2010.05.59%E2%80%AFAM.png" alt="@ibardamom - Creciendo Juntos" class="logo" />
          <h1>@ibardamom</h1>
          <p>Creciendo Juntos</p>
        </div>
        
        <div class="content">
          <h2>Hola ${customerName}</h2>
          
          <p>Gracias por tu pedido. Aquí tienes las instrucciones para completar tu pago con Yappy.</p>
          
          <div class="payment-details">
            <h3>DATOS PARA YAPPY:</h3>
            <p><strong>Número:</strong> 6676-1798</p>
            <p><strong>Titular:</strong> Ingrith Marisabel Bardayan Rojas</p>
            <p><strong>Monto a pagar:</strong> $${orderTotal}</p>
            <p><strong>Referencia:</strong> ${orderNumber}</p>
          </div>
          
          <h3>INSTRUCCIONES:</h3>
          <ol>
            <li>Abre tu app de Yappy</li>
            <li>Selecciona "Enviar dinero"</li>
            <li>Busca el número: 6676-1798</li>
            <li>Ingresa el monto: $${orderTotal}</li>
            <li>En la descripción pon: ${orderNumber}</li>
            <li>Confirma el pago</li>
          </ol>
          
          <p><strong>Importante:</strong> Una vez realizado el pago, envía el screenshot del comprobante a <strong>hola@ibardamom.com</strong> para confirmar tu pedido.</p>
          
          <p>Confirmaremos tu pedido tan pronto se verifique el pago.</p>
          
          <p>Con amor,<br>
          Ingrith</p>
        </div>
        
        <div class="footer">
          <p>@ibardamom - Creciendo Juntos</p>
          <p>hola@ibardamom.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Bank Transfer Instructions Template  
export function generateTransferInstructionsHTML(customerName, orderNumber, orderTotal) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Datos para transferencia – Pedido #${orderNumber}</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333333; 
          margin: 0; 
          padding: 0; 
          background-color: #f9f7f4;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background-color: white; 
          border-radius: 10px; 
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header { 
          background: linear-gradient(135deg, #647863 0%, #647863 100%); 
          color: white; 
          padding: 20px; 
          text-align: center; 
          border-radius: 10px 10px 0 0;
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(100, 120, 99, 0.3);
          background: white;
          padding: 8px;
          object-fit: cover;
        }
        .logo-old {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
        }
        .content { 
          padding: 30px; 
        }
        .bank-details {
          background-color: #f0f4e8;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #647863;
          margin: 20px 0;
        }
        .footer { 
          background-color: #f8f8f8; 
          color: #666666; 
          text-align: center; 
          padding: 20px; 
          border-radius: 0 0 10px 10px; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://customer-assets.emergentagent.com/job_mongo-connect-4/artifacts/58lsnucw_Screenshot%202025-08-31%20at%2010.05.59%E2%80%AFAM.png" alt="@ibardamom - Creciendo Juntos" class="logo" />
          <h1 style="margin: 0; font-size: 24px;">Datos para transferencia bancaria</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Pedido #${orderNumber}</p>
        </div>
        
        <div class="content">
          <p style="font-size: 16px; margin-bottom: 20px;">
            Hola <strong>${customerName}</strong>,
          </p>
          
          <p style="margin-bottom: 20px;">
            Gracias por tu pedido. Para completar tu compra, realiza la transferencia bancaria con los siguientes datos:
          </p>
          
          <div class="bank-details">
            <h3 style="color: #647863; margin-top: 0;">Datos bancarios</h3>
            <p style="font-size: 16px; margin: 10px 0;">
              <strong>Banco:</strong> Banco General<br>
              <strong>Titular:</strong> INGRITH MARISABEL BARDAYAN ROJAS<br>
              <strong>Tipo de cuenta:</strong> Ahorros<br>
              <strong>Número de cuenta:</strong> 0472975551600<br>
              <strong>Monto:</strong> $${orderTotal} USD<br>
              <strong>Referencia:</strong> ${orderNumber}
            </p>
          </div>
          
          <p style="margin: 20px 0;">
            <strong>Importante:</strong>
          </p>
          <ul style="padding-left: 20px;">
            <li>Usa <strong>${orderNumber}</strong> como referencia en la transferencia</li>
            <li>El monto exacto es <strong>$${orderTotal} USD</strong></li>
            <li>Conserva el comprobante de la transferencia</li>
          </ul>
          
          <p style="background-color: #e8f4f8; padding: 15px; border-radius: 5px; border-left: 3px solid #647863;">
            Confirmaremos tu pedido tan pronto se confirme el pago. Puedes responder a este correo con el comprobante o subirlo desde tu cuenta.
          </p>
        </div>
        
        <div class="footer">
          <p style="margin: 0; font-size: 14px;">
            ¿Necesitas ayuda? Responde a este correo o escríbenos a hola@ibardamom.com
          </p>
          <p style="margin: 10px 0 0 0; font-size: 12px;">
            © ${new Date().getFullYear()} Creciendo Juntos - @ibardamom
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function generateOrderConfirmationHTML(firstName, orderNumber, orderData, downloadLinks) {
  const linksHTML = downloadLinks && downloadLinks.length > 0
    ? `
      <div style="margin: 20px 0;">
        <h2 style="color: #647863; font-size: 18px; margin-bottom: 10px;">Tus Enlaces de Descarga:</h2>
        <div style="background-color: #f0f4e8; padding: 15px; border-radius: 8px; border-left: 4px solid #647863;">
          ${downloadLinks.map(link => `
            <div style="margin: 10px 0;">
              <a href="${link}" style="color: #647863; text-decoration: none; font-weight: bold; display: inline-block; padding: 8px 16px; background-color: #647863; color: white; border-radius: 4px;">
                Descargar Ebook
              </a>
            </div>
          `).join('')}
          <p style="font-size: 12px; color: #666666; margin-top: 15px;">
            Guarda estos archivos en tu dispositivo. Los enlaces estarán disponibles por 30 días.
          </p>
        </div>
      </div>
    `
    : '';

  const itemsHTML = orderData?.items ? orderData.items.map(item => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #e0e0e0;">${item.name}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e0e0e0; text-align: center;">x${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e0e0e0; text-align: right;">$${item.price * item.quantity}</td>
    </tr>
  `).join('') : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Confirmación de Pedido - @ibardamom</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333333; 
          margin: 0; 
          padding: 0; 
          background-color: #f9f7f4;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background-color: white; 
          border-radius: 10px; 
          overflow: hidden; 
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, #647863 0%, #647863 100%);
          color: white; 
          text-align: center; 
          padding: 30px 20px; 
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(100, 120, 99, 0.3);
          background: white;
          padding: 8px;
          object-fit: cover;
        }
        .logo-old {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
        }
        .header h1 { 
          margin: 0; 
          font-size: 24px; 
          font-weight: bold; 
        }
        .content { 
          padding: 30px; 
        }
        .order-details {
          background-color: #f0f4e8;
          padding: 20px;
          border-radius: 8px;
          margin: 20px 0;
          border-left: 4px solid #647863;
        }
        .footer { 
          background-color: #f0f4e8; 
          text-align: center; 
          padding: 20px; 
          font-size: 14px; 
          color: #666666; 
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 15px 0;
        }
        th {
          background-color: #647863;
          color: white;
          padding: 10px;
          text-align: left;
        }
        .total-row {
          background-color: #f0f4e8;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://customer-assets.emergentagent.com/job_mongo-connect-4/artifacts/58lsnucw_Screenshot%202025-08-31%20at%2010.05.59%E2%80%AFAM.png" alt="@ibardamom - Creciendo Juntos" class="logo" />
          <h1>Gracias por tu pedido</h1>
          <p style="margin: 10px 0 0 0;">@ibardamom - Creciendo Juntos</p>
        </div>
        <div class="content">
          <p style="font-size: 16px; color: #647863;">Hola ${firstName || 'querida mamá'}</p>
          
          <p>Gracias por confiar en @ibardamom para tu journey de alimentación complementaria. Tu pedido ha sido confirmado y está siendo procesado con mucho amor.</p>
          
          <div class="order-details">
            <h3 style="color: #647863; margin-top: 0;">Detalles de tu pedido:</h3>
            <p><strong>Número de pedido:</strong> #${orderNumber}</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleDateString('es-ES')}</p>
            <p><strong>Método de pago:</strong> ${orderData?.paymentMethod ? orderData.paymentMethod.toUpperCase() : 'N/A'}</p>
          </div>

          ${itemsHTML ? `
            <h3 style="color: #647863;">Productos:</h3>
            <table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th style="text-align: center;">Cantidad</th>
                  <th style="text-align: right;">Precio</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHTML}
                <tr class="total-row">
                  <td colspan="2" style="padding: 10px; text-align: right;"><strong>TOTAL:</strong></td>
                  <td style="padding: 10px; text-align: right;"><strong>$${orderData?.totals?.total || orderData?.total || 'N/A'}</strong></td>
                </tr>
              </tbody>
            </table>
          ` : ''}

          ${linksHTML}

          <div style="margin: 30px 0; padding: 20px; background-color: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
            <h4 style="color: #856404; margin-top: 0;">¿Necesitas ayuda?</h4>
            <p style="color: #856404; margin-bottom: 0;">
              Para cualquier consulta sobre tu pedido, responde a este email o contáctanos en 
              <a href="mailto:hola@ibardamom.com" style="color: #647863;">hola@ibardamom.com</a>
            </p>
          </div>

          <p style="color: #647863; font-weight: bold;">Gracias por elegir @ibardamom</p>
          <p>Con mucho amor,<br>Ingrith</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} @ibardamom - Creciendo Juntos. Todos los derechos reservados.</p>
          <p>Alimentación complementaria consciente para tu bebé</p>
          <p style="font-size: 12px;">
            Este email fue enviado porque realizaste una compra en nuestra tienda.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function generateContactNotificationHTML(name, email, message) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Nuevo Mensaje de Contacto - @ibardamom</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333333; 
          margin: 0; 
          padding: 0; 
          background-color: #f9f7f4;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background-color: white; 
          border-radius: 10px; 
          overflow: hidden; 
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, #647863 0%, #647863 100%);
          color: white; 
          text-align: center; 
          padding: 30px 20px; 
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(100, 120, 99, 0.3);
          background: white;
          padding: 8px;
          object-fit: cover;
        }
        .logo-old {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
        }
        .content { 
          padding: 30px; 
        }
        .message-box {
          background-color: #f0f4e8;
          padding: 20px;
          border-radius: 8px;
          margin: 20px 0;
          border-left: 4px solid #647863;
        }
        .footer { 
          background-color: #f0f4e8; 
          text-align: center; 
          padding: 20px; 
          font-size: 14px; 
          color: #666666; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://customer-assets.emergentagent.com/job_mongo-connect-4/artifacts/58lsnucw_Screenshot%202025-08-31%20at%2010.05.59%E2%80%AFAM.png" alt="@ibardamom - Creciendo Juntos" class="logo" />
          <h1>Nuevo Mensaje de Contacto</h1>
          <p style="margin: 10px 0 0 0;">@ibardamom - Creciendo Juntos</p>
        </div>
        <div class="content">
          <p style="font-size: 16px; color: #647863;">Hola Ingrith</p>
          
          <p>Has recibido un nuevo mensaje a través del formulario de contacto de tu sitio web:</p>
          
          <div class="message-box">
            <h3 style="color: #647863; margin-top: 0;">Información del contacto:</h3>
            <p><strong>Nombre:</strong> ${name}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}" style="color: #647863;">${email}</a></p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleDateString('es-ES')} a las ${new Date().toLocaleTimeString('es-ES')}</p>
          </div>

          <div class="message-box">
            <h3 style="color: #647863; margin-top: 0;">Mensaje:</h3>
            <p style="white-space: pre-wrap; background-color: white; padding: 15px; border-radius: 6px; border: 1px solid #ddd;">${message}</p>
          </div>

          <div style="margin: 30px 0; padding: 20px; background-color: #e7f3ff; border-radius: 8px; border-left: 4px solid #007bff;">
            <h4 style="color: #004085; margin-top: 0;">Para responder:</h4>
            <p style="color: #004085; margin-bottom: 0;">
              Simplemente responde a este email o envía un mensaje directo a: 
              <a href="mailto:${email}" style="color: #647863; font-weight: bold;">${email}</a>
            </p>
          </div>

          <p style="color: #666; font-size: 14px;">
            Este email fue generado automáticamente por el formulario de contacto de ibardamom.com
          </p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} @ibardamom - Creciendo Juntos. Todos los derechos reservados.</p>
          <p>Sistema de notificaciones automáticas</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function generatePaymentConfirmedHTML(firstName, orderNumber) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Pago Confirmado - @ibardamom</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333333; 
          margin: 0; 
          padding: 0; 
          background-color: #f9f7f4;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background-color: white; 
          border-radius: 10px; 
          overflow: hidden; 
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, #647863 0%, #647863 100%);
          color: white; 
          text-align: center; 
          padding: 30px 20px; 
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(100, 120, 99, 0.3);
          background: white;
          padding: 8px;
          object-fit: cover;
        }
        .logo-old {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
        }
        .content { 
          padding: 30px; 
        }
        .success-box {
          background-color: #d4edda;
          border: 1px solid #c3e6cb;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
          margin: 20px 0;
        }
        .footer { 
          background-color: #f0f4e8; 
          text-align: center; 
          padding: 20px; 
          font-size: 14px; 
          color: #666666; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://customer-assets.emergentagent.com/job_mongo-connect-4/artifacts/58lsnucw_Screenshot%202025-08-31%20at%2010.05.59%E2%80%AFAM.png" alt="@ibardamom - Creciendo Juntos" class="logo" />
          <h1>Pago Confirmado</h1>
          <p style="margin: 10px 0 0 0;">@ibardamom - Creciendo Juntos</p>
        </div>
        <div class="content">
          <p>Hola ${firstName || 'querida mamá'}</p>
          
          <div class="success-box">
            <h2 style="color: #155724; margin-top: 0;">Tu pago ha sido confirmado exitosamente</h2>
            <p style="color: #155724; font-size: 18px; margin: 0;"><strong>Pedido: #${orderNumber}</strong></p>
            <p style="color: #155724; margin-bottom: 0;">Estado: Pago confirmado</p>
          </div>

          <p>Estamos preparando tus productos digitales. Recibirás los enlaces de descarga en los próximos minutos.</p>
          
          <p style="color: #647863; font-weight: bold;">Gracias por tu confianza</p>
          <p>Con mucho amor,<br>Ingrith</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} @ibardamom - Creciendo Juntos</p>
          <p>hola@ibardamom.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function generateContactConfirmationHTML(name) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Mensaje Recibido - @ibardamom</title>
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          color: #333333; 
          margin: 0; 
          padding: 0; 
          background-color: #f9f7f4;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          background-color: white; 
          border-radius: 10px; 
          overflow: hidden; 
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header { 
          background: linear-gradient(135deg, #647863 0%, #647863 100%);
          color: white; 
          text-align: center; 
          padding: 30px 20px; 
        }
        .logo {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(100, 120, 99, 0.3);
          background: white;
          padding: 8px;
          object-fit: cover;
        }
        .logo-old {
          width: 80px;
          height: 80px;
          margin: 0 auto 15px;
          display: block;
        }
        .content { 
          padding: 30px; 
        }
        .success-box {
          background-color: #d4edda;
          border: 1px solid #c3e6cb;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
          margin: 20px 0;
        }
        .suggestions-box {
          background-color: #f0f4e8;
          border-left: 4px solid #647863;
          padding: 20px;
          margin: 20px 0;
        }
        .urgent-box {
          background-color: #e7f3ff;
          border: 1px solid #b6d7ff;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
        }
        .footer { 
          background-color: #f0f4e8; 
          text-align: center; 
          padding: 20px; 
          font-size: 14px; 
          color: #666666; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://customer-assets.emergentagent.com/job_mongo-connect-4/artifacts/58lsnucw_Screenshot%202025-08-31%20at%2010.05.59%E2%80%AFAM.png" alt="@ibardamom - Creciendo Juntos" class="logo" />
          <h1>Mensaje Recibido</h1>
          <p style="margin: 10px 0 0 0;">@ibardamom - Creciendo Juntos</p>
        </div>
        <div class="content">
          <p style="font-size: 16px; color: #647863;">Hola ${name}</p>
          
          <div class="success-box">
            <h2 style="color: #155724; margin-top: 0;">Tu mensaje ha sido enviado exitosamente</h2>
            <p style="color: #155724; margin-bottom: 0;">Te responderemos dentro de las próximas 24 horas</p>
          </div>

          <div class="suggestions-box">
            <h3 style="color: #647863; margin-top: 0;">Mientras esperas, puedes:</h3>
            <ul style="color: #647863;">
              <li>Explorar nuestras recetas de alimentación complementaria</li>
              <li>Revisar nuestros ebooks y guías especializadas</li>
              <li>Seguirnos en redes sociales para tips diarios</li>
              <li>Suscribirte al newsletter para contenido exclusivo</li>
            </ul>
          </div>

          <div class="urgent-box">
            <h4 style="color: #004085; margin-top: 0;">¿Tienes una consulta urgente?</h4>
            <p style="color: #004085; margin-bottom: 0;">
              Para emergencias o consultas urgentes, escríbenos directamente a 
              <a href="mailto:hola@ibardamom.com" style="color: #647863; font-weight: bold;">hola@ibardamom.com</a>
            </p>
          </div>

          <p>Con mucho amor,<br>Ingrith</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} @ibardamom - Creciendo Juntos</p>
          <p>hola@ibardamom.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
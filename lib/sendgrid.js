import sgMail from '@sendgrid/mail'

// Configure SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
} else {
  console.warn('⚠️ SendGrid not configured. Email functionality will use fallback logging.')
}

export async function sendEmail(emailData) {
  try {
    // Check if SendGrid is configured
    if (!process.env.SENDGRID_API_KEY) {
      console.log('📧 SENDGRID FALLBACK: Email would be sent')
      console.log('📧 To:', emailData.to)
      console.log('📧 Subject:', emailData.subject)
      console.log('📧 From:', emailData.from)
      
      return {
        success: true,
        fallback: true,
        message: 'Email logged (SendGrid not configured)'
      }
    }

    // Prepare message
    const msg = {
      to: emailData.to,
      from: emailData.from,
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text || ''
    }

    // Send email
    const result = await sgMail.send(msg)
    
    console.log('✅ Email sent successfully via SendGrid')
    
    return {
      success: true,
      messageId: result[0]?.headers?.['x-message-id'],
      status: 'sent'
    }
    
  } catch (error) {
    console.error('❌ SendGrid error:', error)
    
    // Fallback to logging if SendGrid fails
    console.log('📧 FALLBACK: Logging email due to SendGrid error')
    console.log('📧 To:', emailData.to)
    console.log('📧 Subject:', emailData.subject)
    
    return {
      success: true,
      fallback: true,
      message: 'Email logged (SendGrid error)',
      error: error.message
    }
  }
}

export default { sendEmail }
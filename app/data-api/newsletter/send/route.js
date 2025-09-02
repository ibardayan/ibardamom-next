import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { sendEmail } from '../../../../lib/sendgrid.js'
import { connectToDatabase } from '../../../../lib/db.js'

export async function POST(request) {
  try {
    const { subject, htmlContent, textContent, fromEmail = 'hola@ibardamom.com', fromName = '@ibardamom' } = await request.json()
    
    if (!subject || !htmlContent) {
      return NextResponse.json({
        success: false,
        error: 'Subject and HTML content are required'
      }, { status: 400 })
    }

    // Get newsletter subscribers from database
    const db = await connectToDatabase()
    const subscribers = await db.collection('newsletter_subscribers')
      .find({ status: 'subscribed' })
      .toArray()

    if (subscribers.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No active subscribers found'
      }, { status: 400 })
    }

    // Prepare email data
    const emailData = {
      to: subscribers.map(sub => ({ email: sub.email, name: sub.name || '' })),
      from: { email: fromEmail, name: fromName },
      subject: subject,
      html: htmlContent,
      text: textContent || ''
    }

    // Send newsletter
    const result = await sendEmail(emailData)
    
    if (result.success) {
      // Log newsletter send
      const newsletterLog = {
        id: uuidv4(),
        subject: subject,
        recipientCount: subscribers.length,
        sentAt: new Date().toISOString(),
        status: 'sent',
        fromEmail: fromEmail,
        fromName: fromName
      }
      
      await db.collection('newsletter_logs').insertOne(newsletterLog)
      
      return NextResponse.json({
        success: true,
        message: `Newsletter sent successfully to ${subscribers.length} subscribers`,
        recipientCount: subscribers.length
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Failed to send newsletter',
        details: result.error
      }, { status: 500 })
    }
    
  } catch (error) {
    console.error('Newsletter send error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error.message
    }, { status: 500 })
  }
}
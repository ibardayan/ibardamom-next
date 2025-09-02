import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { sendEmail } from '../../../../lib/sendgrid.js'
import { connectToDatabase } from '../../../../lib/db.js'

export async function POST(request) {
  try {
    const { blogPostId, customSubject, customIntro } = await request.json()
    
    if (!blogPostId) {
      return NextResponse.json({
        success: false,
        error: 'Blog post ID is required'
      }, { status: 400 })
    }

    const db = await connectToDatabase()
    
    // Get blog post details
    const blogPost = await db.collection('blog_posts').findOne({ 
      id: blogPostId,
      published: true 
    })
    
    if (!blogPost) {
      return NextResponse.json({
        success: false,
        error: 'Blog post not found or not published'
      }, { status: 404 })
    }

    // Get newsletter subscribers
    const subscribers = await db.collection('newsletter_subscribers')
      .find({ status: 'subscribed' })
      .toArray()

    if (subscribers.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No active subscribers found'
      }, { status: 400 })
    }

    // Generate newsletter HTML
    const subject = customSubject || `Nuevo artículo: ${blogPost.title} - @ibardamom`
    const intro = customIntro || '¡Hola! Tenemos un nuevo artículo que creemos te va a encantar:'
    
    const htmlContent = generateBlogNewsletterHTML(blogPost, intro)
    const textContent = `${intro}\n\n${blogPost.title}\n${blogPost.excerpt || blogPost.content.substring(0, 200)}\n\nLee más en: ${process.env.NEXT_PUBLIC_BASE_URL}/blog/${blogPost.slug}`

    // Prepare email data
    const emailData = {
      to: subscribers.map(sub => ({ email: sub.email, name: sub.name || '' })),
      from: { email: 'hola@ibardamom.com', name: '@ibardamom' },
      subject: subject,
      html: htmlContent,
      text: textContent
    }

    // Send newsletter
    const result = await sendEmail(emailData)
    
    if (result.success) {
      // Log newsletter send
      const newsletterLog = {
        id: uuidv4(),
        type: 'blog_post',
        blogPostId: blogPostId,
        subject: subject,
        recipientCount: subscribers.length,
        sentAt: new Date().toISOString(),
        status: 'sent'
      }
      
      await db.collection('newsletter_logs').insertOne(newsletterLog)
      
      return NextResponse.json({
        success: true,
        message: `Blog newsletter sent successfully to ${subscribers.length} subscribers`,
        recipientCount: subscribers.length,
        blogPost: {
          title: blogPost.title,
          slug: blogPost.slug
        }
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Failed to send blog newsletter',
        details: result.error
      }, { status: 500 })
    }
    
  } catch (error) {
    console.error('Blog newsletter send error:', error)
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error.message
    }, { status: 500 })
  }
}

function generateBlogNewsletterHTML(blogPost, intro) {
  const blogUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/blog/${blogPost.slug}`
  const featuredImage = blogPost.featuredImage || blogPost.images?.[0] || 'https://images.unsplash.com/photo-1476554334197-9ce6c3e86a18?w=600&h=300&fit=crop'
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${blogPost.title} - @ibardamom</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; background: linear-gradient(135deg, #647863, #E9A178); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
        .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        .tagline { font-size: 14px; opacity: 0.9; }
        .content { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .intro { font-size: 16px; color: #5C5C5C; margin-bottom: 30px; }
        .blog-card { border: 1px solid #eee; border-radius: 10px; overflow: hidden; }
        .blog-image { width: 100%; height: 200px; object-fit: cover; }
        .blog-content { padding: 20px; }
        .blog-title { font-size: 20px; font-weight: bold; color: #647863; margin-bottom: 10px; }
        .blog-excerpt { color: #666; margin-bottom: 20px; line-height: 1.5; }
        .cta-button { display: inline-block; background: #647863; color: white; text-decoration: none; padding: 12px 30px; border-radius: 25px; font-weight: bold; text-align: center; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; }
        .social-links { margin: 20px 0; }
        .social-links a { color: #647863; text-decoration: none; margin: 0 10px; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">@ibardamom</div>
        <div class="tagline">Creciendo Juntos</div>
      </div>
      
      <div class="content">
        <p class="intro">${intro}</p>
        
        <div class="blog-card">
          <img src="${featuredImage}" alt="${blogPost.title}" class="blog-image">
          <div class="blog-content">
            <h2 class="blog-title">${blogPost.title}</h2>
            <p class="blog-excerpt">${blogPost.excerpt || blogPost.content.replace(/<[^>]*>/g, '').substring(0, 150)}...</p>
            <a href="${blogUrl}" class="cta-button">Leer artículo completo</a>
          </div>
        </div>
      </div>
      
      <div class="footer">
        <div class="social-links">
          <a href="https://instagram.com/ibardamom">Instagram</a>
          <a href="mailto:hola@ibardamom.com">Email</a>
        </div>
        <p>@ibardamom - Alimentación Complementaria y BLW</p>
        <p>Recibiste este email porque estás suscrito a nuestro newsletter.</p>
        <p><a href="${process.env.NEXT_PUBLIC_BASE_URL}">Visitar sitio web</a></p>
      </div>
    </body>
    </html>
  `
}
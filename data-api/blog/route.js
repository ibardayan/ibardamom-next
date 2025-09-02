import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'

// MongoDB connection setup
const uri = process.env.MONGO_URL
const client = new MongoClient(uri)

// Helper function to connect to database
async function connectToDatabase() {
  await client.connect()
  return client.db('ibardamom_db')
}

// GET - Retrieve all blog posts or a single blog post by ID
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    const db = await connectToDatabase()
    const collection = db.collection('blog_posts')
    
    if (id) {
      // Get single blog post
      const post = await collection.findOne({ id: id })
      
      if (!post) {
        return NextResponse.json(
          { success: false, message: 'Post no encontrado' },
          { status: 404 }
        )
      }
      
      return NextResponse.json({ 
        success: true, 
        post: post 
      })
    } else {
      // Get all blog posts with optional filters
      const status = searchParams.get('status')
      const category = searchParams.get('category')
      const search = searchParams.get('search')
      
      let filter = {}
      
      if (status) {
        filter.status = status
      }
      
      if (category) {
        filter.category = category
      }
      
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { excerpt: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } }
        ]
      }
      
      const posts = await collection.find(filter).sort({ createdAt: -1 }).toArray()
      
      return NextResponse.json({ 
        success: true, 
        posts: posts,
        count: posts.length 
      })
    }
  } catch (error) {
    console.error('Error in blog GET:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Create a new blog post
export async function POST(request) {
  try {
    const body = await request.json()
    const {
      title,
      content,
      excerpt,
      category,
      tags,
      featuredImage,
      images,
      seoTitle,
      seoDescription,
      status = 'draft',
      publishDate,
      authorId = 'admin'
    } = body

    // Validation
    if (!title || !content) {
      return NextResponse.json(
        { success: false, message: 'Título y contenido son requeridos' },
        { status: 400 }
      )
    }

    const db = await connectToDatabase()
    const collection = db.collection('blog_posts')

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Remove multiple consecutive hyphens
      .trim('-')

    // Check if slug exists and make it unique
    let uniqueSlug = slug
    let counter = 1
    while (await collection.findOne({ slug: uniqueSlug })) {
      uniqueSlug = `${slug}-${counter}`
      counter++
    }

    const newPost = {
      id: uuidv4(),
      slug: uniqueSlug,
      title,
      content,
      excerpt: excerpt || content.substring(0, 200) + '...',
      category: category || 'General',
      tags: tags || [],
      featuredImage: featuredImage || '',
      images: images || [],
      seoTitle: seoTitle || title,
      seoDescription: seoDescription || (excerpt || content.substring(0, 160)),
      status, // draft, published, scheduled
      publishDate: publishDate ? new Date(publishDate) : new Date(),
      authorId,
      createdAt: new Date(),
      updatedAt: new Date(),
      views: 0,
      likes: 0,
      comments: []
    }

    const result = await collection.insertOne(newPost)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Post creado exitosamente',
      post: newPost
    }, { status: 201 })
    
  } catch (error) {
    console.error('Error creating blog post:', error)
    return NextResponse.json(
      { success: false, message: 'Error al crear el post' },
      { status: 500 }
    )
  }
}

// PUT - Update an existing blog post
export async function PUT(request) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID del post requerido' },
        { status: 400 }
      )
    }

    const db = await connectToDatabase()
    const collection = db.collection('blog_posts')

    // Add updated timestamp
    updateData.updatedAt = new Date()

    // If title is being updated, regenerate slug
    if (updateData.title) {
      const slug = updateData.title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-')

      // Check if slug exists (excluding current post)
      let uniqueSlug = slug
      let counter = 1
      while (await collection.findOne({ slug: uniqueSlug, id: { $ne: id } })) {
        uniqueSlug = `${slug}-${counter}`
        counter++
      }
      updateData.slug = uniqueSlug
    }

    const result = await collection.updateOne(
      { id: id },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Post no encontrado' },
        { status: 404 }
      )
    }

    const updatedPost = await collection.findOne({ id: id })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Post actualizado exitosamente',
      post: updatedPost
    })
    
  } catch (error) {
    console.error('Error updating blog post:', error)
    return NextResponse.json(
      { success: false, message: 'Error al actualizar el post' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a blog post
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID del post requerido' },
        { status: 400 }
      )
    }

    const db = await connectToDatabase()
    const collection = db.collection('blog_posts')

    const result = await collection.deleteOne({ id: id })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Post no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Post eliminado exitosamente'
    })
    
  } catch (error) {
    console.error('Error deleting blog post:', error)
    return NextResponse.json(
      { success: false, message: 'Error al eliminar el post' },
      { status: 500 }
    )
  }
}
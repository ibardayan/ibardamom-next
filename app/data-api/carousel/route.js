/*
import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGO_URL)

export async function GET() {
  try {
    await client.connect()
    const db = client.db('ecommerce')
    const carousel = db.collection('carousel_slides')
    
    // Get all slides ordered by position
    const slides = await carousel.find({}).sort({ position: 1 }).toArray()
    
    // If no slides exist, create default ones
    if (slides.length === 0) {
      const defaultSlides = [
        {
          id: "slide-1",
          position: 1,
          image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop",
          title: "Acompañando a familias en la alimentación complementaria",
          buttonText: "Descargar Ebook",
          buttonAction: "ebook",
          isActive: true
        },
        {
          id: "slide-2", 
          position: 2,
          image: "https://images.unsplash.com/photo-1559847844-d721426d6edc?w=800&h=600&fit=crop",
          title: "Recursos prácticos para el día a día",
          buttonText: "Explorar recursos",
          buttonAction: "recursos",
          isActive: true
        },
        {
          id: "slide-3",
          position: 3,
          image: "https://images.unsplash.com/photo-1607473129614-471c5c204c5a?w=800&h=600&fit=crop",
          title: "Productos pensados para ti y tu bebé",
          buttonText: "Ver tienda",
          buttonAction: "tienda",
          isActive: true
        },
        {
          id: "slide-4",
          position: 4,
          image: "https://images.unsplash.com/photo-1565028288269-c5e0e5b02011?w=800&h=600&fit=crop",
          title: "Descubre el planificador semanal",
          buttonText: "Probar planificador",
          buttonAction: "planificador",
          isActive: true
        },
        {
          id: "slide-5",
          position: 5,
          image: "https://images.unsplash.com/photo-1559596006-8b17d468ffdc?w=800&h=600&fit=crop",
          title: "Asesorías personalizadas para acompañarte en este proceso",
          buttonText: "Agendar asesoría",
          buttonAction: "asesoria",
          isActive: true
        }
      ]
      
      await carousel.insertMany(defaultSlides)
      return NextResponse.json({ 
        success: true, 
        slides: defaultSlides,
        message: "Default slides created"
      })
    }
    
    return NextResponse.json({ 
      success: true, 
      slides: slides 
    })
    
  } catch (error) {
    console.error('Error fetching carousel slides:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch carousel slides' },
      { status: 500 }
    )
  } finally {
    await client.close()
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const { action, slide } = body
    
    await client.connect()
    const db = client.db('ecommerce')
    const carousel = db.collection('carousel_slides')
    
    if (action === 'create') {
      const newSlide = {
        ...slide,
        id: `slide-${Date.now()}`,
        position: slide.position || 1,
        isActive: slide.isActive !== undefined ? slide.isActive : true
      }
      
      await carousel.insertOne(newSlide)
      return NextResponse.json({ 
        success: true, 
        slide: newSlide,
        message: "Slide created successfully"
      })
    }
    
    if (action === 'update') {
      const { id, ...updateData } = slide
      await carousel.updateOne(
        { id: id },
        { $set: updateData }
      )
      
      return NextResponse.json({ 
        success: true,
        message: "Slide updated successfully"
      })
    }
    
    if (action === 'delete') {
      await carousel.deleteOne({ id: slide.id })
      return NextResponse.json({ 
        success: true,
        message: "Slide deleted successfully"
      })
    }
    
    if (action === 'reorder') {
      const { slides } = body
      const bulkOps = slides.map(slide => ({
        updateOne: {
          filter: { id: slide.id },
          update: { $set: { position: slide.position } }
        }
      }))
      
      await carousel.bulkWrite(bulkOps)
      return NextResponse.json({ 
        success: true,
        message: "Slides reordered successfully"
      })
    }
    
    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    )
    
  } catch (error) {
    console.error('Error managing carousel slides:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to manage carousel slides' },
      { status: 500 }
    )
  } finally {
    await client.close()
  }
}
*/

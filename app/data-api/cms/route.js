import { NextResponse } from 'next/server'
import { connectToDatabase } from '../../../lib/db.js'

export async function GET(request) {
  try {
    const db = await connectToDatabase()
    const { searchParams } = new URL(request.url)
    const page = searchParams.get('page')
    
    if (page) {
      // Get specific page content
      const pageContent = await db.collection('cms_pages').findOne({ page })
      
      if (!pageContent) {
        return NextResponse.json({
          success: false,
          error: 'Page not found'
        }, { status: 404 })
      }
      
      return NextResponse.json({
        success: true,
        content: pageContent
      })
    } else {
      // Get all pages
      const pages = await db.collection('cms_pages').find({}).toArray()
      
      return NextResponse.json({
        success: true,
        pages: pages
      })
    }
  } catch (error) {
    console.error('CMS GET error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch content'
    }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const db = await connectToDatabase()
    const body = await request.json()
    
    if (!body.page || !body.content) {
      return NextResponse.json({
        success: false,
        error: 'Page and content are required'
      }, { status: 400 })
    }
    
    const pageData = {
      page: body.page,
      content: body.content,
      updatedAt: new Date().toISOString()
    }
    
    // Upsert the page content
    const result = await db.collection('cms_pages').replaceOne(
      { page: body.page },
      pageData,
      { upsert: true }
    )
    
    return NextResponse.json({
      success: true,
      message: 'Content updated successfully'
    })
  } catch (error) {
    console.error('CMS POST error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to update content'
    }, { status: 500 })
  }
}
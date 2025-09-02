import { NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { connectToDatabase } from '../../../lib/db.js'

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

export async function GET(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit')) || 50;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;
    
    let query = { published: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    const [posts, totalCount] = await Promise.all([
      db.collection('blog_posts').find(query)
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('blog_posts').countDocuments(query)
    ]);
    
    return cors(NextResponse.json({
      success: true,
      posts: posts,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    }));
  } catch (error) {
    console.error('Blog GET error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to fetch blog posts'
    }, { status: 500 }));
  }
}

export async function POST(request) {
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    // Validate required fields
    if (!body.title || !body.content) {
      return cors(NextResponse.json({
        success: false,
        error: 'Title and content are required fields'
      }, { status: 400 }));
    }
    
    const slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();
    
    const postData = {
      id: uuidv4(),
      title: body.title.trim(),
      slug: slug,
      content: body.content,
      excerpt: body.excerpt || body.content.substring(0, 150) + '...',
      category: body.category || 'general',
      tags: body.tags || [],
      images: body.images || [],
      featuredImage: body.featuredImage || '',
      author: body.author || 'Admin',
      published: body.published !== false,
      publishedAt: body.published !== false ? new Date().toISOString() : null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const result = await db.collection('blog_posts').insertOne(postData);
    
    if (result.insertedId) {
      return cors(NextResponse.json({
        success: true,
        post: postData,
        message: 'Blog post created successfully'
      }));
    } else {
      throw new Error('Failed to create blog post');
    }
  } catch (error) {
    console.error('Blog POST error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to create blog post'
    }, { status: 500 }));
  }
}

export async function PUT(request) {
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    if (!body.id) {
      return cors(NextResponse.json({
        success: false,
        error: 'Post ID is required'
      }, { status: 400 }));
    }
    
    const updateData = {
      ...body,
      updatedAt: new Date().toISOString()
    };
    
    // If publishing, set publishedAt
    if (body.published && !body.publishedAt) {
      updateData.publishedAt = new Date().toISOString();
    }
    
    // Remove id from update data to avoid conflicts
    delete updateData.id;
    
    const result = await db.collection('blog_posts').updateOne(
      { id: body.id },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Blog post not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Blog post updated successfully'
    }));
  } catch (error) {
    console.error('Blog PUT error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to update blog post'
    }, { status: 500 }));
  }
}

export async function DELETE(request) {
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('id');
    
    if (!postId) {
      return cors(NextResponse.json({
        success: false,
        error: 'Post ID is required'
      }, { status: 400 }));
    }
    
    const result = await db.collection('blog_posts').deleteOne({ id: postId });
    
    if (result.deletedCount === 0) {
      return cors(NextResponse.json({
        success: false,
        error: 'Blog post not found'
      }, { status: 404 }));
    }
    
    return cors(NextResponse.json({
      success: true,
      message: 'Blog post deleted successfully'
    }));
  } catch (error) {
    console.error('Blog DELETE error:', error);
    return cors(NextResponse.json({
      success: false,
      error: 'Failed to delete blog post'
    }, { status: 500 }));
  }
}
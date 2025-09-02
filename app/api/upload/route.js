import { NextResponse } from 'next/server';
import cloudinary from '../../../lib/cloudinary.js';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = formData.get('folder') || 'uploads';
    
    if (!file) {
      return NextResponse.json({ 
        success: false, 
        error: 'No file provided' 
      }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Cloudinary with dynamic configuration based on folder
    let transformation;
    
    if (folder === 'carousel') {
      // High quality configuration for carousel images
      transformation = [
        { quality: "80", fetch_format: "auto" }, // Higher quality
        { width: 1600, height: 1000, crop: "limit" }, // Larger size for carousel
        { flags: "progressive" } // Progressive loading
      ];
    } else {
      // Default configuration for other images
      transformation = [
        { quality: "auto", fetch_format: "auto" },
        { width: 1200, height: 800, crop: "limit" }
      ];
    }

    const uploadResponse = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: "auto",
          folder: `ibardamom/${folder}`,
          transformation: transformation
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(buffer);
    });

    return NextResponse.json({
      success: true,
      url: uploadResponse.secure_url,
      publicId: uploadResponse.public_id,
      message: 'File uploaded successfully'
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({
      success: false,
      error: 'Upload failed',
      details: error.message
    }, { status: 500 });
  }
}
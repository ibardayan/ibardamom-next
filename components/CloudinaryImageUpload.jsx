'use client'

import { useState } from 'react'
import { Upload, X, ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function CloudinaryImageUpload({ 
  onUploadSuccess, 
  folder = 'uploads',
  acceptedTypes = 'image/*',
  maxSize = 5000000, // 5MB
  placeholder = 'Subir imagen'
}) {
  const [uploading, setUploading] = useState(false)
  const [uploadedImage, setUploadedImage] = useState(null)
  const [error, setError] = useState(null)

  const handleFileUpload = async (file) => {
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Por favor selecciona solo archivos de imagen')
      return
    }

    // Validate file size
    if (file.size > maxSize) {
      setError(`El archivo es muy grande. Máximo ${Math.round(maxSize / 1000000)}MB`)
      return
    }

    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (result.success) {
        const imageData = {
          publicId: result.publicId,
          url: result.url,
          width: result.width,
          height: result.height,
          format: result.format
        }
        
        setUploadedImage(imageData)
        
        if (onUploadSuccess) {
          onUploadSuccess(imageData)
        }
      } else {
        setError(result.error || 'Error al subir la imagen')
      }
    } catch (error) {
      console.error('Upload error:', error)
      setError('Error al subir la imagen. Por favor intenta de nuevo.')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleFileInput = (e) => {
    const file = e.target.files[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const removeImage = () => {
    setUploadedImage(null)
    setError(null)
    if (onUploadSuccess) {
      onUploadSuccess(null)
    }
  }

  return (
    <div className="w-full">
      {!uploadedImage ? (
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <input
            type="file"
            accept={acceptedTypes}
            onChange={handleFileInput}
            className="hidden"
            id="cloudinary-file-input"
            disabled={uploading}
          />
          
          <label htmlFor="cloudinary-file-input" className="cursor-pointer">
            <div className="flex flex-col items-center space-y-3">
              {uploading ? (
                <div className="animate-spin">
                  <Upload className="h-8 w-8 text-gray-400" />
                </div>
              ) : (
                <ImageIcon className="h-8 w-8 text-gray-400" />
              )}
              
              <div>
                <p className="text-gray-600 font-medium">
                  {uploading ? 'Subiendo...' : placeholder}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Arrastra y suelta o haz clic para seleccionar
                </p>
                <p className="text-xs text-gray-500">
                  JPG, PNG, WebP hasta {Math.round(maxSize / 1000000)}MB
                </p>
              </div>
            </div>
          </label>
        </div>
      ) : (
        <div className="border border-gray-300 rounded-lg p-4">
          <div className="flex items-start space-x-4">
            <img
              src={uploadedImage.url}
              alt="Uploaded image"
              className="w-24 h-24 object-cover rounded-lg border"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Imagen subida exitosamente</p>
              <p className="text-sm text-gray-500">
                {uploadedImage.width} x {uploadedImage.height} px
              </p>
              <p className="text-sm text-gray-500">
                Formato: {uploadedImage.format?.toUpperCase()}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={removeImage}
              className="text-red-500 border-red-300 hover:bg-red-50"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
      
      {error && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
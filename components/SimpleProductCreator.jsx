'use client'

import React, { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, Save, Plus, Trash2, Check } from 'lucide-react'
import RichTextEditor from './RichTextEditor'

const SimpleProductCreator = ({ onClose, onSave, editingProduct = null }) => {
  // Initialize state with editing product data if available
  const [name, setName] = useState(editingProduct?.name || '')
  const [price, setPrice] = useState(editingProduct?.price?.toString() || '')
  const [cost, setCost] = useState(editingProduct?.cost?.toString() || '')
  const [shortDescription, setShortDescription] = useState(editingProduct?.shortDescription || '')
  const [description, setDescription] = useState(editingProduct?.description || '')
  const [category, setCategory] = useState(editingProduct?.category || '')
  const [images, setImages] = useState(editingProduct?.images || [])
  const [uploadingImage, setUploadingImage] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // New fields for PHASE 1 - Paridad Admin ↔ Frontend
  const [featured, setFeatured] = useState(editingProduct?.featured || false)
  const [popular, setPopular] = useState(editingProduct?.popular || false)
  const [productType, setProductType] = useState(editingProduct?.productType || 'physical')
  const [rating, setRating] = useState(editingProduct?.rating?.toString() || '5.0')
  const [reviewCount, setReviewCount] = useState(editingProduct?.reviewCount?.toString() || '12')
  const [features, setFeatures] = useState(editingProduct?.features || [])
  const [idealFor, setIdealFor] = useState(editingProduct?.idealFor || '')
  const [duration, setDuration] = useState(editingProduct?.duration || '')
  const [delivery, setDelivery] = useState(editingProduct?.delivery || '')
  const [sortOrder, setSortOrder] = useState(editingProduct?.sortOrder?.toString() || '0')
  
  // Variantes con stock individual - initialize with existing data
  const [variants, setVariants] = useState(
    editingProduct?.variants && editingProduct.variants.length > 0 
      ? editingProduct.variants.map((v, index) => ({
          ...v,
          id: v.id || `variant-${index}`
        }))
      : [{ color: 'General', stock: 0, id: 'general' }]
  )

  // Simple handlers - handles both create and edit
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!name || !price || !cost) {
      alert('Por favor completa los campos obligatorios')
      return
    }

    setLoading(true)

    const productData = {
      name,
      price: parseFloat(price),
      cost: parseFloat(cost),
      shortDescription,
      description,
      category,
      images,
      variants: variants.map(v => ({
        color: v.color,
        stock: parseInt(v.stock) || 0
      })),
      active: true,
      // PHASE 1: Admin ↔ Frontend Parity Fields
      featured,
      popular,
      productType,
      rating: parseFloat(rating) || 5.0,
      reviewCount: parseInt(reviewCount) || 12,
      features: features.filter(f => f.trim().length > 0),
      idealFor,
      duration: productType === 'service' ? duration : '',
      delivery: productType === 'service' ? delivery : '',
      sortOrder: parseInt(sortOrder) || 0
    }

    try {
      const url = editingProduct 
        ? `/data-api/products?id=${editingProduct.id}`
        : '/data-api/products'
      
      const method = editingProduct ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(productData)
      })

      if (response.ok) {
        alert(editingProduct ? '¡Producto actualizado exitosamente!' : '¡Producto creado exitosamente!')
        onSave && onSave()
        onClose()
      } else {
        alert('Error al guardar el producto')
      }
    } catch (error) {
      alert('Error: ' + error.message)
    }

    setLoading(false)
  }

  // Agregar nueva variante
  const addVariant = () => {
    const newVariant = {
      color: '',
      stock: 0,
      id: Date.now().toString()
    }
    setVariants([...variants, newVariant])
  }

  // Eliminar variante
  const removeVariant = (id) => {
    if (variants.length > 1) {
      setVariants(variants.filter(v => v.id !== id))
    }
  }

  // Features handlers
  const addFeature = () => {
    setFeatures([...features, ''])
  }

  const updateFeature = (index, value) => {
    const newFeatures = [...features]
    newFeatures[index] = value
    setFeatures(newFeatures)
  }

  const removeFeature = (index) => {
    setFeatures(features.filter((_, i) => i !== index))
  }

  // Actualizar variante
  const updateVariant = (id, field, value) => {
    setVariants(variants.map(v => 
      v.id === id ? { ...v, [field]: value } : v
    ))
  }

  // Referencia al editor para controlar la inserción de checkmarks
  const editorRef = useRef(null)

  // Manejar subida de imagen
  const handleImageUpload = async (files) => {
    if (!files || files.length === 0) return

    setUploadingImage(true)
    
    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folder', 'products')
        
        const response = await fetch('/data-api/upload', {
          method: 'POST',
          body: formData
        })
        
        const result = await response.json()
        if (result.success && result.url) {
          setImages(prev => [...prev, result.url])
        } else {
          throw new Error(result.error || 'Failed to upload image')
        }
      }
    } catch (error) {
      alert('Error al subir imagen: ' + error.message)
    }
    
    setUploadingImage(false)
  }

  // Eliminar imagen
  const removeImage = (indexToRemove) => {
    setImages(prev => prev.filter((_, index) => index !== indexToRemove))
  }

  // Insertar checkmark profesional en descripción
  const insertCheckmark = () => {
    if (editorRef.current && editorRef.current.insertCheckmark) {
      editorRef.current.insertCheckmark()
    }
  }

  // Calculate profit in a simple way
  const profit = (parseFloat(price) || 0) - (parseFloat(cost) || 0)
  const margin = (parseFloat(cost) || 0) > 0 ? ((profit / parseFloat(cost)) * 100).toFixed(1) : '0'
  const totalStock = variants.reduce((sum, v) => sum + (parseInt(v.stock) || 0), 0)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <Card className="w-full max-w-4xl m-4 max-h-[95vh] overflow-y-auto bg-white shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between bg-white border-b">
          <CardTitle className="text-xl font-poppins text-[#647863]">
            {editingProduct ? `Editar: ${editingProduct.name}` : 'Crear Nuevo Producto - Editor Avanzado'}
          </CardTitle>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        
        <CardContent className="bg-white p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Name */}
            <div>
              <label className="block text-sm font-medium text-[#647863] mb-2">
                Nombre del Producto *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                placeholder="Ej: Ebook de Alimentación Complementaria"
                required
              />
            </div>

            {/* Price and Cost */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Precio (USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                  placeholder="25.00"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Costo (USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                  placeholder="10.55"
                  required
                />
              </div>
            </div>

            {/* Profit Display */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800 mb-2">💰 Análisis de Ganancia</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-green-600">Ganancia:</span>
                  <div className="font-bold text-green-800">
                    ${profit.toFixed(2)}
                  </div>
                </div>
                <div>
                  <span className="text-green-600">Margen:</span>
                  <div className="font-bold text-green-800">
                    {margin}%
                  </div>
                </div>
                <div>
                  <span className="text-green-600">Stock Total:</span>
                  <div className="font-bold text-green-800">
                    {totalStock} unidades
                  </div>
                </div>
              </div>
            </div>

            {/* Description Fields - Separated */}
            <div className="space-y-4">
              {/* Short Description */}
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Descripción Corta (Para vista de producto)
                </label>
                <textarea
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  rows={2}
                  maxLength={150}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                  placeholder="Descripción breve que aparece en la tarjeta del producto..."
                />
                <div className="text-xs text-gray-500 mt-1">
                  {shortDescription.length}/150 caracteres. Esta se muestra en la vista de productos.
                </div>
              </div>

              {/* Long Description with Editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-[#647863]">
                    Descripción Detallada (Para modal del producto)
                  </label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      insertCheckmark()
                    }}
                    className="text-[#647863] border-[#647863] hover:bg-[#647863]/10"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Agregar Check
                  </Button>
                </div>
                
                <div className="border border-gray-300 rounded-lg">
                  <RichTextEditor
                    ref={editorRef}
                    value={description}
                    onChange={setDescription}
                    placeholder="Descripción completa con formato, características, beneficios..."
                  />
                </div>
                
                <div className="mt-2 text-xs text-gray-500">
                  💡 Esta descripción aparece cuando el cliente hace clic en el producto. Usa los controles para dar formato.
                </div>
              </div>
            </div>

            {/* Images Upload Section */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800 mb-4">📷 Imágenes del Producto</h4>
              
              {/* Upload Area */}
              <div className="mb-4">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files)}
                  className="hidden"
                  id="image-upload"
                  disabled={uploadingImage}
                />
                <label
                  htmlFor="image-upload"
                  className={`block w-full p-4 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${
                    uploadingImage 
                      ? 'border-gray-300 bg-gray-100 cursor-not-allowed' 
                      : 'border-purple-300 bg-white hover:bg-purple-50'
                  }`}
                >
                  {uploadingImage ? (
                    <div className="text-gray-600">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
                      Subiendo imagen...
                    </div>
                  ) : (
                    <div className="text-purple-600">
                      <div className="text-2xl mb-2">📷</div>
                      <div className="font-medium">Haz clic para subir imágenes</div>
                      <div className="text-sm text-gray-500">PNG, JPG, GIF hasta 10MB</div>
                    </div>
                  )}
                </label>
              </div>
              
              {/* Images Preview */}
              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={image}
                        alt={`Producto ${index + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-3 text-xs text-gray-600">
                💡 La primera imagen será la imagen principal del producto. Puedes subir múltiples imágenes.
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-[#647863] mb-2">
                Categoría
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                placeholder="Ej: Ebooks, Snacks, Servicios"
              />
            </div>

            {/* PHASE 1: Admin ↔ Frontend Parity Fields */}
            <div className="bg-gradient-to-r from-[#647863]/10 to-[#E9A178]/10 border border-[#647863]/20 rounded-lg p-6">
              <h4 className="font-semibold text-[#647863] mb-4 flex items-center">
                Configuración de Presentación (Cards y Tienda)
              </h4>
              
              {/* Badges and Product Type */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Tipo de Producto
                  </label>
                  <select
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                  >
                    <option value="physical">Físico</option>
                    <option value="digital">Digital</option>
                    <option value="service">Servicio</option>
                  </select>
                </div>
                
                <div className="flex flex-col gap-3">
                  <label className="block text-sm font-medium text-[#647863]">
                    Badges
                  </label>
                  
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="w-4 h-4 text-[#647863] focus:ring-[#647863]"
                    />
                    <label htmlFor="featured" className="text-sm text-gray-700">
                      Destacado
                    </label>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="popular"
                      checked={popular}
                      onChange={(e) => setPopular(e.target.checked)}
                      className="w-4 h-4 text-[#647863] focus:ring-[#647863]"
                    />
                    <label htmlFor="popular" className="text-sm text-gray-700">
                      Popular
                    </label>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Orden en Tienda
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="0"
                    min="0"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Menor número = aparece primero
                  </div>
                </div>
              </div>

              {/* Rating and Reviews */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Rating (1.0 - 5.0)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="5.0"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="5.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Número de Reseñas
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={reviewCount}
                    onChange={(e) => setReviewCount(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="12"
                  />
                </div>
              </div>

              {/* Features/Características */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-[#647863]">
                    Características (Bullets verdes en cards)
                  </label>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={addFeature}
                    className="text-[#647863] border-[#647863] hover:bg-[#647863]/10"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Agregar
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {features.map((feature, index) => (
                    <div key={index} className="flex gap-2">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => updateFeature(index, e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-[#647863]"
                          placeholder="Ej: Descarga inmediata, PDF de 50 páginas"
                        />
                      </div>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeFeature(index)}
                        className="text-red-500 border-red-300 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  {features.length === 0 && (
                    <div className="text-sm text-gray-500 italic bg-gray-50 p-3 rounded">
                      No hay características agregadas. Haz clic en "Agregar" para incluir bullets verdes en las cards.
                    </div>
                  )}
                </div>
              </div>

              {/* Service-specific fields (if productType is service) */}
              {productType === 'service' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-blue-50 p-4 rounded-lg">
                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Ideal para
                    </label>
                    <input
                      type="text"
                      value={idealFor}
                      onChange={(e) => setIdealFor(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                      placeholder="Madres primerizas, bebés 6+ meses"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Duración
                    </label>
                    <input
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                      placeholder="60 minutos, 4 semanas"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Modalidad
                    </label>
                    <input
                      type="text"
                      value={delivery}
                      onChange={(e) => setDelivery(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#647863]"
                      placeholder="Zoom, Presencial, Asíncrono"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Variants with Individual Stock */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-blue-800">🎨 Variantes y Stock Individual</h4>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={addVariant}
                  className="text-blue-600 border-blue-600 hover:bg-blue-50"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Agregar Color
                </Button>
              </div>
              
              <div className="space-y-3">
                {variants.map((variant, index) => (
                  <div key={variant.id} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end bg-white p-3 rounded border">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Color/Variante
                      </label>
                      <input
                        type="text"
                        value={variant.color}
                        onChange={(e) => updateVariant(variant.id, 'color', e.target.value)}
                        className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        placeholder="Ej: Blanco, Negro, Azul"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={variant.stock}
                        onChange={(e) => updateVariant(variant.id, 'stock', e.target.value)}
                        className="w-full p-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        placeholder="0"
                      />
                    </div>
                    
                    <div>
                      {variants.length > 1 && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeVariant(variant.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-3 text-xs text-gray-600">
                💡 Cada color tendrá su stock individual. En la tienda se mostrará: "5 disponibles en Negro, 0 en Blanco"
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-4 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                className="bg-[#647863] hover:bg-[#5a6b57] text-white px-6"
                disabled={loading}
              >
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Creando...' : 'Crear Producto'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default SimpleProductCreator
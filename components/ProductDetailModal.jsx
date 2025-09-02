'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog"
import { 
  ShoppingCart, 
  Download, 
  Clock, 
  Users, 
  CheckCircle, 
  Star, 
  Package, 
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

export default function ProductDetailModal({ 
  product, 
  isOpen, 
  onClose, 
  onAddToCart, 
  onBuyNow 
}) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState(null)
  
  if (!product) return null

  const isService = product.productType === 'service'
  const isDigital = product.productType === 'digital'
  const isPhysical = product.productType === 'physical'

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product, selectedVariant)
    }
  }

  const handleBuyNow = () => {
    if (onBuyNow) {
      onBuyNow(product, selectedVariant)
    }
  }

  const nextImage = () => {
    if (product.images && product.images.length > 1) {
      setSelectedImageIndex((prev) => 
        prev === product.images.length - 1 ? 0 : prev + 1
      )
    }
  }

  const prevImage = () => {
    if (product.images && product.images.length > 1) {
      setSelectedImageIndex((prev) => 
        prev === 0 ? product.images.length - 1 : prev - 1
      )
    }
  }

  // Check if product is out of stock
  const isOutOfStock = isPhysical && product.trackInventory && product.stockStatus === 'out-of-stock'
  const isLowStock = isPhysical && product.trackInventory && product.stockStatus === 'low'

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="sr-only">{product.name}</DialogTitle>
        </DialogHeader>
        
        <div className="grid md:grid-cols-2 gap-8 bg-white p-6 rounded-lg">
          {/* Images Section */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
              {product.images && product.images[selectedImageIndex] && (
                <img
                  src={product.images[selectedImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
              
              {/* Navigation arrows */}
              {product.images && product.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-md"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImageIndex === index 
                        ? 'border-[#647863]' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info Section */}
          <div className="space-y-6">
            {/* Title and Badges */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product.featured && (
                  <Badge className="bg-[#E9A178] text-white">
                    Destacado
                  </Badge>
                )}
                {product.popular && (
                  <Badge className="bg-[#647863] text-white">
                    Más Popular
                  </Badge>
                )}
                <Badge variant="outline">
                  {isService ? 'Servicio' : isDigital ? 'Digital' : 'Físico'}
                </Badge>
              </div>
              
              <h1 className="text-2xl font-poppins font-bold text-[#647863] mb-2">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex items-center space-x-3 mb-4">
                <span className="text-3xl font-poppins font-bold text-[#647863]">
                  ${product.price}
                </span>
                <span className="text-sm text-[#5C5C5C]">USD</span>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm font-medium text-[#5C5C5C]">
                  {product.rating || '5.0'}
                </span>
                <span className="text-xs text-[#5C5C5C]">
                  ({product.reviewCount || Math.floor(Math.random() * 20) + 8} reseñas)
                </span>
              </div>
            </div>

            {/* Stock Information */}
            {isPhysical && product.trackInventory && (
              <Card className={`${
                isOutOfStock ? 'border-red-200 bg-red-50' : 
                isLowStock ? 'border-orange-200 bg-orange-50' : 
                'border-green-200 bg-green-50'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Package className={`h-5 w-5 ${
                      isOutOfStock ? 'text-red-600' : 
                      isLowStock ? 'text-orange-600' : 
                      'text-green-600'
                    }`} />
                    <span className={`font-semibold ${
                      isOutOfStock ? 'text-red-800' : 
                      isLowStock ? 'text-orange-800' : 
                      'text-green-800'
                    }`}>
                      {isOutOfStock ? 'Producto Agotado' : 
                       isLowStock ? `¡Solo quedan ${product.stock}!` : 
                       `En Stock (${product.stock} disponibles)`}
                    </span>
                  </div>

                  {/* Stock by Variant */}
                  {product.stockByVariant && Object.keys(product.stockByVariant).length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">
                        Disponibilidad por color:
                      </h4>
                      <div className="grid grid-cols-1 gap-2">
                        {Object.entries(product.stockByVariant).map(([variant, stock]) => (
                          <div 
                            key={variant}
                            className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-colors ${
                              stock > 0 
                                ? selectedVariant === variant 
                                  ? 'border-[#647863] bg-[#647863]/10' 
                                  : 'border-gray-200 hover:border-gray-300'
                                : 'border-red-200 bg-red-50 cursor-not-allowed opacity-60'
                            }`}
                            onClick={() => stock > 0 && setSelectedVariant(variant)}
                          >
                            <span className="font-medium">
                              {variant}
                            </span>
                            <span className={`text-sm px-2 py-1 rounded ${
                              stock > 0 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {stock > 0 ? `${stock} disponibles` : 'Agotado'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <Button 
                onClick={handleBuyNow}
                disabled={isPhysical && product.trackInventory && isOutOfStock}
                className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-lg w-full text-lg py-3 disabled:bg-gray-400 disabled:cursor-not-allowed"
                size="lg"
              >
                {isPhysical && product.trackInventory && isOutOfStock 
                  ? '❌ Agotado' 
                  : isService ? 'Agendar Ahora' : 'Comprar Ahora'
                }
              </Button>
              
              {!isService && (
                <Button 
                  onClick={handleAddToCart}
                  disabled={isPhysical && product.trackInventory && isOutOfStock}
                  variant="outline"
                  className="border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white rounded-lg w-full text-lg py-3 disabled:border-gray-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                  size="lg"
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {isPhysical && product.trackInventory && isOutOfStock 
                    ? '❌ Sin Stock' 
                    : 'Agregar al Carrito'
                  }
                </Button>
              )}
            </div>

            {/* Product Details */}
            <div className="space-y-4">
              {/* Description */}
              <div>
                <h3 className="font-poppins font-semibold text-[#647863] text-lg mb-3">
                  Descripción
                </h3>
                <div 
                  className="text-[#5C5C5C] font-nunito leading-relaxed prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: product.detailedDescription || product.description }}
                />
              </div>

              {/* Service specific info */}
              {isService && (
                <div className="space-y-3">
                  {product.duration && (
                    <div className="flex items-center space-x-3">
                      <Clock className="h-5 w-5 text-[#647863]" />
                      <span className="text-[#5C5C5C]">
                        <strong>Duración:</strong> {product.duration}
                      </span>
                    </div>
                  )}
                  {product.delivery && (
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-[#647863]" />
                      <span className="text-[#5C5C5C]">
                        <strong>Modalidad:</strong> {product.delivery}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Digital product info */}
              {isDigital && (
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <Download className="h-5 w-5 text-blue-600" />
                  <span className="text-blue-800 font-medium">
                    Descarga inmediata tras el pago
                  </span>
                </div>
              )}

              {/* Features/Includes - REMOVED to avoid duplication with detailedDescription */}

              {/* Ideal for */}
              {product.idealFor && (
                <div className="p-4 bg-[#F8F5F1] rounded-lg">
                  <p className="text-[#5C5C5C] font-nunito">
                    <span className="font-semibold text-[#647863]">Ideal para:</span> {product.idealFor}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
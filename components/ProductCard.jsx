'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Download, Clock, Users, CheckCircle, Star, AlertCircle } from 'lucide-react'

export default function ProductCard({ 
  product, 
  onAddToCart, 
  onBuyNow, 
  inCart = false,
  cartQuantity = 0,
  onOpenDetail // New prop for opening detail modal
}) {
  const isService = product.productType === 'service';
  const isDigital = product.productType === 'digital' || 
                   product.name?.toLowerCase().includes('ebook') ||
                   product.category?.toLowerCase().includes('digital');
  const [showAllFeatures, setShowAllFeatures] = useState(false);

  // ===== INVENTORY CONTROL FUNCTIONS =====
  
  // Get available stock for the product (considering all variants)
  const getAvailableStock = () => {
    if (isDigital) return 9999; // Digital products unlimited
    
    if (product.variants && product.variants.length > 0) {
      // Return total stock across all variants
      return product.variants.reduce((total, variant) => 
        total + parseInt(variant.stock || 0), 0
      );
    }
    
    return parseInt(product.totalStock || 0);
  };

  // Check if product is out of stock
  const isOutOfStock = () => {
    if (isDigital) return false;
    return getAvailableStock() === 0;
  };

  // Check if product has low stock
  const isLowStock = () => {
    if (isDigital) return false;
    const stock = getAvailableStock();
    const threshold = product.lowStockThreshold || 5;
    return stock > 0 && stock <= threshold;
  };

  // Get stock status badge
  const getStockBadge = () => {
    if (isDigital) return null;
    
    if (isOutOfStock()) {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          Agotado
        </Badge>
      );
    }
    
    if (isLowStock()) {
      return (
        <Badge variant="outline" className="flex items-center gap-1 border-orange-500 text-orange-600">
          <AlertCircle className="h-3 w-3" />
          Últimas {getAvailableStock()} unidades
        </Badge>
      );
    }
    
    return null;
  };

  const handleAddToCart = (e) => {
    e.stopPropagation() // Prevent card click from triggering
    
    if (isOutOfStock()) {
      return; // Button should be disabled, but extra safety
    }
    
    // If product has variants, we need to select one first
    if (product.variants && product.variants.length > 1) {
      // For products with multiple variants, should open variant selection modal
      // For now, use the first available variant with stock
      const availableVariant = product.variants.find(v => parseInt(v.stock || 0) > 0);
      if (availableVariant && onAddToCart) {
        onAddToCart(product, 1, availableVariant.color);
      } else {
        // All variants out of stock
        return;
      }
    } else if (product.variants && product.variants.length === 1) {
      // Single variant - use that variant
      const variant = product.variants[0];
      if (parseInt(variant.stock || 0) > 0 && onAddToCart) {
        onAddToCart(product, 1, variant.color);
      }
    } else {
      // No variants - use product directly
      if (onAddToCart) {
        onAddToCart(product, 1, null);
      }
    }
  };

  const handleBuyNow = (e) => {
    e.stopPropagation() // Prevent card click from triggering
    
    if (isOutOfStock()) {
      return; // Button should be disabled, but extra safety
    }
    
    // If product has variants, we need to select one first  
    if (product.variants && product.variants.length > 1) {
      // For products with multiple variants, should open variant selection modal
      // For now, use the first available variant with stock
      const availableVariant = product.variants.find(v => parseInt(v.stock || 0) > 0);
      if (availableVariant && onBuyNow) {
        onBuyNow(product, availableVariant.color);
      } else {
        // All variants out of stock
        return;
      }
    } else if (product.variants && product.variants.length === 1) {
      // Single variant - use that variant
      const variant = product.variants[0];
      if (parseInt(variant.stock || 0) > 0 && onBuyNow) {
        onBuyNow(product, variant.color);
      }
    } else {
      // No variants - use product directly
      if (onBuyNow) {
        onBuyNow(product, null);
      }
    }
  };

  const createSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim()
  }

  const handleCardClick = () => {
    // Navigate to product/service detail page instead of opening modal
    const slug = createSlug(product.name) || product.id || product._id
    const basePath = isService || product.productType === 'service' ? '/servicio' : '/producto'
    
    if (typeof window !== 'undefined') {
      window.location.href = `${basePath}/${slug}`
    }
  }

  return (
    <Card 
      className="product-card group hover:shadow-xl transition-all duration-300 border-none bg-white rounded-2xl overflow-hidden cursor-pointer h-full flex flex-col"
      onClick={handleCardClick}
    >
      <div className="relative">
        {product.images && product.images[0] && (
          <div className="media">
            <img 
              src={product.images[0]} 
              alt={product.name}
              className="group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        
        {/* Badges - Clean, minimal style without emojis */}
        <div className="absolute top-4 left-4 flex flex-col gap-1 z-10">
          {product.featured && (
            <div className="bg-yellow-100 text-yellow-800 border border-yellow-300 text-xs px-2 py-1 rounded-full font-medium">
              Destacado
            </div>
          )}
          {product.popular && (
            <div className="bg-red-100 text-red-800 border border-red-300 text-xs px-2 py-1 rounded-full font-medium">
              Popular
            </div>
          )}
        </div>
        
        {/* Product Type Badge - Top Right */}
        <div className="absolute top-4 right-4 z-10">
          <div className={`text-xs px-2 py-1 rounded-full font-medium border ${
            product.productType === 'digital' ? 'bg-blue-100 text-blue-800 border-blue-300' :
            product.productType === 'service' ? 'bg-green-100 text-green-800 border-green-300' :
            'bg-gray-100 text-gray-800 border-gray-300'
          }`}>
            {product.productType === 'digital' ? 'Digital' :
             product.productType === 'service' ? 'Servicio' :
             'Físico'}
          </div>
        </div>

        <div className="absolute bottom-4 left-4">
          <div className="bg-white/95 backdrop-blur-sm rounded-full px-3 py-1">
            <span className="text-2xl font-poppins font-bold text-[#647863]">
              ${product.price}
            </span>
            <span className="text-sm text-[#5C5C5C] ml-1">USD</span>
          </div>
        </div>
      </div>

      <CardContent className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-poppins font-bold text-[#647863] text-lg leading-tight flex-1">
            {product.name}
          </h3>
          
          {/* Stock Badge */}
          <div className="ml-2 flex-shrink-0">
            {getStockBadge()}
          </div>
        </div>
        
        {/* Middle Section with Consistent Spacing */}
        <div className="flex-1 space-y-3">
          {/* Description - Fixed height area */}
          <div className="text-[#5C5C5C] font-nunito text-sm min-h-[60px]">
            <div style={{ whiteSpace: 'pre-wrap' }} className="line-clamp-3">
              {(product.shortDescription || product.description || 'Sin descripción disponible')}
            </div>
          </div>

          {/* Service/Product Specific Info - Consistent container */}
          <div className="min-h-[20px]">
            {(isService || product.productType === 'service') ? (
              <div className="space-y-1">
                {product.idealFor && (
                  <div className="flex items-center space-x-2 text-xs text-[#5C5C5C]">
                    <Users className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">Ideal para: {product.idealFor}</span>
                  </div>
                )}
                {product.duration && (
                  <div className="flex items-center space-x-2 text-xs text-[#5C5C5C]">
                    <Clock className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">Duración: {product.duration}</span>
                  </div>
                )}
                {product.delivery && (
                  <div className="flex items-center space-x-2 text-xs text-[#5C5C5C]">
                    <Users className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">Modalidad: {product.delivery}</span>
                  </div>
                )}
              </div>
            ) : isDigital ? (
              <div className="flex items-center space-x-2 text-xs text-[#5C5C5C]">
                <Download className="h-3 w-3 flex-shrink-0" />
                <span>Descarga inmediata</span>
              </div>
            ) : null}
          </div>

          {/* Features Section - Consistent container */}
          <div className="min-h-[40px]">
            {(product.features && product.features.length > 0) && (
              <>
                <h4 className="font-poppins font-semibold text-[#647863] text-sm mb-2">
                  {isService ? 'Incluye:' : 'Características:'}
                </h4>
                <ul className="space-y-1">
                  {product.features
                    .slice(0, showAllFeatures ? undefined : 3)
                    .map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2 text-xs text-[#5C5C5C]">
                      <div className="w-3 h-3 bg-[#647863] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle className="h-2 w-2 text-white" />
                      </div>
                      <span className={showAllFeatures ? '' : 'line-clamp-1'}>{feature}</span>
                    </li>
                  ))}
                  
                  {!showAllFeatures && product.features.length > 3 && (
                    <li className="pt-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setShowAllFeatures(true)
                        }}
                        className="text-xs text-[#E9A178] font-medium hover:text-[#E9A178]/80 transition-all"
                      >
                        Ver más (+{product.features.length - 3})
                      </button>
                    </li>
                  )}
                  
                  {showAllFeatures && product.features.length > 3 && (
                    <li className="pt-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setShowAllFeatures(false)
                        }}
                        className="text-xs text-[#647863] font-medium hover:text-[#647863]/80 transition-all"
                      >
                        Ver menos
                      </button>
                    </li>
                  )}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Bottom Section - Consistent Positioning */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          {/* Rating Section */}
          <div className="flex items-center justify-center mb-3">
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`h-4 w-4 ${
                    star <= Math.round(product.rating || 5) 
                      ? 'fill-[#E9A178] text-[#E9A178]' 
                      : 'fill-gray-200 text-gray-200'
                  }`} 
                />
              ))}
              <span className="text-sm font-medium text-[#5C5C5C] ml-2">
                {parseFloat(product.rating || 5).toFixed(1)}
              </span>
              <span className="text-xs text-[#5C5C5C]">
                ({product.reviewCount || 12} reseña{(product.reviewCount || 12) !== 1 ? 's' : ''})
              </span>
            </div>
          </div>

          {/* Action Buttons with Stock Validation */}
          <div className="flex flex-col gap-2">
            <Button 
              onClick={handleBuyNow}
              disabled={isOutOfStock()}
              className={`rounded-full w-full ${
                isOutOfStock() 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed hover:bg-gray-300'
                  : 'bg-[#647863] hover:bg-[#647863]/90 text-white'
              }`}
              size="lg"
            >
              {isOutOfStock() 
                ? 'Agotado' 
                : isService 
                  ? 'Agendar Ahora' 
                  : 'Comprar Ahora'
              }
            </Button>
            
            {!isService && (
              <Button 
                onClick={handleAddToCart}
                disabled={isOutOfStock()}
                variant={isOutOfStock() ? "secondary" : "outline"}
                className={`rounded-full w-full ${
                  isOutOfStock()
                    ? 'border-gray-300 text-gray-500 cursor-not-allowed hover:bg-gray-100'
                    : 'border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white'
                }`}
                size="lg"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {isOutOfStock()
                  ? 'No Disponible'
                  : inCart 
                    ? `En carrito (${cartQuantity})`
                    : isDigital
                      ? 'Agregar al Carrito'
                      : 'Agregar al Carrito'
                }
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
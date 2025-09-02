'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Star, ShoppingCart, Plus, Minus, ArrowLeft, Heart } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

// Cart Badge Component
const CartBadge = () => {
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    // Calculate cart count on component mount
    const updateCartCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]')
        const totalCount = cart.reduce((sum, item) => sum + (item.quantity || 0), 0)
        setCartCount(totalCount)
      } catch (error) {
        console.error('Error calculating cart count:', error)
        setCartCount(0)
      }
    }

    // Update count initially
    updateCartCount()

    // Listen for cart updates
    const handleCartUpdate = () => updateCartCount()
    window.addEventListener('cartUpdated', handleCartUpdate)

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate)
    }
  }, [])

  if (cartCount === 0) return null

  return (
    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
      {cartCount > 99 ? '99+' : cartCount}
    </span>
  )
}

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadProduct()
  }, [params.slug])

  const loadProduct = async () => {
    try {
      setLoading(true)
      
      // Try to find product by slug or id
      const response = await fetch('/data-api/products')
      if (!response.ok) throw new Error('Error loading products')
      
      const products = await response.json()
      
      // Find product by slug (name converted to URL-friendly format) or by id
      const foundProduct = products.find(p => 
        createSlug(p.name) === params.slug || 
        p.id === params.slug ||
        p._id === params.slug
      )
      
      if (!foundProduct) {
        setError('Producto no encontrado')
        return
      }
      
      setProduct(foundProduct)
      
      // Set first variant as selected if variants exist
      if (foundProduct.variants && foundProduct.variants.length > 0) {
        setSelectedVariant(foundProduct.variants[0])
      }
      
    } catch (error) {
      console.error('Error loading product:', error)
      setError('Error al cargar el producto')
    } finally {
      setLoading(false)
    }
  }

  const createSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim()
  }

  // Function to get a valid product image
  const getValidProductImage = (product) => {
    // If product has images, try to use them
    if (product.images && product.images.length > 0) {
      const selectedImage = product.images[selectedImageIndex] || product.images[0];
      if (selectedImage && selectedImage.trim() !== '') {
        return selectedImage;
      }
    }
    
    // Fallback to product-specific images based on name/type
    const productName = product.name.toLowerCase();
    
    if (productName.includes('ebook') || productName.includes('guía') || productName.includes('libro')) {
      return 'https://images.pexels.com/photos/6393342/pexels-photo-6393342.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop';
    } else if (productName.includes('snack') || productName.includes('comida')) {
      return 'https://images.pexels.com/photos/4022086/pexels-photo-4022086.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop';
    } else {
      // Generic baby/nutrition image
      return 'https://images.pexels.com/photos/3992204/pexels-photo-3992204.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop';
    }
  };

  const handleAddToCart = async () => {
    try {
      // Validate variant selection if product has variants
      if (product.variants && product.variants.length > 0 && !selectedVariant) {
        toast.error('Por favor selecciona una variante')
        return
      }
      
      if (quantity < 1) {
        toast.error('La cantidad debe ser al menos 1')
        return
      }
      
      console.log('🛒 PDP Add to Cart - Using centralized addToCart logic')
      console.log('Product:', product.id, 'Variant:', selectedVariant, 'Quantity:', quantity)
      
      // **Use the same centralized validation logic as handleBuyNow**
      
      // Get current cart state
      const currentCart = JSON.parse(localStorage.getItem('cart') || '[]')
      
      // Check if product is digital
      const isDigital = product.productType === 'digital' || 
                       product.name?.toLowerCase().includes('ebook') ||
                       product.category?.toLowerCase().includes('digital')
      
      if (isDigital) {
        // For digital products, check if already in cart (no duplicates allowed)
        const existingDigitalItem = currentCart.find(item => 
          item.id === product.id && (item.productType === 'digital' || item.name?.toLowerCase().includes('ebook'))
        )
        
        if (existingDigitalItem) {
          toast.error("Este producto digital ya está en tu carrito.")
          return
        }
        
        // Add digital product with quantity = 1
        const newItem = { 
          ...product, 
          quantity: 1,
          selectedVariant: null,
          productType: 'digital'
        }
        
        const updatedCart = [...currentCart, newItem]
        localStorage.setItem('cart', JSON.stringify(updatedCart))
        window.dispatchEvent(new CustomEvent('cartUpdated'))
        
        toast.success(`${product.name} agregado al carrito`)
        return
      }
      
      // For physical products, validate stock
      const getAvailableStock = (product, selectedVariant) => {
        if (selectedVariant && product.variants) {
          const variant = product.variants.find(v => v.color === selectedVariant || v.name === selectedVariant)
          return variant ? parseInt(variant.stock || 0) : 0
        }
        return parseInt(product.totalStock || 0)
      }
      
      const maxStock = getAvailableStock(product, selectedVariant)
      
      // Calculate total quantity across ALL cart items for this product+variant
      const normalizedSelectedVariant = selectedVariant || null
      const allItemsForProductVariant = currentCart.filter(item => {
        const normalizedItemVariant = item.selectedVariant || null
        const sameProduct = item.id === product.id
        const sameVariant = normalizedItemVariant === normalizedSelectedVariant
        return sameProduct && sameVariant
      })
      
      const totalCartQuantityForVariant = allItemsForProductVariant.reduce((sum, item) => sum + item.quantity, 0)
      const newTotalQuantity = totalCartQuantityForVariant + quantity
      
      // Check stock limits
      if (maxStock === 0) {
        toast.error("No hay stock disponible para este producto.")
        return
      }
      
      if (newTotalQuantity > maxStock) {
        const variantName = selectedVariant ? ` (${selectedVariant})` : ''
        toast.error(`Solo quedan ${maxStock} unidades de ${product.name}${variantName}. Ya tienes ${totalCartQuantityForVariant} en tu carrito.`)
        return
      }
      
      // Consolidate or add new item
      if (allItemsForProductVariant.length > 0) {
        // Update existing item and remove duplicates
        const updatedCart = currentCart.map(item => {
          const normalizedItemVariant = item.selectedVariant || null
          const sameProduct = item.id === product.id
          const sameVariant = normalizedItemVariant === normalizedSelectedVariant
          
          if (sameProduct && sameVariant && item === allItemsForProductVariant[0]) {
            return { ...item, quantity: newTotalQuantity }
          } else if (sameProduct && sameVariant) {
            return null // Remove duplicates
          }
          return item
        }).filter(Boolean)
        
        localStorage.setItem('cart', JSON.stringify(updatedCart))
        toast.success(`Cantidad actualizada en el carrito`)
      } else {
        // Add new item
        const newItem = { 
          ...product, 
          quantity: quantity,
          selectedVariant: normalizedSelectedVariant,
          variantImage: selectedVariant?.image || null,
          productType: product.productType || 'physical'
        }
        
        const updatedCart = [...currentCart, newItem]
        localStorage.setItem('cart', JSON.stringify(updatedCart))
        toast.success(`Producto agregado al carrito`)
      }
      
      window.dispatchEvent(new CustomEvent('cartUpdated'))
      
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast.error('Error al agregar al carrito')
    }
  }

  const handleBuyNow = async () => {
    try {
      // Validate quantity and variant selection
      if (!selectedVariant && product.variants && product.variants.length > 0) {
        toast.error('Por favor selecciona una variante')
        return
      }
      
      if (quantity < 1) {
        toast.error('La cantidad debe ser al menos 1')
        return
      }
      
      console.log('🛒 PDP Buy Now - Using centralized addToCart logic')
      console.log('Product:', product.id, 'Variant:', selectedVariant, 'Quantity:', quantity)
      
      // **CRITICAL FIX: Use the same centralized addToCart function from main page**
      // This ensures all inventory validation and consolidation logic is applied
      
      // Get current cart state
      const currentCart = JSON.parse(localStorage.getItem('cart') || '[]')
      console.log('Current cart before PDP buy now:', currentCart)
      
      // Create purchase item with SAME structure as main page addToCart
      const purchaseItem = {
        ...product,
        quantity: quantity,
        selectedVariant: selectedVariant, // Use selectedVariant (not variant)
        variantImage: selectedVariant?.image || null,
        productType: product.productType || 'physical'
      }
      
      // **Apply centralized inventory validation logic**
      
      // Check if product is digital
      const isDigital = product.productType === 'digital' || 
                       product.name?.toLowerCase().includes('ebook') ||
                       product.category?.toLowerCase().includes('digital')
      
      if (isDigital) {
        // For digital products, check if already in cart (no duplicates allowed)
        const existingDigitalItem = currentCart.find(item => 
          item.id === product.id && (item.productType === 'digital' || item.name?.toLowerCase().includes('ebook'))
        )
        
        if (existingDigitalItem) {
          toast.error("Este producto digital ya está en tu carrito.")
          return
        }
        
        // Add digital product with quantity = 1
        const newItem = { 
          ...product, 
          quantity: 1,
          selectedVariant: null,
          productType: 'digital'
        }
        
        const updatedCart = [...currentCart, newItem]
        localStorage.setItem('cart', JSON.stringify(updatedCart))
        window.dispatchEvent(new CustomEvent('cartUpdated'))
        
        toast.success(`${product.name} agregado al carrito`)
        router.push('/carrito')
        return
      }
      
      // For physical products, validate stock BEFORE adding
      const getAvailableStock = (product, selectedVariant) => {
        if (selectedVariant && product.variants) {
          const variant = product.variants.find(v => v.color === selectedVariant || v.name === selectedVariant)
          return variant ? parseInt(variant.stock || 0) : 0
        }
        return parseInt(product.totalStock || product.stock || 0)
      }
      
      const maxStock = getAvailableStock(product, selectedVariant)
      
      // Calculate total quantity across ALL cart items for this product+variant
      const normalizedSelectedVariant = selectedVariant || null
      let totalCartQuantityForVariant = 0
      const allItemsForProductVariant = currentCart.filter(item => {
        const normalizedItemVariant = item.selectedVariant || null
        const sameProduct = item.id === product.id
        const sameVariant = normalizedItemVariant === normalizedSelectedVariant
        return sameProduct && sameVariant
      })
      
      totalCartQuantityForVariant = allItemsForProductVariant.reduce((sum, item) => sum + item.quantity, 0)
      const newTotalQuantity = totalCartQuantityForVariant + quantity
      
      console.log('📊 PDP Stock validation:', {
        productName: product.name,
        selectedVariant: normalizedSelectedVariant,
        maxStock,
        totalCartQuantityForVariant,
        requestedQuantity: quantity,
        newTotalQuantity,
        existingItems: allItemsForProductVariant.length
      })
      
      // Check stock limits BEFORE adding
      if (maxStock === 0) {
        toast.error("No hay stock disponible para este producto.")
        return
      }
      
      if (newTotalQuantity > maxStock) {
        const variantName = selectedVariant ? ` (${selectedVariant})` : ''
        toast.error(`Solo quedan ${maxStock} unidades de ${product.name}${variantName}. Ya tienes ${totalCartQuantityForVariant} en tu carrito.`)
        
        // Auto-adjust to maximum available if there's still room
        const allowedQuantity = maxStock - totalCartQuantityForVariant
        if (allowedQuantity > 0) {
          console.log(`⚠️ Auto-adjusting PDP quantity from ${quantity} to ${allowedQuantity}`)
          
          // If there's already an existing item, update it; otherwise create new
          if (allItemsForProductVariant.length > 0) {
            const updatedCart = currentCart.map(item => {
              const normalizedItemVariant = item.selectedVariant || null
              const sameProduct = item.id === product.id
              const sameVariant = normalizedItemVariant === normalizedSelectedVariant
              
              if (sameProduct && sameVariant && item === allItemsForProductVariant[0]) {
                return { ...item, quantity: maxStock }
              }
              return item
            }).filter(Boolean)
            
            // Remove any duplicates
            const finalCart = updatedCart.filter((item, index) => {
              const normalizedItemVariant = item.selectedVariant || null
              const sameProduct = item.id === product.id
              const sameVariant = normalizedItemVariant === normalizedSelectedVariant
              
              if (sameProduct && sameVariant) {
                // Keep only the first occurrence
                const firstIndex = updatedCart.findIndex(i => {
                  const normalizedIVariant = i.selectedVariant || null
                  return i.id === product.id && normalizedIVariant === normalizedSelectedVariant
                })
                return index === firstIndex
              }
              return true
            })
            
            localStorage.setItem('cart', JSON.stringify(finalCart))
          } else {
            // Create new item with adjusted quantity
            const adjustedItem = { 
              ...product, 
              quantity: allowedQuantity,
              selectedVariant: normalizedSelectedVariant,
              variantImage: selectedVariant?.image || null,
              productType: product.productType || 'physical'
            }
            
            const updatedCart = [...currentCart, adjustedItem]
            localStorage.setItem('cart', JSON.stringify(updatedCart))
          }
          
          window.dispatchEvent(new CustomEvent('cartUpdated'))
          toast.success(`Actualizamos tu carrito. El máximo disponible para ${product.name} es ${maxStock}.`)
          router.push('/carrito')
        }
        return
      }
      
      // If there's already an existing item, consolidate quantities instead of creating duplicates
      if (allItemsForProductVariant.length > 0) {
        console.log('📦 Consolidating existing PDP cart item')
        // Update the first existing item and remove any duplicates
        const updatedCart = currentCart.map(item => {
          const normalizedItemVariant = item.selectedVariant || null
          const sameProduct = item.id === product.id
          const sameVariant = normalizedItemVariant === normalizedSelectedVariant
          
          if (sameProduct && sameVariant) {
            // Update the first match and mark others for removal
            if (item === allItemsForProductVariant[0]) {
              return { ...item, quantity: newTotalQuantity }
            } else {
              return null // Mark for removal
            }
          }
          return item
        }).filter(Boolean) // Remove nulls (duplicates)
        
        localStorage.setItem('cart', JSON.stringify(updatedCart))
      } else {
        console.log('📦 Adding new PDP cart item')
        // Add new item
        const newItem = { 
          ...product, 
          quantity: quantity,
          selectedVariant: normalizedSelectedVariant,
          variantImage: selectedVariant?.image || null,
          productType: product.productType || 'physical'
        }
        
        const updatedCart = [...currentCart, newItem]
        localStorage.setItem('cart', JSON.stringify(updatedCart))
      }
      
      window.dispatchEvent(new CustomEvent('cartUpdated'))
      
      // Show success message
      const variantText = selectedVariant ? ` (${selectedVariant})` : ''
      toast.success(`${product.name}${variantText} agregado al carrito`)
      
      // Navigate to cart page
      router.push('/carrito')
      
    } catch (error) {
      console.error('Error in buy now:', error)
      toast.error('Error al proceder con la compra')
    }
  }

  // Get available stock for current selection (centralized logic)
  const getAvailableStock = () => {
    if (isDigital) return 9999 // Digital products unlimited
    
    if (selectedVariant && product.variants) {
      const variant = product.variants.find(v => v.color === selectedVariant || v.name === selectedVariant)
      return variant ? parseInt(variant.stock || 0) : 0
    }
    
    return parseInt(product.totalStock || product.stock || 0)
  }

  const updateQuantity = (change) => {
    const currentStock = getAvailableStock()
    const newQuantity = quantity + change
    
    if (isDigital) {
      // Digital products always stay at 1
      setQuantity(1)
      return
    }
    
    if (newQuantity >= 1 && newQuantity <= currentStock) {
      setQuantity(newQuantity)
    } else if (newQuantity > currentStock) {
      // Keep at maximum available stock
      setQuantity(currentStock)
      if (currentStock > 0) {
        toast.info(`Máximo ${currentStock} unidades disponibles`)
      }
    } else if (newQuantity < 1) {
      // Keep at minimum of 1
      setQuantity(1)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto mb-4"></div>
          <p className="text-[#5C5C5C]">Cargando producto...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#647863] mb-4">{error}</h2>
          <Button onClick={() => router.back()} className="bg-[#647863] hover:bg-[#647863]/90">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver
          </Button>
        </div>
      </div>
    )
  }

  if (!product) return null

  const isService = product.productType === 'service'
  const isDigital = product.productType === 'digital'
  const images = product.images || []
  const currentImage = images[selectedImageIndex] || '/placeholder-product.jpg'

  return (
    <div className="min-h-screen bg-white">
      {/* Unified Global Header - Exact Match */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-[#647863]/20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            {/* Logo Section */}
            <div className="flex items-center space-x-3">
              <Link 
                href="/"
                className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
              >
                <img 
                  src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/c8icyhos_ChatGPT%20Image%2016%20ago%202025%2C%2015_43_07.png" 
                  alt="Creciendo Juntos - @ibardamom"
                  className="h-16 w-16 object-contain drop-shadow-md"
                />
              </Link>
            </div>
            
            {/* Navigation Menu */}
            <div className="hidden md:flex space-x-6">
              <Link href="/" className="text-[#5C5C5C] hover:text-[#647863] transition-colors font-nunito">
                Inicio
              </Link>
              <Link href="/?section=recetas" className="text-[#5C5C5C] hover:text-[#647863] transition-colors font-nunito">
                Recetas
              </Link>
              <Link href="/?section=tienda" className="text-[#5C5C5C] hover:text-[#647863] transition-colors font-nunito">
                Tienda
              </Link>
              <Link href="/?section=servicios" className="text-[#5C5C5C] hover:text-[#647863] transition-colors font-nunito">
                Servicios
              </Link>
              <Link href="/?section=planificador" className="text-[#5C5C5C] hover:text-[#647863] transition-colors font-nunito">
                Planificador
              </Link>
              <Link href="/?section=contacto" className="text-[#5C5C5C] hover:text-[#647863] transition-colors font-nunito">
                Contacto
              </Link>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={() => router.back()}
                className="text-[#647863] hover:bg-[#647863]/10"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver
              </Button>
              
              <Button 
                onClick={() => window.dispatchEvent(new CustomEvent('openCartDrawer'))}
                className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white rounded-full"
              >
                Descargar Ebook
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => router.push('/carrito')}
                className="border-[#647863] text-[#647863] hover:bg-[#647863]/10 relative"
              >
                <ShoppingCart className="h-4 w-4 mr-1" />
                Carrito
                <CartBadge />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Product Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden">
              <img 
                src={currentImage} 
                alt={product.name}
                className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
              />
            </div>
            
            {/* Thumbnail Images */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImageIndex === index 
                        ? 'border-[#647863] shadow-md' 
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

          {/* Right Column - Product Info */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex gap-2">
              {product.featured && (
                <span className="bg-yellow-100 text-yellow-800 border border-yellow-300 text-xs px-3 py-1 rounded-full font-medium">
                  Destacado
                </span>
              )}
              {product.popular && (
                <span className="bg-red-100 text-red-800 border border-red-300 text-xs px-3 py-1 rounded-full font-medium">
                  Popular
                </span>
              )}
              <span className={`text-xs px-3 py-1 rounded-full font-medium border ${
                isDigital ? 'bg-blue-100 text-blue-800 border-blue-300' :
                isService ? 'bg-green-100 text-green-800 border-green-300' :
                'bg-gray-100 text-gray-800 border-gray-300'
              }`}>
                {isDigital ? 'Digital' : isService ? 'Servicio' : 'Físico'}
              </span>
            </div>

            {/* Product Title */}
            <h1 className="text-3xl font-poppins font-bold text-[#647863] leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`h-5 w-5 ${
                      star <= Math.round(product.rating || 5) 
                        ? 'fill-[#E9A178] text-[#E9A178]' 
                        : 'fill-gray-200 text-gray-200'
                    }`} 
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-[#5C5C5C]">
                {parseFloat(product.rating || 5).toFixed(1)}
              </span>
              <span className="text-sm text-[#5C5C5C]">
                ({product.reviewCount || 0} reseñas)
              </span>
            </div>

            {/* Price */}
            <div className="text-4xl font-poppins font-bold text-[#647863]">
              ${product.price}
              <span className="text-lg font-normal text-[#5C5C5C] ml-2">USD</span>
            </div>

            {/* Service/Digital Info */}
            {isService && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
                {product.duration && (
                  <div className="text-sm text-green-700">
                    <strong>Duración:</strong> {product.duration}
                  </div>
                )}
                {product.idealFor && (
                  <div className="text-sm text-green-700">
                    <strong>Ideal para:</strong> {product.idealFor}
                  </div>
                )}
                {product.delivery && (
                  <div className="text-sm text-green-700">
                    <strong>Modalidad:</strong> {product.delivery}
                  </div>
                )}
              </div>
            )}

            {isDigital && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium text-blue-700">
                    Producto Digital
                  </span>
                </div>
                <div className="text-sm text-blue-700">
                  <strong>Descarga inmediata</strong> tras confirmar el pago
                </div>
                <div className="text-xs text-blue-600">
                  • Acceso de por vida • Sin envío físico • Descarga ilimitada
                </div>
              </div>
            )}

            {/* Variants - Only for Physical Products */}
            {product.variants && product.variants.length > 0 && !isDigital && !isService && (
              <div className="space-y-3">
                <h3 className="font-poppins font-semibold text-[#647863]">
                  Color
                </h3>
                
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant, index) => {
                    const hasStock = (variant.stock || 0) > 0
                    // Fixed selection logic - only one variant can be selected at a time
                    const isSelected = selectedVariant === variant
                    const variantName = variant.color || variant.name || `Opción ${index + 1}`
                    
                    return (
                      <button
                        key={`variant-${index}-${variantName}`}
                        onClick={() => {
                          if (hasStock) {
                            setSelectedVariant(variant)
                            // Change main image if variant has specific image or use index
                            if (variant.image) {
                              const variantImageIndex = product.images?.findIndex(img => img === variant.image)
                              if (variantImageIndex >= 0) {
                                setSelectedImageIndex(variantImageIndex)
                              }
                            } else if (product.images && product.images[index]) {
                              // Use image by index if no specific image
                              setSelectedImageIndex(index)
                            }
                          }
                        }}
                        disabled={!hasStock}
                        className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                          !hasStock 
                            ? 'cursor-not-allowed opacity-50 bg-gray-100 border-gray-300 text-gray-400'
                            : isSelected
                              ? 'bg-[#647863] text-white border-[#647863]'
                              : 'bg-white text-[#647863] border-gray-300 hover:border-[#647863] hover:bg-gray-50'
                        }`}
                      >
                        {hasStock ? variantName : `${variantName} (Agotado)`}
                      </button>
                    )
                  })}
                </div>
                
                {selectedVariant && (
                  <div className="text-sm text-[#5C5C5C]">
                    Seleccionado: <span className="font-medium text-[#647863]">
                      {selectedVariant.color || selectedVariant.name}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Quantity Selector with Stock Validation */}
            {!isService && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-[#5C5C5C] mb-3">
                  Cantidad
                </label>
                
                {isDigital ? (
                  /* Digital products: Fixed quantity display */
                  <div className="mb-4">
                    <div className="flex items-center border border-gray-300 rounded-lg bg-gray-50 px-4 py-3">
                      <span className="font-medium text-center text-gray-500 flex-1">
                        Cantidad: 1 (Producto Digital)
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mt-2">
                      Los productos digitales se entregan en cantidad fija
                    </div>
                  </div>
                ) : (
                  /* Physical products: Interactive quantity controls */
                  <div className="mb-4">
                    <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => updateQuantity(-1)}
                        disabled={quantity <= 1}
                        className="p-3 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="px-4 py-3 font-medium min-w-[3rem] text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(1)}
                        disabled={quantity >= getAvailableStock() || getAvailableStock() === 0}
                        className="p-3 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={quantity >= getAvailableStock() ? `Máximo ${getAvailableStock()} unidades disponibles` : 'Aumentar cantidad'}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-sm text-gray-600 mt-2">
                      {getAvailableStock() === 0 ? (
                        <span className="text-red-600 font-medium">Sin stock disponible</span>
                      ) : getAvailableStock() === 1 ? (
                        <span className="text-orange-600 font-medium">Solo queda 1 unidad</span>
                      ) : (
                        `Máximo ${getAvailableStock()} unidades disponibles`
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Validation Messages - Only for physical products with variants */}
            {!isDigital && !isService && product.variants && product.variants.length > 0 && !selectedVariant && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  Por favor selecciona una variante para continuar
                </p>
              </div>
            )}

            {/* Action Buttons with Centralized Stock Validation */}
            <div className="space-y-3 pt-4">
              <Button 
                onClick={handleBuyNow}
                disabled={
                  (!isService && getAvailableStock() === 0) ||
                  (!isDigital && !isService && product.variants && product.variants.length > 0 && !selectedVariant)
                }
                className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full py-4 text-lg font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
                size="lg"
              >
                {(() => {
                  if (!isService && getAvailableStock() === 0) return 'Agotado'
                  if (!isDigital && !isService && product.variants && product.variants.length > 0 && !selectedVariant) return 'Selecciona Variante'
                  return isService ? 'Agendar Ahora' : 'Comprar Ahora'
                })()}
              </Button>
              
              {!isService && (
                <Button 
                  onClick={handleAddToCart}
                  disabled={
                    getAvailableStock() === 0 || 
                    (!isDigital && !isService && product.variants && product.variants.length > 0 && !selectedVariant)
                  }
                  variant="outline"
                  className="w-full border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white rounded-full py-4 text-lg font-medium disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-400"
                  size="lg"
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {(() => {
                    if (getAvailableStock() === 0) return 'Sin Stock'
                    if (!isDigital && !isService && product.variants && product.variants.length > 0 && !selectedVariant) return 'Selecciona Variante'
                    return 'Agregar al Carrito'
                  })()}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Product Description */}
        <div className="mt-16 max-w-4xl">
          <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-6">
            Descripción
          </h2>
          <div className="prose prose-lg max-w-none">
            <div 
              className="text-[#5C5C5C] font-nunito leading-relaxed"
              dangerouslySetInnerHTML={{ __html: product.description || product.shortDescription || 'Sin descripción disponible' }}
            />
          </div>
        </div>

        {/* Features */}
        {product.features && product.features.length > 0 && (
          <div className="mt-16 max-w-4xl">
            <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-6">
              {isService ? 'Qué incluye:' : 'Características:'}
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {product.features.map((feature, index) => (
                <li key={index} className="flex items-start space-x-3">
                  <div className="w-5 h-5 bg-[#647863] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                  <span className="text-[#5C5C5C] font-nunito">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
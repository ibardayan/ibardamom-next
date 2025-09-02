'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Plus, Minus, Trash2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import Image from 'next/image'

// Cart Badge Component (same as in PDP)
const CartBadge = () => {
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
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

    updateCartCount()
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

export default function CartPage() {
  const router = useRouter()
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)

  // Helper function to get correct image based on priority (same as checkout)
  const getItemImage = (item) => {
    // Priority 1: lineItem.variant.image (if variant has specific image)
    if (item.variantImage && item.variantImage.trim() !== '') {
      return item.variantImage;
    }
    
    // Priority 2: lineItem.product.images[0] (product's featured image from images array)
    if (item.images && Array.isArray(item.images) && item.images.length > 0 && item.images[0].trim() !== '') {
      return item.images[0];
    }
    
    // Priority 2b: Fallback to item.image field (for backward compatibility)
    if (item.image && item.image.trim() !== '') {
      return item.image;
    }
    
    // Priority 3: Gray branded icon fallback (never text "Producto")
    // Use a clean, professional gray icon placeholder
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiByeD0iMTIiIGZpbGw9IiM5Q0EzQUYiLz4KPHN2ZyB4PSIyMCIgeT0iMjAiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxjaXJjbGUgY3g9IjIwIiBjeT0iMTYiIHI9IjQiIGZpbGw9IndoaXRlIi8+CjxyZWN0IHg9IjEwIiB5PSIyNCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjEyIiByeD0iMiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+Cjwvc3ZnPgo=';
  };

  // Helper function to generate proper alt text
  const getImageAltText = (item) => {
    const productTitle = item.name;
    const variantTitle = item.variant || '';
    return variantTitle ? `${productTitle} – ${variantTitle}` : productTitle;
  };

  // ===== INVENTORY CONTROL FUNCTIONS =====
  
  // Check if product is digital
  const isDigitalProduct = (item) => {
    return item.productType === 'digital' || 
           item.name?.toLowerCase().includes('ebook') ||
           item.category?.toLowerCase().includes('digital');
  };

  // Get available stock for a specific product/variant
  const getAvailableStock = (item) => {
    if (isDigitalProduct(item)) return 9999; // Digital products unlimited
    
    // For physical products, we need to fetch current stock from products API
    // For now, use fallback logic based on stored data
    if (item.variants && item.selectedVariant) {
      const variant = item.variants?.find(v => v.color === item.selectedVariant || v.name === item.selectedVariant);
      return variant ? parseInt(variant.stock || 0) : parseInt(item.totalStock || 0);
    }
    
    return parseInt(item.totalStock || item.stock || 0);
  };

  // Get maximum allowed quantity for cart item
  const getMaxQuantity = (item) => {
    if (isDigitalProduct(item)) return 1;
    return getAvailableStock(item);
  };

  useEffect(() => {
    loadCartItems()
  }, [])

  const loadCartItems = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]')
      setCartItems(cart)
    } catch (error) {
      console.error('Error loading cart:', error)
      setCartItems([])
    } finally {
      setLoading(false)
    }
  }

  const updateCartQuantity = (itemIndex, newQuantity) => {
    if (newQuantity < 1) {
      removeCartItem(itemIndex)
      return
    }

    const item = cartItems[itemIndex];
    
    // For digital products, always keep quantity = 1
    if (isDigitalProduct(item)) {
      if (newQuantity > 1) {
        toast.info("Los productos digitales tienen cantidad fija de 1.");
        return;
      }
    }

    // For physical products, validate against stock
    const maxStock = getAvailableStock(item);
    
    if (newQuantity > maxStock) {
      const variantName = item.selectedVariant || item.variant ? ` (${item.selectedVariant || item.variant})` : '';
      toast.error(`Solo quedan ${maxStock} unidades de ${item.name}${variantName}.`);
      
      // Auto-adjust to maximum available if stock > 0
      if (maxStock > 0 && maxStock !== item.quantity) {
        const updatedCart = [...cartItems];
        updatedCart[itemIndex].quantity = maxStock;
        
        setCartItems(updatedCart);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
        window.dispatchEvent(new CustomEvent('cartUpdated'));
        
        toast.success(`Actualizamos tu carrito. El máximo disponible para ${item.name} es ${maxStock}.`);
      }
      return;
    }

    // Update quantity normally
    const updatedCart = [...cartItems]
    updatedCart[itemIndex].quantity = newQuantity
    
    setCartItems(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    
    // Trigger cart update event for badge
    window.dispatchEvent(new CustomEvent('cartUpdated'))
    
    toast.success('Cantidad actualizada')
  }

  const removeCartItem = (itemIndex) => {
    console.log('🗑️ Removing cart item at index:', itemIndex);
    console.log('🛒 Cart before removal:', cartItems);
    
    const updatedCart = cartItems.filter((_, index) => index !== itemIndex)
    
    console.log('🛒 Cart after removal:', updatedCart);
    
    setCartItems(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    
    // Trigger cart update event for badge
    window.dispatchEvent(new CustomEvent('cartUpdated'))
    
    toast.success('Producto eliminado del carrito')
  }

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (parseFloat(item.price) * item.quantity)
    }, 0).toFixed(2)
  }

  const createProductSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('Tu carrito está vacío')
      return
    }
    router.push('/checkout')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto mb-4"></div>
          <p className="text-[#5C5C5C]">Cargando carrito...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header with Cart Badge */}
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
                onClick={() => router.push('/?section=tienda')}
                className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white rounded-full"
              >
                Seguir Comprando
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

      {/* Cart Content */}
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-poppins font-bold text-[#647863]">Tu carrito</h1>
          <Link 
            href="/?section=tienda" 
            className="text-[#647863] hover:text-[#647863]/80 font-medium underline"
          >
            Seguir comprando
          </Link>
        </div>

        {cartItems.length === 0 ? (
          /* Empty Cart State */
          <div className="text-center py-16">
            <ShoppingCart className="h-24 w-24 mx-auto text-gray-300 mb-6" />
            <h2 className="text-2xl font-poppins font-semibold text-[#647863] mb-4">
              Tu carrito está vacío
            </h2>
            <p className="text-[#5C5C5C] mb-8">
              Descubre nuestros productos y servicios para bebés
            </p>
            <Button 
              onClick={() => router.push('/?section=tienda')}
              className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full px-8"
            >
              Ir a la tienda
            </Button>
          </div>
        ) : (
          /* Cart Items */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item, index) => (
                <div key={`${item.id}-${item.variant || 'no-variant'}-${index}`} 
                     className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex gap-4">
                    {/* Product Image */}
                    <div className="flex-shrink-0">
                      <Link href={`/producto/${createProductSlug(item.name)}`}>
                        <div className="cart-thumb cursor-pointer hover:opacity-80 transition-opacity">
                          <img 
                            src={getItemImage(item)}
                            alt={getImageAltText(item)}
                          />
                        </div>
                      </Link>
                    </div>

                    {/* Product Info */}
                    <div className="flex-grow">
                      <Link 
                        href={`/producto/${createProductSlug(item.name)}`}
                        className="text-lg font-poppins font-semibold text-[#647863] hover:text-[#647863]/80 block mb-1"
                      >
                        {item.name}
                      </Link>
                      
                      {item.variant && (
                        <p className="text-sm text-[#5C5C5C] mb-3">
                          Color: {item.variant}
                        </p>
                      )}

                      {/* Quantity Controls with Stock Validation */}
                      <div className="flex items-center justify-between">
                        {isDigitalProduct(item) ? (
                          /* Digital products: Fixed quantity display */
                          <div className="flex items-center border border-gray-300 rounded-lg bg-gray-50">
                            <span className="px-4 py-2 font-medium text-center text-gray-500">
                              Cantidad: 1 (Producto Digital)
                            </span>
                          </div>
                        ) : (
                          /* Physical products: Interactive quantity controls */
                          <div className="flex items-center border border-gray-300 rounded-lg">
                            <button
                              onClick={() => updateCartQuantity(index, item.quantity - 1)}
                              className="p-2 hover:bg-gray-50 transition-colors"
                              title="Disminuir cantidad"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="px-4 py-2 font-medium min-w-[3rem] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQuantity(index, item.quantity + 1)}
                              disabled={item.quantity >= getMaxQuantity(item)}
                              className={`p-2 transition-colors ${
                                item.quantity >= getMaxQuantity(item)
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : 'hover:bg-gray-50'
                              }`}
                              title={
                                item.quantity >= getMaxQuantity(item)
                                  ? `Máximo ${getMaxQuantity(item)} unidades disponibles`
                                  : 'Aumentar cantidad'
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        )}

                        {/* Price and Remove */}
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-lg font-poppins font-semibold text-[#647863]">
                              ${(parseFloat(item.price) * item.quantity).toFixed(2)} USD
                            </p>
                            <p className="text-sm text-[#5C5C5C]">
                              ${parseFloat(item.price).toFixed(2)} c/u
                            </p>
                          </div>
                          
                          <button
                            onClick={() => removeCartItem(index)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="border border-gray-200 rounded-2xl p-6 sticky top-32">
                <h3 className="text-xl font-poppins font-semibold text-[#647863] mb-6">
                  Resumen del pedido
                </h3>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[#5C5C5C]">Subtotal</span>
                    <span className="font-medium">${calculateTotal()} USD</span>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span className="text-[#647863]">Total estimado</span>
                      <span className="text-[#647863]">${calculateTotal()} USD</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#5C5C5C] mb-6">
                  Impuestos, descuentos y envío calculados en la pantalla de pago.
                </p>

                <div className="space-y-3">
                  <Button 
                    onClick={handleCheckout}
                    className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full py-3 text-lg font-medium"
                    size="lg"
                  >
                    Pagar pedido
                  </Button>
                  
                  <Button 
                    onClick={handleCheckout}
                    className="w-full bg-[#FFC439] hover:bg-[#FFC439]/90 text-black rounded-full py-3 text-lg font-medium border border-[#FFC439]"
                    variant="outline"
                    size="lg"
                  >
                    Pagar con PayPal
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
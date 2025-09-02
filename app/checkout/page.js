'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, ShoppingCart, Clock, Copy, Check } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'

export default function CheckoutPage() {
  const router = useRouter()
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('paypal')
  const [copiedField, setCopiedField] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    province: 'Panamá',
    postalCode: '',
    country: 'Panamá'
  })

  // Helper function to get correct image based on priority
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
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTYiIGhlaWdodD0iNTYiIHZpZXdCb3g9IjAgMCA1NiA1NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iOCIgZmlsbD0iIzlDQTNBRiIvPgo8cGF0aCBkPSJNMjggMTZDMzAuMjA5MSAxNiAzMiAxNy43OTA5IDMyIDIwQzMyIDIyLjIwOTEgMzAuMjA5MSAyNCAyOCAyNEMyNS43OTA5IDI0IDI0IDIyLjIwOTEgMjQgMjBDMjQgMTcuNzkwOSAyNS43OTA5IDE2IDI4IDE2WiIgZmlsbD0id2hpdGUiLz4KPHN2ZyB4PSIxNCIgeT0iMjgiIHdpZHRoPSIyOCIgaGVpZ2h0PSIxMiI+CjxyZWN0IHdpZHRoPSIyOCIgaGVpZ2h0PSIxMiIgcng9IjIiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo8L3N2Zz4K';
  };

  // Helper function to generate proper alt text
  const getImageAltText = (item) => {
    const productTitle = item.name;
    const variantTitle = item.variant || '';
    return variantTitle ? `${productTitle} – ${variantTitle}` : productTitle;
  };

  useEffect(() => {
    loadCartItems()
    checkUserSession()
    
    // Listen for user login event
    const handleUserLogin = (event) => {
      const userData = event.detail
      loadUserData(userData)
      toast.success('Información cargada automáticamente')
    }

    window.addEventListener('userLoggedIn', handleUserLogin)

    return () => {
      window.removeEventListener('userLoggedIn', handleUserLogin)
    }
  }, [])

  const checkUserSession = () => {
    try {
      const session = localStorage.getItem('userSession')
      if (session) {
        const { isLoggedIn, userData } = JSON.parse(session)
        if (isLoggedIn && userData) {
          loadUserData(userData)
        }
      }
    } catch (error) {
      console.error('Error checking user session:', error)
    }
  }

  const loadUserData = (userData) => {
    setFormData(prev => ({
      ...prev,
      email: userData.email || prev.email,
      firstName: userData.firstName || prev.firstName,
      lastName: userData.lastName || prev.lastName,
      address: userData.address || prev.address,
      city: userData.city || prev.city,
      province: userData.province || prev.province,
      postalCode: userData.postalCode || prev.postalCode,
      phone: userData.phone || prev.phone
    }))
    setIsLoggedIn(true)
  }

  const loadCartItems = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]')
      setCartItems(cart)
    } catch (error) {
      console.error('Error loading cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const hasPhysicalProducts = () => {
    return cartItems.some(item => item.type !== 'digital' && item.type !== 'service')
  }

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0)
  }

  const calculateTaxes = () => {
    return calculateSubtotal() * 0.07 // 7% ITBMS
  }

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTaxes()
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      toast.success('Copiado al portapapeles')
      setTimeout(() => setCopiedField(''), 2000)
    } catch (error) {
      console.error('Error copying to clipboard:', error)
      toast.error('Error al copiar')
    }
  }

  const generateOrderId = () => {
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
  }

  const sendOrderEmail = async (orderData, paymentMethod) => {
    try {
      const emailData = {
        type: paymentMethod === 'yappy' ? 'yappy_instructions' : 'transfer_instructions',
        to: orderData.email,
        orderNumber: orderData.orderNumber,
        orderTotal: orderData.total,
        customerName: `${orderData.firstName} ${orderData.lastName}`,
        items: orderData.items
      }

      const response = await fetch('/data-api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(emailData)
      })

      if (!response.ok) {
        throw new Error('Failed to send email')
      }
    } catch (error) {
      console.error('Error sending email:', error)
    }
  }

  const handlePayPalSuccess = async (details) => {
    console.log('PayPal payment successful:', details)
    
    try {
      // Validate inventory before confirming the payment
      const orderData = {
        customerInfo: {
          name: details.payer?.name?.given_name + ' ' + details.payer?.name?.surname || 'Cliente',
          email: details.payer?.email_address || formData.email || 'no-email@example.com',
          phone: formData.phone || '',
          address: hasPhysicalProducts() ? formData.address : '',
          city: hasPhysicalProducts() ? formData.city : '',
          country: formData.country || 'Panamá'
        },
        items: cartItems,
        subtotal: calculateSubtotal().toFixed(2),
        tax: calculateTaxes().toFixed(2),
        total: calculateTotal().toFixed(2),
        totalCost: 0,
        currency: 'USD',
        paymentMethod: 'paypal',
        status: 'paid',
        paypalDetails: details,
        notes: `PayPal payment ID: ${details.id}`
      }

      // Create order with inventory validation
      const response = await fetch('/data-api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      })

      const responseData = await response.json()

      if (response.status === 409 && responseData.requiresAdjustment) {
        // Stock issues after payment - this is a critical scenario
        toast.error('Problema de inventario detectado después del pago. Contactaremos contigo para resolver.', { duration: 8000 })
        // Note: In a real scenario, you'd want to handle PayPal refund here
        console.error('Critical: Stock issues after PayPal payment', responseData)
      } else if (!response.ok) {
        toast.error('Error al procesar el pedido. Contacta soporte.', { duration: 8000 })
        console.error('Order creation failed after PayPal payment', responseData)
      } else {
        // Success - clear cart and redirect
        localStorage.removeItem('cart')
        window.dispatchEvent(new CustomEvent('cartUpdated'))
        
        const orderId = responseData.orderNumber || responseData.id || details.id
        router.push(`/gracias?order_id=${orderId}&status=paid&method=paypal`)
      }
      
    } catch (error) {
      console.error('Error processing PayPal success:', error)
      toast.error('Error al procesar el pago. Contacta soporte.')
      
      // Still redirect to avoid leaving user hanging
      router.push(`/gracias?order_id=${details.id}&status=paid&method=paypal`)
    }
  }

  const handlePayPalError = (error) => {
    console.error('PayPal payment failed:', error)
    toast.error('Error en el pago. Intenta nuevamente.')
  }

  const handleManualPayment = async (method) => {
    // Check if we have cart items
    if (!cartItems || cartItems.length === 0) {
      toast.error('Tu carrito está vacío')
      return
    }
    
    // Basic validation
    if (!formData.email) {
      toast.error('Por favor ingresa tu email')
      return
    }
    
    // For physical products, require shipping info
    if (hasPhysicalProducts() && (!formData.firstName || !formData.lastName)) {
      toast.error('Por favor completa tu nombre para productos físicos')
      return
    }

    if (hasPhysicalProducts() && (!formData.address || !formData.city)) {
      toast.error('Por favor completa la información de envío')
      return
    }

    try {
      // Prepare order data in the format expected by the existing API
      const orderData = {
        customerInfo: {
          name: `${formData.firstName || ''} ${formData.lastName || ''}`.trim() || formData.email,
          email: formData.email,
          phone: formData.phone || '',
          address: hasPhysicalProducts() ? formData.address : '',
          city: hasPhysicalProducts() ? formData.city : '',
          country: formData.country || 'Panamá'
        },
        items: cartItems,
        subtotal: calculateSubtotal().toFixed(2),
        tax: calculateTaxes().toFixed(2),
        total: calculateTotal().toFixed(2),
        totalCost: 0, // We don't track costs for now
        currency: 'USD',
        paymentMethod: method,
        notes: `Pago manual: ${method === 'yappy' ? 'Yappy' : 'Transferencia bancaria'}`
      }

      console.log('📦 Creating order with data:', orderData)

      // Save order to backend using the existing API structure
      const response = await fetch('/data-api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      })

      const responseData = await response.json()
      console.log('📦 Order API response:', responseData)

      // Handle inventory validation responses
      if (response.status === 409 && responseData.requiresAdjustment) {
        // Inventory adjustments required
        console.log('⚠️ Inventory adjustments required')
        
        // Show adjustment messages to user
        responseData.adjustmentMessages?.forEach(message => {
          toast.warning(message, { duration: 5000 })
        })
        
        // Update cart with adjusted items
        if (responseData.adjustedItems) {
          const adjustedCart = responseData.adjustedItems.map(item => {
            // Remove adjustment reason from items before storing
            const { adjustmentReason, ...cleanItem } = item
            return cleanItem
          })
          
          localStorage.setItem('cart', JSON.stringify(adjustedCart))
          window.dispatchEvent(new CustomEvent('cartUpdated'))
          
          // Reload cart items
          const updatedCartItems = JSON.parse(localStorage.getItem('cart') || '[]')
          setCartItems(updatedCartItems)
          
          toast.info('Tu carrito ha sido actualizado. Por favor, revisa los cambios y confirma tu pedido.', { duration: 6000 })
        }
        
        return // Stop processing, let user review the adjustments
      }

      if (!response.ok) {
        // Handle stock validation errors
        if (response.status === 400 && responseData.details) {
          // Show specific stock errors
          responseData.details.forEach(error => {
            toast.error(error, { duration: 5000 })
          })
          
          // If there are adjusted items available, offer them
          if (responseData.adjustedItems && responseData.adjustedItems.length > 0) {
            toast.info('Algunos productos están disponibles con cantidades ajustadas.', { duration: 6000 })
          }
        } else {
          toast.error(responseData.error || 'Error al crear la orden')
        }
        return
      }

      const orderId = responseData.orderNumber || responseData.id

      // Send instruction email (optional - don't fail if email fails)
      try {
        const emailData = {
          type: method === 'yappy' ? 'yappy_instructions' : 'transfer_instructions',
          to: formData.email,
          orderNumber: orderId,
          orderTotal: calculateTotal().toFixed(2),
          customerName: `${formData.firstName || ''} ${formData.lastName || ''}`.trim() || formData.email,
          items: cartItems
        }
        
        await fetch('/data-api/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(emailData)
        })
        console.log('✅ Instruction email sent')
      } catch (emailError) {
        console.error('⚠️ Email sending failed (continuing anyway):', emailError)
      }

      // Clear cart
      localStorage.removeItem('cart')
      window.dispatchEvent(new CustomEvent('cartUpdated'))

      // Show success message
      toast.success('Pedido creado exitosamente')

      // Redirect to thank you page
      router.push(`/gracias?order_id=${orderId}&status=pending&method=${method}`)
      
    } catch (error) {
      console.error('❌ Error creating order:', error)
      toast.error(`Error al procesar el pedido: ${error.message}`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto mb-4"></div>
          <p className="text-[#5C5C5C] font-nunito">Cargando checkout...</p>
        </div>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        {/* Header */}
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Button 
                variant="ghost" 
                onClick={() => router.back()}
                className="text-gray-600"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver
              </Button>
              <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
                <img 
                  src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/c8icyhos_ChatGPT%20Image%2016%20ago%202025%2C%2015_43_07.png" 
                  alt="Creciendo Juntos - @ibardamom"
                  className="h-12 w-12 object-contain"
                />
              </Link>
              <div className="w-20"></div>
            </div>
          </div>
        </nav>

        {/* Empty Cart */}
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <ShoppingCart className="h-24 w-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-4">Tu carrito está vacío</h2>
          <p className="text-[#5C5C5C] font-nunito mb-8">Agrega productos para proceder con el checkout</p>
          <Link href="/?section=tienda">
            <Button className="bg-[#647863] hover:bg-[#647863]/90 text-white font-poppins">
              Ver Productos
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <PayPalScriptProvider 
      options={{ 
        "client-id": process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "AQxc4BvPm9-8E4NSDrNnzjiYCN6BT2MIF_63eakWVzaCPp_OkPp1LU3vj3D0ZnKymgDKE_0MKi0pb-ej",
        currency: "USD"
      }}
    >
      <div className="min-h-screen bg-white">
        {/* Header with Logo */}
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Button 
                variant="ghost" 
                onClick={() => router.back()}
                className="text-gray-600"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver
              </Button>
              <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
                <img 
                  src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/c8icyhos_ChatGPT%20Image%2016%20ago%202025%2C%2015_43_07.png" 
                  alt="Creciendo Juntos - @ibardamom"
                  className="h-12 w-12 object-contain"
                />
              </Link>
              <div className="w-20"></div>
            </div>
          </div>
        </nav>

        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Forms */}
            <div className="space-y-6">
              {/* Page Expires Notice */}
              <div className="text-center text-sm text-gray-600 font-nunito">
                Página expira
                <div className="flex items-center justify-center mt-1">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>en 10 minutos</span>
                </div>
              </div>

              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-poppins font-semibold text-[#647863]">Contacto</CardTitle>
                    {isLoggedIn && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-nunito">
                        Sesión activa
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Input
                      type="email"
                      placeholder="Email o número de teléfono móvil"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full font-nunito"
                      disabled={isLoggedIn}
                    />
                    {isLoggedIn && (
                      <p className="text-xs text-green-600 mt-1 font-nunito">
                        Información cargada automáticamente
                      </p>
                    )}
                  </div>
                  {!isLoggedIn && (
                    <div className="text-right">
                      <Link href="/login" className="text-sm text-blue-600 hover:underline font-nunito">
                        Iniciar sesión
                      </Link>
                    </div>
                  )}
                  {isLoggedIn && (
                    <div className="text-right">
                      <button 
                        onClick={() => {
                          localStorage.removeItem('userSession')
                          setIsLoggedIn(false)
                          setFormData({
                            email: '',
                            phone: '',
                            firstName: '',
                            lastName: '',
                            address: '',
                            apartment: '',
                            city: '',
                            province: 'Panamá',
                            postalCode: '',
                            country: 'Panamá'
                          })
                          toast.success('Sesión cerrada')
                        }}
                        className="text-sm text-red-600 hover:underline font-nunito"
                      >
                        Cerrar sesión
                      </button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Shipping Information - Only for Physical Products */}
              {hasPhysicalProducts() && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg font-poppins font-semibold text-[#647863]">Entrega</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                        <SelectTrigger className="font-nunito">
                          <SelectValue placeholder="País / Región" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Panamá">Panamá</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        placeholder="Nombre (opcional)"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="font-nunito"
                      />
                      <Input
                        placeholder="Apellidos"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="font-nunito"
                      />
                    </div>

                    <Input
                      placeholder="Dirección"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="font-nunito"
                    />

                    <Input
                      placeholder="Casa, apartamento, etc. (opcional)"
                      value={formData.apartment}
                      onChange={(e) => handleInputChange('apartment', e.target.value)}
                      className="font-nunito"
                    />

                    <div className="grid grid-cols-3 gap-4">
                      <Input
                        placeholder="Código postal (op...)"
                        value={formData.postalCode}
                        onChange={(e) => handleInputChange('postalCode', e.target.value)}
                        className="font-nunito"
                      />
                      <Input
                        placeholder="Ciudad"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        className="font-nunito"
                      />
                      <Select value={formData.province} onValueChange={(value) => handleInputChange('province', value)}>
                        <SelectTrigger className="font-nunito">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Panamá">Panamá</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="text-sm text-gray-600 font-nunito">
                      <label className="flex items-center">
                        <input type="checkbox" className="mr-2" />
                        Guardar mi información y consultar más rápidamente la próxima vez
                      </label>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Shipping Methods - Only for Physical Products */}
              {hasPhysicalProducts() && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg font-poppins font-semibold text-[#647863]">Métodos de envío</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="border border-[#647863] bg-green-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <input 
                            type="radio" 
                            name="shipping" 
                            className="mr-3 text-[#647863] focus:ring-[#647863]" 
                            defaultChecked 
                          />
                          <span className="font-nunito">Standard</span>
                        </div>
                        <span className="font-poppins font-semibold text-[#647863]">GRATIS</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Payment Methods */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-poppins font-semibold text-[#647863]">Pago</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600 font-nunito">
                    Todas las transacciones son seguras y están encriptadas.
                  </p>
                  
                  {/* PayPal Option */}
                  <div className={`border rounded-lg p-4 ${selectedPaymentMethod === 'paypal' ? 'border-[#647863] bg-green-50' : 'border-gray-300'}`}>
                    <div className="flex items-center">
                      <input 
                        type="radio" 
                        name="payment" 
                        value="paypal"
                        className="mr-3 text-[#647863] focus:ring-[#647863]" 
                        checked={selectedPaymentMethod === 'paypal'}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      />
                      <span className="font-nunito font-medium">PayPal</span>
                    </div>
                    {selectedPaymentMethod === 'paypal' && (
                      <div className="mt-3">
                        <p className="text-xs text-gray-500 font-nunito mb-4">
                          Después de hacer clic en Pagar con PayPal, te redirigiremos a PayPal para completar tu pago de forma segura.
                        </p>
                        <PayPalButtons
                          style={{ 
                            layout: "vertical",
                            color: "gold",
                            shape: "rect",
                            label: "pay"
                          }}
                          createOrder={(data, actions) => {
                            return actions.order.create({
                              purchase_units: [{
                                amount: {
                                  value: calculateTotal().toFixed(2)
                                }
                              }]
                            })
                          }}
                          onApprove={(data, actions) => {
                            return actions.order.capture().then((details) => {
                              handlePayPalSuccess(details)
                            })
                          }}
                          onError={handlePayPalError}
                        />
                      </div>
                    )}
                  </div>

                  {/* Yappy Option */}
                  <div className={`border rounded-lg p-4 ${selectedPaymentMethod === 'yappy' ? 'border-[#647863] bg-green-50' : 'border-gray-300'}`}>
                    <div className="flex items-center">
                      <input 
                        type="radio" 
                        name="payment" 
                        value="yappy"
                        className="mr-3 text-[#647863] focus:ring-[#647863]" 
                        checked={selectedPaymentMethod === 'yappy'}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      />
                      <span className="font-nunito font-medium">Yappy</span>
                    </div>
                    {selectedPaymentMethod === 'yappy' && (
                      <div className="mt-3 space-y-2">
                        <div className="bg-white rounded p-3 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-nunito">
                              <strong>Yappy:</strong> 6676-1798
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard('6676-1798', 'yappy')}
                              className="text-xs"
                            >
                              {copiedField === 'yappy' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                              {copiedField === 'yappy' ? 'Copiado' : 'Copiar'}
                            </Button>
                          </div>
                          <p className="text-xs text-gray-500 mt-1 font-nunito">
                            Titular: Ingrith Marisabel Bardayan Rojas
                          </p>
                        </div>
                        <Button
                          onClick={() => handleManualPayment('yappy')}
                          className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white font-poppins"
                        >
                          He realizado el pago
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Transfer Option */}
                  <div className={`border rounded-lg p-4 ${selectedPaymentMethod === 'transfer' ? 'border-[#647863] bg-green-50' : 'border-gray-300'}`}>
                    <div className="flex items-center">
                      <input 
                        type="radio" 
                        name="payment" 
                        value="transfer"
                        className="mr-3 text-[#647863] focus:ring-[#647863]" 
                        checked={selectedPaymentMethod === 'transfer'}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      />
                      <span className="font-nunito font-medium">Transferencia bancaria</span>
                    </div>
                    {selectedPaymentMethod === 'transfer' && (
                      <div className="mt-3 space-y-3">
                        <div className="bg-white rounded p-3 text-sm space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-nunito"><strong>Banco:</strong> Banco General</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard('Banco General', 'banco')}
                              className="text-xs"
                            >
                              {copiedField === 'banco' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            </Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-nunito"><strong>Titular:</strong> INGRITH MARISABEL BARDAYAN ROJAS</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard('INGRITH MARISABEL BARDAYAN ROJAS', 'titular')}
                              className="text-xs"
                            >
                              {copiedField === 'titular' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            </Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-nunito"><strong>Tipo:</strong> Ahorros</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard('Ahorros', 'tipo')}
                              className="text-xs"
                            >
                              {copiedField === 'tipo' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            </Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-nunito"><strong>Cuenta:</strong> 0472975551600</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard('0472975551600', 'cuenta')}
                              className="text-xs"
                            >
                              {copiedField === 'cuenta' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            </Button>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleManualPayment('transfer')}
                          className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white font-poppins"
                        >
                          Confirmar pedido
                        </Button>
                      </div>
                    )}
                  </div>

                </CardContent>
              </Card>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:sticky lg:top-8 lg:h-fit">
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {cartItems.map((item, index) => (
                      <div key={index} className="flex items-center space-x-4">
                        <div className="relative thumb">
                          <img 
                            src={getItemImage(item)}
                            alt={getImageAltText(item)}
                            loading={index === 0 ? "eager" : "lazy"}
                          />
                          
                          {/* Quantity badge */}
                          {item.quantity > 1 && (
                            <div className="absolute -top-1 -right-1 bg-gray-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
                              {item.quantity}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-poppins font-medium text-sm truncate">{item.name}</h4>
                          {item.variant && (
                            <p className="text-xs text-gray-500 font-nunito truncate">{item.variant}</p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-poppins font-semibold">${(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}

                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between text-sm font-nunito">
                        <span>Subtotal • {cartItems.reduce((sum, item) => sum + item.quantity, 0)} artículos</span>
                        <span>${calculateSubtotal().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-nunito">
                        <span>Envío</span>
                        <span>GRATIS</span>
                      </div>
                      <div className="flex justify-between text-sm font-nunito">
                        <span>Impuestos estimados</span>
                        <span>${calculateTaxes().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-poppins font-semibold text-lg border-t pt-2 text-[#647863]">
                        <span>Total</span>
                        <span>
                          <span className="text-sm font-nunito font-normal">USD</span> ${calculateTotal().toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </PayPalScriptProvider>
  )
}
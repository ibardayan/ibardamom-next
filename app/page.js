'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { PayPalScriptProvider } from '@paypal/react-paypal-js'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { toast } from 'sonner'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { Heart, Search, Filter, Clock, Users, ChefHat, Baby, BookOpen, ShoppingCart, Star, Download, Share2, CheckCircle, ArrowRight, Phone, Mail, Instagram, Calendar, MessageCircle, FileText, Plus, X, Check, Printer, ShoppingBag, CalendarDays, Copy, Save, Edit3, Trash2, User, UserPlus, Eye, EyeOff, Lock, LogOut, Settings, CheckCircle2, AlertTriangle, ChevronRight, GripVertical } from 'lucide-react'

// Shopify Components (solo productos y servicios - blog interno)
// import ShopifyBlogEmbeds from '@/components/ShopifyBlogEmbeds' // DESACTIVADO - usando blog interno
import ShopifyEmbeds from '@/components/ShopifyEmbeds'

// Drag & Drop imports (SOLUCIÓN COMPLETA)
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
  rectIntersection,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core'

import ProductCard from '@/components/ProductCard'
import Cart from '@/components/Cart'
import PayPalButton from '@/components/PayPalButton'
import ShareModal from '@/components/ShareModal'
import ProductDetailModal from '@/components/ProductDetailModal'
import { AuthProvider, useAuth } from '@/lib/AuthContext'
import AuthModal from '@/components/AuthModal'
import AdminPanel from '@/components/AdminPanel'
import HeroCarousel from '@/components/HeroCarousel'
import { ShopifyCollection, ShopifyProductEmbed, ShopifyServicesCollection } from '@/components/ShopifyEmbeds'
import useShopifyMode from '@/hooks/useShopifyMode'

const Navigation = ({ activeSection, setActiveSection, cartItemsCount, onToggleCart, onOpenAuth, onOpenAdmin, isShopifyMode }) => {
  const { user, isAuthenticated, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  const navItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'sobre-mi', label: 'Sobre mí' },
    { id: 'recetas', label: 'Recetas' },
    { id: 'planificador', label: 'Planificador' },
    { id: 'tienda', label: 'Tienda' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'blog', label: 'Blog' },
    { id: 'contacto', label: 'Contacto' }
  ]

  const handleLogout = () => {
    logout()
  }

  const handleMobileNavClick = (sectionId) => {
    setActiveSection(sectionId)
    setMobileMenuOpen(false) // Cerrar menú después de navegar
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-[#647863]/20">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleMobileNavClick('inicio')}
              className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
            >
              <img 
                src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/c8icyhos_ChatGPT%20Image%2016%20ago%202025%2C%2015_43_07.png" 
                alt="Creciendo Juntos - @ibardamom"
                className="h-12 w-12 sm:h-16 sm:w-16 object-contain drop-shadow-md"
              />
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`font-nunito transition-colors ${
                  activeSection === item.id 
                    ? 'text-[#647863] font-semibold' 
                    : 'text-[#5C5C5C] hover:text-[#647863]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right side buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-[#647863]/10 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6 text-[#647863]" />
              ) : (
                <div className="flex flex-col space-y-1">
                  <div className="w-6 h-0.5 bg-[#647863]"></div>
                  <div className="w-6 h-0.5 bg-[#647863]"></div>
                  <div className="w-6 h-0.5 bg-[#647863]"></div>
                </div>
              )}
            </button>

            {/* Carrito - Solo mostrar en modo Emergent */}
            {!isShopifyMode && (
              <Button 
                onClick={onToggleCart}
                variant="ghost" 
                className="relative hidden sm:flex"
                title="Mi Carrito"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartItemsCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-[#E9A178] text-white text-xs">
                    {cartItemsCount}
                  </Badge>
                )}
              </Button>
            )}
            
            {/* Auth Section - Desktop */}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center space-x-2">
                <span className="text-sm font-nunito text-[#647863] hidden lg:block">
                  Hola, {user?.name?.split(' ')[0]}
                </span>
                
                {/* Admin Panel Button - Only show for admin/editor */}
                {(user?.role === 'admin' || user?.role === 'editor') && (
                  <Button 
                    onClick={onOpenAdmin}
                    variant="outline"
                    size="sm"
                    className="border-[#647863] text-[#647863] hover:bg-[#647863] hover:text-white"
                  >
                    <Settings className="h-4 w-4 mr-1" />
                    <span className="hidden lg:inline">Admin</span>
                  </Button>
                )}
                
                <Button 
                  onClick={handleLogout}
                  variant="ghost"
                  size="sm"
                  className="text-[#647863] hover:bg-[#647863]/10"
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  <span className="hidden lg:inline">Salir</span>
                </Button>
              </div>
            ) : (
              <Button 
                onClick={onOpenAuth}
                variant="ghost"
                size="sm"
                className="text-[#647863] hover:bg-[#647863]/10 hidden sm:flex"
              >
                <User className="h-4 w-4 mr-1" />
                <span className="hidden lg:inline">Entrar</span>
              </Button>
            )}
            
            {/* CTA Button */}
            <Button 
              onClick={() => {
                if (isShopifyMode) {
                  setActiveSection('tienda')
                } else {
                  window.location.href = '/producto/ebook-alimentacion-complementaria'
                }
                setMobileMenuOpen(false)
              }}
              className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white rounded-full text-sm px-3 sm:px-8"
              size="sm"
            >
              <span className="hidden sm:inline">Descargar Ebook</span>
              <span className="sm:hidden">Ebook</span>
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 bg-white rounded-lg shadow-lg border border-[#647863]/20 overflow-hidden">
            <div className="py-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleMobileNavClick(item.id)}
                  className={`w-full text-left px-4 py-3 font-nunito transition-colors ${
                    activeSection === item.id 
                      ? 'bg-[#647863]/10 text-[#647863] font-semibold border-r-4 border-[#647863]' 
                      : 'text-[#5C5C5C] hover:bg-[#647863]/5 hover:text-[#647863]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              
              {/* Mobile Cart Button */}
              {!isShopifyMode && (
                <button
                  onClick={() => {
                    onToggleCart()
                    setMobileMenuOpen(false)
                  }}
                  className="w-full text-left px-4 py-3 font-nunito text-[#5C5C5C] hover:bg-[#647863]/5 hover:text-[#647863] flex items-center"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Mi Carrito
                  {cartItemsCount > 0 && (
                    <Badge className="ml-2 bg-[#E9A178] text-white text-xs">
                      {cartItemsCount}
                    </Badge>
                  )}
                </button>
              )}

              {/* Mobile Auth Section */}
              <div className="border-t border-[#647863]/10 pt-2 mt-2">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 text-sm text-[#647863] font-nunito">
                      Hola, {user?.name?.split(' ')[0]}
                    </div>
                    
                    {/* Admin Panel Button - Mobile */}
                    {(user?.role === 'admin' || user?.role === 'editor') && (
                      <button
                        onClick={() => {
                          onOpenAdmin()
                          setMobileMenuOpen(false)
                        }}
                        className="w-full text-left px-4 py-3 font-nunito text-[#647863] hover:bg-[#647863]/5 flex items-center"
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        Panel Admin
                      </button>
                    )}
                    
                    <button
                      onClick={() => {
                        handleLogout()
                        setMobileMenuOpen(false)
                      }}
                      className="w-full text-left px-4 py-3 font-nunito text-[#647863] hover:bg-[#647863]/5 flex items-center"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Cerrar Sesión
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      onOpenAuth()
                      setMobileMenuOpen(false)
                    }}
                    className="w-full text-left px-4 py-3 font-nunito text-[#647863] hover:bg-[#647863]/5 flex items-center"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Iniciar Sesión
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

// HeroSection replaced with HeroCarousel component
// Original HeroSection is now managed through carousel slides in AdminPanel

const DynamicBanner = ({ onNavigate }) => {
  return (
    <div className="bg-gradient-to-r from-[#647863] to-[#E9A178] py-4 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="animate-pulse bg-white/10 rounded-lg p-4 flex items-center justify-center">
          <div className="animate-bounce flex items-center space-x-4 text-white">
            <Calendar className="h-6 w-6" />
            <span className="font-poppins font-semibold text-lg">
              ✨ Descubre el planificador semanal ✨
            </span>
            <Button 
              size="sm"
              onClick={() => onNavigate('planificador')}
              className="bg-white text-[#647863] hover:bg-white/90 rounded-full px-4 ml-4"
            >
              Ver ahora
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

const QuickAccess = ({ onNavigate }) => {
  const features = [
    {
      icon: ChefHat,
      title: "Recetas para tu bebé",
      description: "Recetas adaptadas para iniciar la alimentación complementaria.",
      color: "#647863",
      section: "recetas"
    },
    {
      icon: ShoppingCart,
      title: "Tienda",
      description: "Ebooks, guías y utensilios especializados",
      color: "#E9A178",
      section: "tienda"
    },
    {
      icon: BookOpen,
      title: "Blog",
      description: "Tips y consejos para la maternidad consciente",
      color: "#647863",
      section: "blog"
    }
  ]

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="group hover:shadow-lg transition-all duration-300 border-none bg-white rounded-2xl cursor-pointer"
              onClick={() => onNavigate(feature.section)}
            >
              <CardContent className="p-8 text-center">
                <div className="mb-6 flex justify-center">
                  <div className={`p-4 rounded-full`} style={{ backgroundColor: `${feature.color}20` }}>
                    <feature.icon className="h-8 w-8" style={{ color: feature.color }} />
                  </div>
                </div>
                <h3 className="text-xl font-poppins font-bold text-[#647863] mb-3">{feature.title}</h3>
                <p className="text-[#5C5C5C] font-nunito mb-6">{feature.description}</p>
                <Button variant="outline" className="rounded-full group-hover:bg-[#647863] group-hover:text-white">
                  Explorar
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

const StoreSection = ({ cart, onAddToCart, onBuyNow, onRemoveFromCart, onUpdateQuantity, onOpenDetail }) => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('Loading products...')
        const response = await fetch('/data-api/products')
        console.log('Products API response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('Products loaded successfully:', data.length, data)
          
          // PHASE 1: Sort products by sortOrder (ascending), then by name
          const sortedProducts = data.sort((a, b) => {
            // First sort by sortOrder (lowest first)
            const orderA = a.sortOrder || 0
            const orderB = b.sortOrder || 0
            if (orderA !== orderB) {
              return orderA - orderB
            }
            // If same sortOrder, sort alphabetically by name
            return (a.name || '').localeCompare(b.name || '')
          })
          
          setProducts(sortedProducts)
        } else {
          throw new Error(`API returned status ${response.status}`)
        }
      } catch (error) {
        console.error('Error loading products:', error)
        setError(error.message)
        
        // Retry logic - attempt up to 3 times with increasing delay
        if (retryCount < 3) {
          const delay = (retryCount + 1) * 1000 // 1s, 2s, 3s
          console.log(`Retrying products API in ${delay}ms (attempt ${retryCount + 1}/3)`)
          setTimeout(() => {
            setRetryCount(prev => prev + 1)
            loadProducts()
          }, delay)
        }
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [retryCount])

  const getCartItem = (productId) => {
    return cart.find(item => item.id === productId)
  }

  if (loading && products.length === 0) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
              Tienda
            </h2>
            <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
              Recursos digitales y productos para acompañarte en cada paso de la alimentación complementaria
            </p>
          </div>
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto"></div>
            <p className="mt-4 text-[#5C5C5C] font-nunito">Cargando productos...</p>
            {retryCount > 0 && (
              <p className="text-sm text-[#E9A178] mt-2">Intento {retryCount + 1}/3</p>
            )}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            Tienda
          </h2>
          <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
            Recursos digitales y productos para acompañarte en cada paso de la alimentación complementaria
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map(product => {
              const cartItem = getCartItem(product.id)
              return (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  onAddToCart={onAddToCart}
                  onBuyNow={onBuyNow}
                  onOpenDetail={onOpenDetail}
                  inCart={!!cartItem}
                  cartQuantity={cartItem?.quantity || 0}
                />
              )
            })}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-[#E9A178] mx-auto mb-4" />
            <h3 className="text-xl font-poppins font-bold text-[#647863] mb-2">
              Productos temporalmente no disponibles
            </h3>
            <p className="text-[#5C5C5C] font-nunito mb-4">
              Estamos trabajando para solucionarlo. Por favor, inténtalo de nuevo.
            </p>
            <Button 
              onClick={() => {
                setRetryCount(0)
                setError(null)
              }}
              className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full"
            >
              Reintentar
            </Button>
          </div>
        ) : (
          <div className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-[#647863]/30 mx-auto mb-4" />
            <h3 className="text-xl font-poppins font-bold text-[#647863] mb-2">
              Próximamente
            </h3>
            <p className="text-[#5C5C5C] font-nunito">
              Estamos preparando productos increíbles para ti
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

const ServicesSection = ({ onBuyNow, onOpenDetail }) => {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('Loading services...')
        const response = await fetch('/data-api/services')
        console.log('Services API response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('Services loaded successfully:', data.length)
          setServices(data)
        } else {
          throw new Error(`API returned status ${response.status}`)
        }
      } catch (error) {
        console.error('Error loading services:', error)
        setError(error.message)
        
        // Retry logic - attempt up to 3 times with increasing delay
        if (retryCount < 3) {
          const delay = (retryCount + 1) * 1000 // 1s, 2s, 3s
          console.log(`Retrying services API in ${delay}ms (attempt ${retryCount + 1}/3)`)
          setTimeout(() => {
            setRetryCount(prev => prev + 1)
            loadServices()
          }, delay)
        }
      } finally {
        setLoading(false)
      }
    }

    loadServices()
  }, [retryCount])

  if (loading && services.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-br from-[#F8F5F1] to-[#647863]/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
              Servicios de Asesoría
            </h2>
            <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
              Acompañamiento personalizado para que vivas la alimentación complementaria con confianza
            </p>
          </div>
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto"></div>
            <p className="mt-4 text-[#5C5C5C] font-nunito">Cargando servicios...</p>
            {retryCount > 0 && (
              <p className="text-sm text-[#E9A178] mt-2">Intento {retryCount + 1}/3</p>
            )}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-gradient-to-br from-[#F8F5F1] to-[#647863]/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            Servicios de Asesoría
          </h2>
          <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
            Acompañamiento personalizado para que vivas la alimentación complementaria con confianza
          </p>
        </div>

        {services.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map(service => (
              <ProductCard 
                key={service.id} 
                product={service}
                onBuyNow={onBuyNow}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <MessageCircle className="h-16 w-16 text-[#E9A178] mx-auto mb-4" />
            <h3 className="text-xl font-poppins font-bold text-[#647863] mb-2">
              Servicios temporalmente no disponibles
            </h3>
            <p className="text-[#5C5C5C] font-nunito mb-4">
              Estamos trabajando para solucionarlo. Por favor, inténtalo de nuevo.
            </p>
            <Button 
              onClick={() => {
                setRetryCount(0)
                setError(null)
              }}
              className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full"
            >
              Reintentar
            </Button>
          </div>
        ) : (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-[#647863]/30 mx-auto mb-4" />
            <h3 className="text-xl font-poppins font-bold text-[#647863] mb-2">
              Próximamente
            </h3>
            <p className="text-[#5C5C5C] font-nunito">
              Estamos preparando servicios increíbles para ti
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

const AboutSection = ({ onNavigate }) => {
  return (
    <section className="py-16 bg-gradient-to-br from-[#647863]/5 to-[#E9A178]/5">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-6">
              Soy Ingrith Bardayán, mamá de Gian Felipe y Gian Lucca
            </h2>
            <div className="space-y-6 font-nunito text-[#5C5C5C] leading-relaxed">
              <p>
                Mercadóloga de profesión y apasionada por la maternidad consciente.
              </p>
              <p>
                Cuando me convertí en mamá, descubrí un mundo nuevo lleno de retos y aprendizajes. Como muchas, pasé por dudas, miedos y la búsqueda constante de lo mejor para mis hijos. En ese camino encontré en la alimentación complementaria no solo una manera de nutrirlos, sino también una forma de fortalecer el vínculo más especial: el de la mesa compartida.
              </p>
              <p>
                Hoy combino mi experiencia como mamá con mi formación profesional en Alimentación Complementaria certificada por <strong>CELACMA</strong> para acompañar a otras familias que inician este hermoso proceso.
              </p>
              <p>
                Mi propósito con <strong>@ibardamom</strong> es crear un espacio real y cercano donde encuentres información confiable, recetas prácticas y recursos que te ayuden a vivir esta etapa con más confianza y menos estrés.
              </p>
              <p className="italic">
                Porque la maternidad no viene con manual, pero sí con comunidad. Y aquí estamos para crecer juntas: tú, tu bebé y yo contigo.
              </p>
              <p className="text-right font-semibold text-[#647863] mt-8">
                Con cariño,<br/>
                Ingrith
              </p>
            </div>
            <Button 
              onClick={() => onNavigate('tienda')}
              className="mt-8 bg-[#E9A178] hover:bg-[#E9A178]/90 text-white rounded-full px-8"
            >
              Descarga mi ebook
            </Button>
          </div>
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <img 
                src="https://customer-assets.emergentagent.com/job_ibardamom-app/artifacts/fvfp8cap_IMG_0991.png"
                alt="Ingrith con su hijo"
                className="rounded-2xl shadow-lg"
              />
              <img 
                src="https://customer-assets.emergentagent.com/job_ibardamom-app/artifacts/9uj0i543_IMG_1029.png"
                alt="Momento de alimentación"
                className="rounded-2xl shadow-lg mt-8"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-2xl shadow-lg">
              <div className="text-center">
                <p className="text-2xl font-poppins font-bold text-[#647863]">50+</p>
                <p className="text-sm text-[#5C5C5C] font-nunito">Familias acompañadas</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Function to handle both HTML and markdown content (moved outside component for performance)
  const formatBlogContent = (content) => {
    if (!content) return '';
    
    // First, remove all emojis from content using comprehensive Unicode ranges
    let cleanContent = content
      // Remove emoji characters (comprehensive Unicode ranges)
      .replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1F018}-\u{1F270}]/gu, '')
      // Remove additional emoji ranges
      .replace(/[\u{23E9}-\u{23EC}]|[\u{23F0}]|[\u{23F3}]|[\u{25FD}-\u{25FE}]|[\u{2614}-\u{2615}]|[\u{2648}-\u{2653}]|[\u{267F}]|[\u{2693}]|[\u{26A1}]|[\u{26AA}-\u{26AB}]|[\u{26BD}-\u{26BE}]|[\u{26C4}-\u{26C5}]|[\u{26CE}]|[\u{26D4}]|[\u{26EA}]|[\u{26F2}-\u{26F3}]|[\u{26F5}]|[\u{26FA}]|[\u{26FD}]|[\u{2705}]|[\u{270A}-\u{270B}]|[\u{2728}]|[\u{274C}]|[\u{274E}]|[\u{2753}-\u{2755}]|[\u{2757}]|[\u{2795}-\u{2797}]|[\u{27B0}]|[\u{27BF}]|[\u{2B1B}-\u{2B1C}]|[\u{2B50}]|[\u{2B55}]/gu, '')
      // Remove common emoji symbols
      .replace(/[💛✨📸🗓️🎉⭐💾🏠❌⚠️📝]/g, '')
      // Clean up multiple spaces and line breaks left by emoji removal
      .replace(/\s+/g, ' ')
      .trim();
    
    // Check if content already has structured classes (from new editor)
    const hasStructuredClasses = /class="(h2-underline|callout (tip|important|avoid|info))"/g.test(cleanContent);
    
    if (hasStructuredClasses) {
      // Content already has proper CSS classes, return as-is
      console.log('Content has structured CSS classes, preserving as-is');
      return cleanContent;
    }
    
    // Legacy content processing - convert old formats to new CSS classes
    console.log('Processing legacy content and converting to CSS classes');
    
    // Check if content has HTML wrapper but contains markdown inside
    const hasHTMLWrapper = cleanContent.startsWith('<p>') && cleanContent.endsWith('</p>');
    const hasMarkdownInside = /##\s|###\s|\*\*[^*]+\*\*|\*\s+[^*]/.test(cleanContent);
    
    if (hasHTMLWrapper && hasMarkdownInside) {
      // Content is HTML-wrapped but contains markdown - need to extract and process the inner content
      const innerContent = cleanContent.replace(/^<p>|<\/p>$/g, '');
      cleanContent = innerContent;
    }
    
    // Now check if remaining content is pure HTML (after potential unwrapping)
    const isHTML = /<[^>]+>/.test(cleanContent) && !hasMarkdownInside;
    
    if (isHTML && !hasMarkdownInside) {
      // Content is already HTML, preserve and add CSS classes where possible
      let formatted = cleanContent
        // Convert existing h2 tags to use h2-underline class
        .replace(/<h2([^>]*)>/g, '<h2$1 class="h2-underline">')
        // Add styling to existing h1 tags
        .replace(/<h1([^>]*)>/g, '<h1$1>')
        // Add styling to existing h3 tags (will get styled by post-body CSS)
        .replace(/<h3([^>]*)>/g, '<h3$1>')
        // Add styling to existing p tags
        .replace(/<p([^>]*)>/g, '<p$1>')
        // Add styling to existing ul tags
        .replace(/<ul([^>]*)>/g, '<ul$1>')
        // Add styling to existing ol tags
        .replace(/<ol([^>]*)>/g, '<ol$1>')
        // Add styling to existing li tags
        .replace(/<li([^>]*)>/g, '<li$1>')
        // Add styling to existing strong/b tags
        .replace(/<(strong|b)([^>]*)>/g, '<$1$2>')
        // Add responsive styling to existing img tags
        .replace(/<img([^>]*?)>/g, '<img$1>')
        // Add styling to existing a tags (links)
        .replace(/<a([^>]*)>/g, '<a$1>');
      
      return formatted;
    } else {
      // Content is markdown or mixed content, convert to HTML with CSS classes
      let formatted = cleanContent
        // First, normalize spacing around headers to ensure they work
        .replace(/\s+(##\s+)/g, '\n\n$1')  // Add line breaks before ##
        .replace(/\s+(###\s+)/g, '\n\n$1') // Add line breaks before ###
        .replace(/(##[^#\n]+)/g, '$1\n\n')  // Add line breaks after ##
        .replace(/(###[^#\n]+)/g, '$1\n\n') // Add line breaks after ###
        // Convert markdown images ![alt](url) to HTML img tags
        .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">')
        // Convert markdown links [text](url) to HTML a tags
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
        // Convert ### headers to h3 FIRST (to avoid ## matching ###)
        .replace(/^###\s+(.+?)$/gm, '<h3>$1</h3>')
        // Convert ## headers to h2 with CSS class AFTER h3
        .replace(/^##\s+(.+?)$/gm, '<h2 class="h2-underline">$1</h2>')
        // Convert **bold** text (non-greedy match)
        .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
        // Convert *italic* text (but not list bullets)
        .replace(/\*([^*\n]+?)\*/g, '<em>$1</em>')
        // Convert bullet points to proper list items (handle both * and - bullets)
        .replace(/^\*\s+(.+)$/gm, '<li>$1</li>')
        .replace(/^-\s+(.+)$/gm, '<li>$1</li>')
        // Convert numbered lists
        .replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>')
        // Wrap consecutive list items in ul tags
        .replace(/(<li>.+?<\/li>(?:\s*<li>.+?<\/li>)*)/g, '<ul>$1</ul>')
        // Split into paragraphs and headers
        .split(/\n\s*\n+/)
        .map(chunk => {
          chunk = chunk.trim();
          if (!chunk) return '';
          
          // If it's already an HTML element, return as-is
          if (chunk.startsWith('<h') || chunk.startsWith('<ul') || chunk.startsWith('<img')) {
            return chunk;
          }
          
          // Otherwise wrap in paragraph
          return '<p>' + chunk + '</p>';
        })
        .filter(chunk => chunk.trim())
        .join('\n\n');
      
      // Clean up any remaining issues
      formatted = formatted
        // Remove empty paragraphs
        .replace(/<p>\s*<\/p>/g, '')
        // Fix spacing
        .replace(/\n+/g, '\n');
      
      return formatted;
    }
  }

  const BlogSection = () => {
    // DESACTIVAMOS SHOPIFY PARA EL BLOG - siempre usar blog interno
    // const { isShopifyMode } = useShopifyMode() // Hook desactivado para blog
    const [blogPosts, setBlogPosts] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [selectedPost, setSelectedPost] = useState(null)
    const [showAllPosts, setShowAllPosts] = useState(false)
    
    // SIEMPRE USAR BLOG INTERNO - Shopify desactivado para blog
    // if (isShopifyMode) {
    //   return (
    //     <section className="py-16 bg-gray-50">
    //       <div className="container mx-auto px-4">
    //         <ShopifyBlogEmbeds />
    //       </div>
    //     </section>
    //   )
    // }

  useEffect(() => {
    const loadBlogPosts = async () => {
      try {
        setLoading(true)
        const response = await fetch('/data-api/blog')
        if (response.ok) {
          const data = await response.json()
          if (data.success && data.posts) {
            setBlogPosts(data.posts)
          } else {
            console.log('API response format unexpected:', data)
            setBlogPosts([])
          }
        } else {
          // Fallback to local posts if API fails
          const fallbackPosts = [
            {
              id: 1,
              title: "¿Cuándo empezar con BLW? Señales que tu bebé está listo",
              excerpt: "Conoce las señales de desarrollo que indican que tu bebé está preparado para comenzar la alimentación complementaria.",
              featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/qq3q9tqs_IMG_1029.HEIC",
              category: "BLW",
              createdAt: "2024-12-15",
              author: "Ingrith Bardayan"
            },
            {
              id: 2,
              title: "Primeros alimentos: lista completa por edades",
              excerpt: "Una guía detallada de qué alimentos introducir en cada etapa del desarrollo de tu bebé.",
              featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/prfe1i56_IMG_1043.HEIC",
              category: "Nutrición",
              createdAt: "2024-12-10",
              author: "Ingrith Bardayan"
            },
            {
              id: 3,
              title: "Manejo del atragantamiento: técnicas de seguridad",
              excerpt: "Todo lo que necesitas saber para manejar situaciones de emergencia durante las comidas.",
              featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/830c3ybb_IMG_1018.HEIC",
              category: "Seguridad",
              createdAt: "2024-12-05",
              author: "Ingrith Bardayan"
            },
            {
              id: 4,
              title: "10 recetas fáciles para comenzar con BLW",
              excerpt: "Recetas sencillas y nutritivas perfectas para los primeros días de alimentación complementaria.",
              featuredImage: "https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/uw4r3efg_IMG_1067.HEIC",
              category: "Recetas",
              createdAt: "2024-12-01",
              author: "Ingrith Bardayan"
            }
          ]
          setBlogPosts(fallbackPosts)
        }
      } catch (error) {
        console.error('Error loading blog posts:', error)
        // Use fallback data
        setBlogPosts([])
      } finally {
        setLoading(false)
      }
    }

    loadBlogPosts()
  }, [])

  const categories = ['all', ...new Set(blogPosts.map(post => post.category))]
  
  const filteredPosts = blogPosts.filter(post => 
    selectedCategory === 'all' || post.category === selectedCategory
  )

  // Show only first 3 posts by default, unless showAllPosts is true
  const displayedPosts = showAllPosts ? filteredPosts : filteredPosts.slice(0, 3)

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (selectedPost) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <Button 
            onClick={() => setSelectedPost(null)}
            variant="ghost"
            className="mb-8 text-[#647863] hover:bg-[#647863]/10"
          >
            ← Volver al blog
          </Button>
          
          <article className="max-w-4xl mx-auto">
            <header className="mb-8">
              <div className="mb-4">
                <Badge className={`mr-2 ${
                  selectedPost.category === 'BLW' ? 'bg-[#647863]' :
                  selectedPost.category === 'Nutrición' ? 'bg-[#E9A178]' :
                  selectedPost.category === 'Seguridad' ? 'bg-red-500' :
                  'bg-blue-500'
                } text-white`}>
                  {selectedPost.category}
                </Badge>
                <span className="text-[#5C5C5C] text-sm">
                  {formatDate(selectedPost.createdAt)}
                </span>
              </div>
              
              <h1 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
                {selectedPost.title}
              </h1>
              
              <p className="text-xl text-[#5C5C5C] font-nunito leading-relaxed mb-6">
                {selectedPost.excerpt}
              </p>
              
              <div className="flex items-center space-x-3 mb-8">
                <img 
                  src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/ceqnht7f_Screenshot%202025-06-29%20at%2011.24.29%E2%80%AFAM.png"
                  alt="Ingrith Bardayan"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-medium text-[#647863]">{selectedPost.author}</p>
                  <p className="text-sm text-[#5C5C5C]">Asesora en Alimentación Complementaria</p>
                </div>
              </div>
              
              {selectedPost.featuredImage && (
                <img 
                  src={selectedPost.featuredImage}
                  alt={selectedPost.title}
                  className="w-full h-[40rem] rounded-2xl mb-8 object-cover"
                  style={{
                    objectPosition: selectedPost.featuredImage && (selectedPost.featuredImage.includes('Maya') || selectedPost.featuredImage.includes('Aaila') || selectedPost.featuredImage.includes('IMG_1029') || selectedPost.featuredImage.includes('Readiness') || selectedPost.featuredImage.includes('Sweet-Potato'))
                      ? '50% 40%'  // Para niñas/bebés: mostrar más contexto corporal para ver postura y desarrollo
                      : 'center'   // Para otras imágenes: centrado normal
                  }}
                />
              )}
            </header>
            
            <div className="prose prose-lg max-w-none font-nunito">
              <div className="text-[#5C5C5C] leading-relaxed space-y-6">
                {selectedPost.content ? (
                  <article className="post-body" dangerouslySetInnerHTML={{ __html: formatBlogContent(selectedPost.content) }} />
                ) : (
                  <>
                    <p>
                      Este es el contenido completo del artículo "{selectedPost.title}". 
                      Aquí encontrarás información detallada y práctica sobre el tema.
                    </p>
                    <p>
                      Como asesora en alimentación complementaria, mi objetivo es brindarte 
                      herramientas prácticas y basadas en evidencia para acompañarte en 
                      esta hermosa etapa de la maternidad.
                    </p>
                    <p>
                      Si tienes dudas específicas sobre este tema, no dudes en contactarme 
                      para una asesoría personalizada.
                    </p>
                  </>
                )}
              </div>
            </div>
            
            <div className="border-t pt-8 mt-8">
              <div className="bg-[#F8F5F1] rounded-2xl p-6">
                <h3 className="text-xl font-poppins font-bold text-[#647863] mb-4">
                  ¿Te gustó este artículo?
                </h3>
                <p className="text-[#5C5C5C] font-nunito mb-4">
                  Si quieres profundizar más en este tema o necesitas asesoría personalizada, 
                  estoy aquí para ayudarte.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    onClick={() => {
                      // Navigate to services section
                      setSelectedPost(null) // Close blog article
                      // Use a slight delay to ensure state update
                      setTimeout(() => {
                        window.dispatchEvent(new CustomEvent('navigateToServices'))
                      }, 100)
                    }}
                    className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full"
                  >
                    Agenda una Asesoría
                  </Button>
                  <Button 
                    onClick={() => {
                      if (isShopifyMode) {
                        // En modo Shopify: redirigir a la sección tienda que muestra widgets de Shopify
                        setActiveSection('tienda')
                      } else {
                        // En modo Emergent: ir a la página específica del ebook
                        window.location.href = '/producto/ebook-alimentacion-complementaria'
                      }
                    }}
                    variant="outline" 
                    className="border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white rounded-full"
                  >
                    Descargar Ebook
                  </Button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            Blog y Recursos
          </h2>
          <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
            Tips, consejos y experiencias para acompañarte en la maternidad consciente
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex justify-center mb-8">
          <div className="bg-[#F8F5F1] rounded-full p-2 flex space-x-2">
            {categories.map(category => (
              <Button
                key={category}
                onClick={() => setSelectedCategory(category)}
                variant={selectedCategory === category ? "default" : "ghost"}
                className={`rounded-full ${
                  selectedCategory === category 
                    ? 'bg-[#647863] text-white' 
                    : 'text-[#5C5C5C] hover:bg-white hover:text-[#647863]'
                }`}
              >
                {category === 'all' ? 'Todos' : category}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto"></div>
            <p className="mt-4 text-[#5C5C5C] font-nunito">Cargando artículos...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedPosts.map(post => (
              <Card 
                key={post.id} 
                className="group hover:shadow-lg transition-all duration-300 border-none bg-white rounded-2xl overflow-hidden cursor-pointer"
                onClick={() => setSelectedPost(post)}
              >
                <div className="relative">
                  <img 
                    src={post.featuredImage} 
                    alt={post.title}
                    className="w-full h-56 group-hover:scale-105 transition-transform duration-300 object-cover"
                    style={{
                      objectPosition: post.featuredImage && (post.featuredImage.includes('Maya') || post.featuredImage.includes('Aaila') || post.featuredImage.includes('IMG_1029') || post.featuredImage.includes('Readiness') || post.featuredImage.includes('Sweet-Potato'))
                        ? '50% 40%'  // Para niñas/bebés: mostrar más contexto corporal para ver la actividad/postura
                        : 'center'   // Para otras imágenes: centrado normal
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className={`${
                      post.category === 'BLW' ? 'bg-[#647863]' :
                      post.category === 'Nutrición' ? 'bg-[#E9A178]' :
                      post.category === 'Seguridad' ? 'bg-red-500' :
                      'bg-blue-500'
                    } text-white`}>
                      {post.category}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-poppins font-bold text-[#647863] mb-2 text-lg line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-[#5C5C5C] font-nunito text-sm mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-sm text-[#5C5C5C]">
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      <img 
                        src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/ceqnht7f_Screenshot%202025-06-29%20at%2011.24.29%E2%80%AFAM.png"
                        alt="Ingrith"
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs text-[#5C5C5C]">{post.author}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-[#647863] hover:bg-[#647863] hover:text-white rounded-full p-2"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {displayedPosts.length === 0 && !loading && (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-[#647863]/30 mx-auto mb-4" />
            <h3 className="text-xl font-poppins font-bold text-[#647863] mb-2">
              No hay artículos en esta categoría
            </h3>
            <p className="text-[#5C5C5C] font-nunito">
              Prueba seleccionando otra categoría
            </p>
          </div>
        )}

        <div className="text-center mt-12">
          <Button 
            onClick={() => setShowAllPosts(!showAllPosts)}
            variant="outline" 
            className="border-[#647863] text-[#647863] hover:bg-[#647863] hover:text-white rounded-full px-8"
          >
            {showAllPosts ? 'Ver menos artículos' : 'Ver todos los artículos'}
          </Button>
        </div>
      </div>
    </section>
  )
}

const FAQSection = () => {
  const faqs = [
    {
      question: "¿Desde qué edad puedo empezar la alimentación complementaria con mi bebé?",
      answer: "La alimentación complementaria debe iniciar a partir de los 6 meses, siempre y cuando tu bebé muestre las señales de que está listo: se sienta con apoyo, muestra interés por la comida y tiene buen control de cabeza y cuello."
    },
    {
      question: "¿Cuál es la diferencia entre BLW y BLISS?",
      answer: "BLW (Baby-Led Weaning) es un método en el que el bebé explora los alimentos en trozos desde el inicio. BLISS es una adaptación del BLW que hace énfasis en asegurar alimentos altos en hierro, energía y seguridad. Mi enfoque es principalmente BLW, aunque puedo aclarar las diferencias en mis asesorías."
    },
    {
      question: "¿Puedo dar las recetas de tu página/ebook a bebés menores de 6 meses?",
      answer: "No. Antes de los 6 meses la leche materna o fórmula es el único alimento que tu bebé necesita. Las recetas están diseñadas para bebés a partir de los 6 meses."
    },
    {
      question: "¿Qué incluye la Asesoría Virtual?",
      answer: "Incluye una sesión personalizada de 60 minutos conmigo, acceso a mi ebook como base, resolución de todas tus dudas, y recomendaciones adaptadas a tu bebé y tu familia."
    },
    {
      question: "¿Qué diferencia hay entre la Asesoría Virtual y el Plan Gold?",
      answer: "La Asesoría Virtual es una sesión única. El Plan Gold es un acompañamiento de 9 semanas con menús personalizados, seguimiento cercano por WhatsApp y recursos adicionales para que no te sientas sola en este proceso."
    },
    {
      question: "¿Cómo puedo pagar?",
      answer: "Acepto pagos con tarjeta y PayPal directamente desde mi página web."
    },
    {
      question: "¿Dónde recibo el ebook una vez comprado?",
      answer: "Al finalizar tu compra recibirás un correo automático con el enlace de descarga. Revisa tu bandeja de entrada y también tu carpeta de spam o promociones."
    },
    {
      question: "¿Y si tengo dudas después de comprar el ebook?",
      answer: "Puedes agendar una asesoría virtual conmigo en la sección de Servicios. Será un placer acompañarte de forma más personalizada."
    },
    {
      question: "¿Las recetas son aptas también para niños más grandes?",
      answer: "¡Sí! Muchas recetas pueden adaptarse para toda la familia, incluyendo niños pequeños y adultos, solo ajustando porciones o condimentos."
    },
    {
      question: "¿Ofreces asesoría si no estoy en Panamá?",
      answer: "Sí. Todas mis asesorías son virtuales, por lo que puedes reservar desde cualquier parte del mundo."
    }
  ]

  const [openFAQ, setOpenFAQ] = useState(null)

  return (
    <section className="py-16 bg-gradient-to-br from-[#F8F5F1] to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            Preguntas Frecuentes
          </h2>
          <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
            Resuelve tus dudas más comunes sobre alimentación complementaria y BLW
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <button
                onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                className="w-full text-left p-6 flex items-center justify-between hover:bg-[#F8F5F1] transition-colors"
              >
                <h3 className="font-poppins font-semibold text-[#647863] text-lg pr-4">
                  {faq.question}
                </h3>
                <div className="flex-shrink-0">
                  {openFAQ === index ? (
                    <div className="w-6 h-6 bg-[#647863] text-white rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold">−</span>
                    </div>
                  ) : (
                    <div className="w-6 h-6 bg-[#E9A178] text-white rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold">+</span>
                    </div>
                  )}
                </div>
              </button>
              
              {openFAQ === index && (
                <div className="px-6 pb-6">
                  <div className="pt-4 border-t border-[#F8F5F1]">
                    <p className="font-nunito text-[#5C5C5C] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-[#5C5C5C] font-nunito mb-4">
            ¿Tienes más preguntas?
          </p>
          <Button 
            className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full px-8"
            size="lg"
          >
            Agenda una Asesoría
          </Button>
        </div>
      </div>
    </section>
  )
}

const ContactSection = () => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [submitStatus, setSubmitStatus] = useState('')
  const [subscribeStatus, setSubscribeStatus] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [newsletterErrorMessage, setNewsletterErrorMessage] = useState('')
  const [orders, setOrders] = useState([])

  // Function to check if user has Gold Plan (specific to ContactSection)
  const hasGoldPlan = () => {
    if (!user || !orders || orders.length === 0) return false
    
    // Check if user has purchased any Gold Plan or high-value service
    return orders.some(order => 
      order.customerInfo?.email === user.email &&
      order.paymentStatus === 'paid' &&
      (
        order.items?.some(item => 
          item.name?.toLowerCase().includes('gold') ||
          item.name?.toLowerCase().includes('premium') ||
          item.name?.toLowerCase().includes('asesoría personalizada') ||
          item.price >= 50 // Consider high-value services as Gold
        )
      )
    )
  }

  // Load user orders when user changes (specific to ContactSection)
  useEffect(() => {
    const loadUserOrders = async () => {
      if (!user) {
        setOrders([])
        return
      }

      try {
        const response = await fetch('/data-api/orders')
        if (response.ok) {
          const allOrders = await response.json()
          // Filter orders for current user
          const userOrders = allOrders.filter(order => 
            order.customerInfo?.email === user.email
          )
          setOrders(userOrders)
        }
      } catch (error) {
        console.error('Error loading user orders:', error)
        setOrders([])
      }
    }

    loadUserOrders()
  }, [user])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('')
    
    // DEBUG: Log form data before sending
    console.log('🔍 [Contact Form] Submitting data:', formData);
    console.log('🔍 [Contact Form] Form validation:', {
      name: formData.name?.trim().length > 0,
      email: formData.email?.includes('@'),
      message: formData.message?.trim().length >= 10
    });
    
    try {
      console.log('🚀 [Contact Form] Sending request to /data-api/contact...');
      
      const response = await fetch('/data-api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })
      
      console.log('📡 [Contact Form] Response status:', response.status);
      console.log('📡 [Contact Form] Response headers:', Object.fromEntries(response.headers.entries()));
      
      const data = await response.json()
      console.log('📄 [Contact Form] Response data:', data);
      
      if (data.success) {
        console.log('✅ [Contact Form] Success! Setting success status.');
        setSubmitStatus('success')
        setFormData({ name: '', email: '', message: '' })
        // Auto-hide success message after 5 seconds
        setTimeout(() => setSubmitStatus(''), 5000)
      } else {
        console.error('❌ [Contact Form] Server returned error:', data.message)
        setSubmitStatus('error')
        setErrorMessage(data.message || 'Error al enviar el mensaje. Inténtalo de nuevo.')
        // Auto-hide error message after 5 seconds
        setTimeout(() => {
          setSubmitStatus('')
          setErrorMessage('')
        }, 5000)
      }
    } catch (error) {
      console.error('Contact form submission error:', error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault()
    setIsSubscribing(true)
    setSubscribeStatus('')
    setNewsletterErrorMessage('')
    
    console.log('🔍 [Newsletter] Submitting email:', newsletterEmail);
    console.log('🔍 [Newsletter] Email validation:', {
      hasEmail: !!newsletterEmail,
      emailFormat: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail),
      emailLength: newsletterEmail.length
    });
    
    try {
      console.log('🚀 [Newsletter] Sending request to /data-api/newsletter...');
      
      const response = await fetch('/data-api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: newsletterEmail })
      })
      
      console.log('📡 [Newsletter] Response status:', response.status);
      
      const data = await response.json()
      console.log('📄 [Newsletter] Response data:', data);
      
      if (data.success) {
        console.log('✅ [Newsletter] Success! Setting success status.');
        setSubscribeStatus('success')
        setNewsletterEmail('')
        setNewsletterErrorMessage('')
      } else {
        console.error('❌ [Newsletter] Server returned error:', data.message)
        setSubscribeStatus('error')
        setNewsletterErrorMessage(data.message || 'Error al suscribirse. Inténtalo de nuevo.')
      }
    } catch (error) {
      console.error('❌ [Newsletter] Network/parsing error:', error)
      setSubscribeStatus('error')
    } finally {
      setIsSubscribing(false)
    }
  }

  return (
    <section className="py-16 bg-[#F8F5F1]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            ¿Tienes preguntas?
          </h2>
          <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
            Estoy aquí para acompañarte. Ponte en contacto conmigo
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <Card className="border-none bg-white rounded-2xl p-8">
            <CardHeader>
              <CardTitle className="text-2xl font-poppins font-bold text-[#647863]">
                Envíame un mensaje
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Nombre completo
                  </label>
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="rounded-full"
                    placeholder="Tu nombre"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Email
                  </label>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="rounded-full"
                    placeholder="tu@email.com"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Mensaje
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={4}
                    className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#647863] focus:border-transparent ${
                      formData.message.length > 0 && formData.message.length < 10 
                        ? 'border-red-300 bg-red-50' 
                        : 'border-gray-200'
                    }`}
                    placeholder="Cuéntame en qué puedo ayudarte... (mínimo 10 caracteres)"
                    required
                  />
                  <div className="flex justify-between items-center mt-2">
                    <span className={`text-xs ${
                      formData.message.length > 0 && formData.message.length < 10 
                        ? 'text-red-500' 
                        : formData.message.length >= 10
                        ? 'text-green-600'
                        : 'text-transparent'
                    }`}>
                      {formData.message.length > 0 && formData.message.length < 10 
                        ? `Necesitas ${10 - formData.message.length} caracteres más`
                        : formData.message.length >= 10
                        ? '✓ Mensaje válido'
                        : ''
                      }
                    </span>
                    <span className="text-xs text-gray-400">
                      {formData.message.length}/500
                    </span>
                  </div>
                </div>
                
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full"
                  size="lg"
                >
                  {isSubmitting ? 'Enviando...' : 'Enviar mensaje'}
                </Button>
                
                {submitStatus === 'success' && (
                  <div className="text-center p-3 bg-green-100 text-green-700 rounded-lg">
                    ¡Mensaje enviado correctamente! Te responderé pronto.
                  </div>
                )}
                
                {submitStatus === 'error' && (
                  <div className="text-center p-3 bg-red-100 text-red-700 rounded-lg">
                    {errorMessage || 'Error al enviar el mensaje. Inténtalo de nuevo.'}
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-6">
              <h3 className="text-xl font-poppins font-bold text-[#647863] mb-4">
                Otras formas de contacto
              </h3>
              
              <div className="space-y-4">
                <button 
                  className="flex items-center space-x-4 w-full text-left hover:bg-gray-50 p-3 rounded-lg transition-colors"
                  onClick={() => window.open('mailto:hola@ibardamom.com', '_blank')}
                >
                  <div className="bg-[#E9A178] p-3 rounded-full">
                    <Mail className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-[#647863]">Email</p>
                    <p className="text-[#5C5C5C] text-sm">hola@ibardamom.com</p>
                  </div>
                </button>
                
                <button 
                  className="flex items-center space-x-4 w-full text-left hover:bg-gray-50 p-3 rounded-lg transition-colors"
                  onClick={() => window.open('https://instagram.com/ibardamom', '_blank')}
                >
                  <div className="bg-[#E9A178] p-3 rounded-full">
                    <Instagram className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-[#647863]">Instagram</p>
                    <p className="text-[#5C5C5C] text-sm">@ibardamom</p>
                  </div>
                </button>
                
                {/* WhatsApp contact - clickeable only for Gold Plan clients */}
                {user && hasGoldPlan() ? (
                  <button 
                    className="flex items-center space-x-4 w-full text-left hover:bg-gray-50 p-3 rounded-lg transition-colors"
                    onClick={() => window.open('https://wa.me/50766761798', '_blank')}
                  >
                    <div className="bg-[#E9A178] p-3 rounded-full">
                      <MessageCircle className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-[#647863]">WhatsApp</p>
                      <p className="text-[#5C5C5C] text-sm">+(507) 6676-1798</p>
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center space-x-4 w-full p-3 rounded-lg opacity-60">
                    <div className="bg-[#E9A178] p-3 rounded-full">
                      <MessageCircle className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-[#647863]">WhatsApp</p>
                      <p className="text-[#5C5C5C] text-sm">
                        {user ? 
                          'Disponible para clientes del Plan Gold' :
                          'Disponible para clientes del Plan Gold'
                        }
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6">
              <h3 className="text-xl font-poppins font-bold text-[#647863] mb-4">
                Horarios de atención
              </h3>
              <div className="space-y-2 text-[#5C5C5C]">
                <p><strong>Lunes a Viernes:</strong> 9:00 AM - 6:00 PM</p>
                <p><strong>Sábados:</strong> 10:00 AM - 2:00 PM</p>
                <p><strong>Domingos:</strong> Solo emergencias</p>
                <p className="text-sm mt-4 text-[#E9A178]">
                  *Tiempo de respuesta promedio: 24 horas
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="bg-gradient-to-r from-[#647863] to-[#647863]/90 rounded-3xl p-8 text-center text-white">
          <div className="max-w-2xl mx-auto">
            <h3 className="text-3xl font-poppins font-bold mb-4">
              Suscríbete a mi Newsletter
            </h3>
            <p className="text-xl mb-8 opacity-90">
              Recibe tips semanales, recetas exclusivas y contenido sobre alimentación complementaria directo en tu email
            </p>
            
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="tu@email.com"
                className="flex-1 rounded-full border-white/20 bg-white/10 text-white placeholder:text-white/70"
                required
              />
              <Button 
                type="submit"
                disabled={isSubscribing}
                className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white rounded-full px-8"
              >
                {isSubscribing ? 'Suscribiendo...' : 'Suscribirme'}
              </Button>
            </form>
            
            {subscribeStatus === 'success' && (
              <div className="mt-4 p-3 bg-green-500/20 text-green-100 rounded-lg">
                ¡Gracias por suscribirte! Revisa tu email para confirmar.
              </div>
            )}
            
            {subscribeStatus === 'error' && (
              <div className="mt-4 p-3 bg-red-500/20 text-red-100 rounded-lg">
                {newsletterErrorMessage || 'Error al suscribirse. Inténtalo de nuevo.'}
              </div>
            )}
            
            <p className="text-sm mt-4 opacity-70">
              Puedes darte de baja en cualquier momento. No compartimos tu información.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

const RecipeCard = ({ recipe, onFavoriteToggle, onRecipeClick, onShare, onDownload }) => {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-none bg-white rounded-2xl overflow-hidden cursor-pointer">
      <div className="relative" onClick={() => onRecipeClick(recipe)}>
        <img 
          src={recipe.image} 
          alt={recipe.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <button 
          onClick={(e) => {
            e.stopPropagation()
            onFavoriteToggle(recipe.id)
          }}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white transition-colors"
        >
          <Heart 
            className={`h-5 w-5 ${recipe.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
          />
        </button>
        <div className="absolute bottom-4 left-4">
          <Badge className="bg-[#647863] text-white">
            {recipe.category}
          </Badge>
        </div>
      </div>
      <CardContent className="p-6" onClick={() => onRecipeClick(recipe)}>
        <h3 className="font-poppins font-bold text-[#647863] mb-2 text-lg">{recipe.title}</h3>
        <p className="text-[#5C5C5C] font-nunito text-sm mb-4 line-clamp-2">{recipe.description}</p>
        <div className="flex items-center justify-between text-sm text-[#5C5C5C]">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{recipe.time}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="h-4 w-4" />
              <span>{recipe.portions}</span>
            </div>
          </div>
          <Badge variant="outline" className="border-[#E9A178] text-[#E9A178]">
            {recipe.ageGroup}
          </Badge>
        </div>
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{recipe.rating}</span>
          </div>
          <div className="flex space-x-2">
            <Button 
              size="sm" 
              variant="ghost" 
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation()
                onShare && onShare(recipe)
              }}
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button 
              size="sm" 
              variant="ghost" 
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation()
                // Simple download functionality
                try {
                  // Generate beautiful HTML recipe
                  const recipeHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${recipe.title} - Receta @ibardamom</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            background: linear-gradient(135deg, #f8faf8 0%, #f0f4f0 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 15px 35px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #647863 0%, #8aa084 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        .header::before {
            content: '';
            display: none;
        }
        .recipe-title {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 10px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .recipe-subtitle {
            font-size: 16px;
            opacity: 0.9;
            margin-bottom: 20px;
        }
        .recipe-meta {
            display: flex;
            justify-content: center;
            gap: 15px;
            flex-wrap: wrap;
        }
        .meta-item {
            background: rgba(255,255,255,0.2);
            padding: 8px 16px;
            border-radius: 25px;
            font-size: 14px;
            backdrop-filter: blur(10px);
        }
        .content {
            padding: 40px 30px;
        }
        .section {
            margin-bottom: 35px;
        }
        .section-title {
            color: #647863;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #E9A178;
            position: relative;
        }
        .description {
            font-size: 16px;
            color: #666;
            background: #f8fafc;
            padding: 20px;
            border-radius: 12px;
            border-left: 4px solid #E9A178;
            margin-bottom: 25px;
        }
        .ingredient-list {
            background: #f0f9ff;
            border-radius: 12px;
            padding: 20px;
        }
        .ingredient-list ul {
            list-style: none;
        }
        .ingredient-list li {
            padding: 10px 0;
            border-bottom: 1px solid #e2e8f0;
            position: relative;
            padding-left: 30px;
        }
        .ingredient-list li::before {
            content: '✓';
            position: absolute;
            left: 0;
            color: #647863;
            font-weight: bold;
            font-size: 16px;
        }
        .ingredient-list li:last-child {
            border-bottom: none;
        }
        .instruction-list {
            counter-reset: step-counter;
        }
        .instruction-list li {
            counter-increment: step-counter;
            margin-bottom: 20px;
            background: white;
            padding: 20px;
            border-radius: 12px;
            border: 1px solid #e5e7eb;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            position: relative;
            padding-left: 70px;
        }
        .instruction-list li::before {
            content: counter(step-counter);
            position: absolute;
            left: 20px;
            top: 20px;
            background: #647863;
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 14px;
        }
        .footer {
            background: #f8fafc;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
        }
        .footer h3 {
            color: #647863;
            margin-bottom: 10px;
            font-size: 20px;
        }
        .footer p {
            color: #666;
            margin-bottom: 5px;
        }
        .download-date {
            font-size: 12px;
            color: #999;
            margin-top: 15px;
        }
        @media print {
            body { background: white; }
            .container { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="recipe-title">${recipe.title}</h1>
            <p class="recipe-subtitle">Receta perfecta para toda la familia</p>
            <div class="recipe-meta">
                <div class="meta-item">${recipe.category}</div>
                <div class="meta-item">${recipe.ageGroup}</div>
                <div class="meta-item">${recipe.preparationTime || recipe.time || '20 min'}</div>
                ${recipe.servings ? `<div class="meta-item">${recipe.servings} porciones</div>` : ''}
            </div>
        </div>

        <div class="content">
            <div class="section">
                <div class="description">
                    ${recipe.description}
                </div>
            </div>

            <div class="section">
                <h2 class="section-title">Ingredientes</h2>
                <div class="ingredient-list">
                    <ul>
                        ${recipe.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
                    </ul>
                </div>
            </div>

            <div class="section">
                <h2 class="section-title">Instrucciones</h2>
                <ol class="instruction-list">
                    ${recipe.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
                </ol>
            </div>

            ${recipe.blwNotes ? `
            <div class="section">
                <h2 class="section-title">Notas</h2>
                <div class="description">
                    ${recipe.blwNotes}
                </div>
            </div>
            ` : ''}
        </div>

        <div class="footer">
            <h3>@ibardamom - Creciendo Juntos</h3>
            <p>Alimentación complementaria consciente</p>
            <p>Diversos métodos (BLW, BLISS, papillas) · Maternidad</p>
            <div class="download-date">Descargado el ${new Date().toLocaleDateString('es-ES', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            })}</div>
        </div>
    </div>
</body>
</html>
                  `
                  
                  if (typeof Blob !== 'undefined') {
                    const blob = new Blob([recipeHtml], { type: 'text/html' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `${recipe.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-receta-ibardamom.html`
                    document.body.appendChild(a)
                    a.click()
                    document.body.removeChild(a)
                    URL.revokeObjectURL(url)
                  }
                } catch (error) {
                  console.error('Error downloading recipe:', error)
                }
              }}
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const RecipeDetailView = ({ recipe, onBack, onFavoriteToggle, onShare }) => {
  const [shoppingList, setShoppingList] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [showShoppingList, setShowShoppingList] = useState(false);

  // Initialize shopping list with recipe ingredients
  React.useEffect(() => {
    const ingredientsList = [];
    
    if (recipe.ingredients) {
      if (typeof recipe.ingredients === 'string') {
        recipe.ingredients.split(',').forEach(ingredient => {
          if (ingredient.trim()) {
            ingredientsList.push({
              id: Math.random().toString(36).substr(2, 9),
              text: ingredient.trim(),
              fromRecipe: true,
              checked: false
            });
          }
        });
      } else if (Array.isArray(recipe.ingredients)) {
        recipe.ingredients.forEach(ingredient => {
          if (ingredient.trim()) {
            ingredientsList.push({
              id: Math.random().toString(36).substr(2, 9),
              text: ingredient.trim(),
              fromRecipe: true,
              checked: false
            });
          }
        });
      }
    }
    
    // Add default ingredients if none found
    if (ingredientsList.length === 0) {
      ingredientsList.push(
        { id: 'default1', text: '1 manzana mediana, pelada', fromRecipe: true, checked: false },
        { id: 'default2', text: '1 plátano maduro', fromRecipe: true, checked: false },
        { id: 'default3', text: '2 cucharadas de avena', fromRecipe: true, checked: false }
      );
    }
    
    setShoppingList(ingredientsList);
  }, [recipe]);

  const handleAddItem = () => {
    if (newItem.trim()) {
      setShoppingList(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        text: newItem.trim(),
        fromRecipe: false,
        checked: false
      }]);
      setNewItem('');
    }
  };

  const handleToggleItem = (id) => {
    setShoppingList(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const handleRemoveItem = (id) => {
    setShoppingList(prev => prev.filter(item => item.id !== id));
  };

  const handlePrintShoppingList = () => {
    const listContent = `
      <html>
        <head>
          <title>Lista de Supermercado - ${recipe.title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { color: #647863; border-bottom: 2px solid #E9A178; padding-bottom: 20px; margin-bottom: 30px; }
            .title { font-size: 24px; font-weight: bold; margin: 0; }
            .recipe-info { color: #5C5C5C; font-size: 14px; margin-top: 10px; }
            .list-section { margin: 20px 0; }
            .section-title { font-size: 18px; color: #647863; font-weight: bold; margin-bottom: 15px; }
            .shopping-item { 
              display: flex; 
              align-items: center; 
              margin: 10px 0; 
              padding: 8px; 
              border-left: 3px solid #E9A178; 
              background: #F8F5F1; 
            }
            .checkbox { margin-right: 10px; width: 16px; height: 16px; }
            .item-text { flex: 1; }
            .from-recipe { color: #647863; font-weight: 500; }
            .additional { color: #5C5C5C; }
            .footer { margin-top: 40px; text-align: center; color: #5C5C5C; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">Lista de Supermercado</h1>
            <div class="recipe-info">
              <strong>${recipe.title}</strong> - ${recipe.category} para ${recipe.ageGroup}<br>
              Porciones: ${recipe.servings || recipe.portions || '4'} | 
              Tiempo: ${recipe.prepTime ? recipe.prepTime + ' min' : recipe.time || '20 min'}
            </div>
          </div>
          
          <div class="list-section">
            <h2 class="section-title">📋 Ingredientes de la Receta</h2>
            ${shoppingList.filter(item => item.fromRecipe).map(item => `
              <div class="shopping-item">
                <input type="checkbox" class="checkbox" ${item.checked ? 'checked' : ''}>
                <span class="item-text from-recipe">${item.text}</span>
              </div>
            `).join('')}
          </div>
          
          ${shoppingList.some(item => !item.fromRecipe) ? `
            <div class="list-section">
              <h2 class="section-title">➕ Items Adicionales</h2>
              ${shoppingList.filter(item => !item.fromRecipe).map(item => `
                <div class="shopping-item">
                  <input type="checkbox" class="checkbox" ${item.checked ? 'checked' : ''}>
                  <span class="item-text additional">${item.text}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
          
          <div class="footer">
            <p>Lista generada desde @ibardamom - ${new Date().toLocaleDateString()}</p>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(listContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleExportShoppingList = () => {
    // Generate beautiful PDF content for shopping list
    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Lista de Supermercado - @ibardamom</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=Nunito:wght@400;500;600&display=swap');
            
            body {
              font-family: 'Nunito', sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 30px;
              background: linear-gradient(135deg, #f8faf8 0%, #f1f5f1 100%);
              color: #2d3748;
              line-height: 1.6;
            }
            
            .header {
              background: linear-gradient(135deg, #647863, #8aa084);
              color: white;
              padding: 30px;
              border-radius: 20px;
              text-align: center;
              margin-bottom: 30px;
              box-shadow: 0 10px 30px rgba(100, 120, 99, 0.3);
            }
            
            .logo-container {
              display: flex;
              align-items: center;
              justify-content: center;
              margin-bottom: 15px;
            }
            
            .logo {
              width: 50px;
              height: 50px;
              background: white;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-right: 15px;
              font-size: 24px;
            }
            
            .title {
              font-family: 'Poppins', sans-serif;
              font-size: 28px;
              font-weight: 700;
              margin: 0;
              text-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            
            .subtitle {
              font-size: 16px;
              opacity: 0.9;
              margin: 10px 0 0 0;
              font-weight: 400;
            }
            
            .recipe-info {
              background: white;
              padding: 25px;
              border-radius: 15px;
              margin-bottom: 25px;
              box-shadow: 0 4px 15px rgba(0,0,0,0.1);
              border-left: 5px solid #E9A178;
            }
            
            .recipe-name {
              color: #647863;
              font-family: 'Poppins', sans-serif;
              font-size: 24px;
              font-weight: 600;
              margin: 0 0 15px 0;
            }
            
            .recipe-meta {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
              gap: 10px;
              margin-bottom: 15px;
            }
            
            .meta-item {
              background: #f8fafc;
              padding: 8px 12px;
              border-radius: 8px;
              font-size: 14px;
              text-align: center;
              border: 1px solid #e2e8f0;
            }
            
            .section {
              background: white;
              padding: 25px;
              border-radius: 15px;
              margin-bottom: 20px;
              box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }
            
            .section-title {
              color: #647863;
              font-family: 'Poppins', sans-serif;
              font-size: 20px;
              font-weight: 600;
              margin-bottom: 20px;
              padding-bottom: 10px;
              border-bottom: 3px solid #E9A178;
              display: flex;
              align-items: center;
            }
            
            .section-icon {
              margin-right: 10px;
              font-size: 22px;
            }
            
            .checklist {
              list-style: none;
              padding: 0;
              margin: 0;
            }
            
            .checklist-item {
              display: flex;
              align-items: center;
              padding: 12px 0;
              border-bottom: 1px solid #f1f5f9;
              font-size: 16px;
              transition: background-color 0.2s;
            }
            
            .checklist-item:hover {
              background-color: #f8fafc;
              border-radius: 8px;
              padding-left: 10px;
              margin: 0 -10px;
            }
            
            .checkbox {
              width: 20px;
              height: 20px;
              border: 2px solid #647863;
              border-radius: 4px;
              margin-right: 15px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              color: #647863;
              background: white;
              flex-shrink: 0;
            }
            
            .item-count {
              background: #E9A178;
              color: white;
              font-size: 12px;
              font-weight: 600;
              padding: 4px 8px;
              border-radius: 12px;
              margin-left: auto;
            }
            
            .summary {
              background: linear-gradient(135deg, #647863, #5a6b58);
              color: white;
              padding: 25px;
              border-radius: 15px;
              text-align: center;
              margin-top: 30px;
            }
            
            .summary-title {
              font-family: 'Poppins', sans-serif;
              font-size: 18px;
              font-weight: 600;
              margin-bottom: 10px;
            }
            
            .total-items {
              font-size: 24px;
              font-weight: 700;
              margin: 10px 0;
            }
            
            .footer {
              text-align: center;
              margin-top: 40px;
              padding: 20px;
              background: white;
              border-radius: 15px;
              box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }
            
            .brand {
              color: #647863;
              font-family: 'Poppins', sans-serif;
              font-weight: 600;
              font-size: 18px;
              margin-bottom: 8px;
            }
            
            .tagline {
              color: #64748b;
              font-size: 14px;
              margin-bottom: 8px;
            }
            
            .date {
              color: #94a3b8;
              font-size: 12px;
            }
            
            @media print {
              body {
                background: white;
                padding: 20px;
              }
              .header, .section, .footer {
                box-shadow: none;
                border: 1px solid #e2e8f0;
              }
              .checklist-item:hover {
                background: white;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo-container">
              <div class="logo"></div>
              <div>
                <h1 class="title">Lista de Supermercado</h1>
                <p class="subtitle">Creciendo Juntos - @ibardamom</p>
              </div>
            </div>
          </div>
          
          ${recipe ? `
          <div class="recipe-info">
            <h2 class="recipe-name">${recipe.title}</h2>
            <div class="recipe-meta">
              <div class="meta-item">📊 ${recipe.category}</div>
              <div class="meta-item">${recipe.ageGroup}</div>
              <div class="meta-item">${recipe.prepTime ? recipe.prepTime + ' min' : recipe.time || '20 min'}</div>
              <div class="meta-item">${recipe.servings || recipe.portions || '4'} porciones</div>
            </div>
          </div>
          ` : ''}
          
          ${shoppingList.filter(item => item.fromRecipe).length > 0 ? `
          <div class="section">
            <h3 class="section-title">
              <span class="section-icon">🥗</span>
              Ingredientes de la Receta
            </h3>
            <ul class="checklist">
              ${shoppingList.filter(item => item.fromRecipe).map(item => `
                <li class="checklist-item">
                  <div class="checkbox">☐</div>
                  <span>${item.text}</span>
                </li>
              `).join('')}
            </ul>
          </div>
          ` : ''}
          
          ${shoppingList.filter(item => !item.fromRecipe).length > 0 ? `
          <div class="section">
            <h3 class="section-title">
              <span class="section-icon"></span>
              Items Adicionales
            </h3>
            <ul class="checklist">
              ${shoppingList.filter(item => !item.fromRecipe).map(item => `
                <li class="checklist-item">
                  <div class="checkbox">☐</div>
                  <span>${item.text}</span>
                </li>
              `).join('')}
            </ul>
          </div>
          ` : ''}
          
          <div class="summary">
            <div class="summary-title">Resumen de Compras</div>
            <div class="total-items">${shoppingList.length} items en total</div>
            <p>¡Organiza tu compra y disfruta cocinando con amor!</p>
          </div>
          
          <div class="footer">
            <div class="brand">Creciendo Juntos - @ibardamom</div>
            <div class="tagline">Alimentación complementaria consciente • BLW • Maternidad</div>
            <div class="date">Lista generada el ${new Date().toLocaleDateString('es-ES', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</div>
          </div>
        </body>
      </html>
    `
    
    // Create and download the beautiful HTML file (SSR-safe)
    if (typeof Blob !== 'undefined') {
      const blob = new Blob([content], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `lista-supermercado-${recipe ? recipe.title.replace(/[^a-z0-9]/gi, '-').toLowerCase() : 'ibardamom'}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
    
    // Also open print dialog for PDF conversion
    setTimeout(() => {
      const printWindow = window.open('', '_blank')
      printWindow.document.write(content)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()
    }, 500)
  };
  const handleDownloadPDF = () => {
    // Generate PDF content
    const content = `
      <html>
        <head>
          <title>${recipe.title} - @ibardamom</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .header { color: #647863; border-bottom: 2px solid #E9A178; padding-bottom: 20px; margin-bottom: 30px; }
            .title { font-size: 24px; font-weight: bold; margin: 0; }
            .category { background: #647863; color: white; padding: 5px 15px; border-radius: 20px; display: inline-block; font-size: 12px; }
            .age { background: #E9A178; color: white; padding: 5px 15px; border-radius: 20px; display: inline-block; font-size: 12px; margin-left: 10px; }
            .description { margin: 20px 0; font-size: 16px; line-height: 1.5; }
            .section { margin: 30px 0; }
            .section-title { font-size: 18px; color: #647863; font-weight: bold; margin-bottom: 15px; }
            .ingredients, .instructions { list-style-type: none; padding: 0; }
            .ingredients li, .instructions li { margin: 8px 0; padding: 8px; background: #F8F5F1; border-radius: 5px; }
            .blw-notes { background: #E9A178; color: white; padding: 20px; border-radius: 10px; margin: 30px 0; }
            .footer { margin-top: 50px; text-align: center; color: #5C5C5C; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">${recipe.title}</h1>
            <span class="category">${recipe.category}</span>
            <span class="age">${recipe.ageGroup}</span>
          </div>
          
          <div class="description">${recipe.description}</div>
          
          <div class="section">
            <h2 class="section-title">Ingredientes</h2>
            <ul class="ingredients">
              ${recipe.ingredients && typeof recipe.ingredients === 'string' ? 
                recipe.ingredients.split('\\n').map(ing => `<li>• ${ing}</li>`).join('') :
                (Array.isArray(recipe.ingredients) ? 
                  recipe.ingredients.map(ing => `<li>• ${ing}</li>`).join('') :
                  '<li>• No hay ingredientes especificados</li>'
                )
              }
            </ul>
          </div>
          
          <div class="section">
            <h2 class="section-title">Instrucciones</h2>
            <ol class="instructions">
              ${recipe.instructions && typeof recipe.instructions === 'string' ? 
                recipe.instructions.split('\\n').map((inst, idx) => `<li>${idx + 1}. ${inst}</li>`).join('') :
                (Array.isArray(recipe.instructions) ? 
                  recipe.instructions.map((inst, idx) => `<li>${idx + 1}. ${inst}</li>`).join('') :
                  '<li>1. No hay instrucciones especificadas</li>'
                )
              }
            </ol>
          </div>
          
          ${recipe.blwNotes ? `
            <div class="blw-notes">
              <h2 class="section-title" style="color: white;">Notas</h2>
              <p>${recipe.blwNotes}</p>
            </div>
          ` : ''}
          
          <div class="footer">
            <p>Receta de @ibardamom - Alimentación complementaria consciente · Diversos métodos (BLW, BLISS, papillas) · Maternidad</p>
            <p>Tiempo: ${recipe.prepTime ? recipe.prepTime + ' min' : recipe.time || '20 min'} | Porciones: ${recipe.servings || recipe.portions || '4'}</p>
          </div>
        </body>
      </html>
    `;
    
    // Create blob and download (SSR-safe)
    if (typeof Blob !== 'undefined') {
      const blob = new Blob([content], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${recipe.title.replace(/[^a-zA-Z0-9]/g, '_')}_ibardamom.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    
    // Also try to convert to PDF if possible using print
    setTimeout(() => {
      const printWindow = window.open('', '_blank');
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }, 500);
  };

  const handleDownloadRecipe = (recipe) => {
    try {
      // Generate recipe content for download
      const content = `
        <html>
          <head>
            <title>${recipe.title} - Receta @ibardamom</title>
            <style>
              body {
                font-family: 'Arial', sans-serif;
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
                background-color: #f8faf8;
              }
              .header {
                text-align: center;
                background: linear-gradient(135deg, #647863, #8aa084);
                color: white;
                padding: 30px;
                border-radius: 15px;
                margin-bottom: 30px;
              }
              .recipe-title {
                font-size: 28px;
                font-weight: bold;
                margin: 0;
              }
              .recipe-meta {
                display: flex;
                justify-content: center;
                gap: 20px;
                margin-top: 15px;
                flex-wrap: wrap;
              }
              .meta-item {
                background: rgba(255,255,255,0.2);
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 14px;
              }
              .section {
                background: white;
                padding: 25px;
                border-radius: 12px;
                margin-bottom: 20px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
              }
              .section-title {
                color: #647863;
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 15px;
                border-bottom: 2px solid #E9A178;
                padding-bottom: 8px;
              }
              .ingredient-list, .instruction-list {
                list-style: none;
                padding: 0;
              }
              .ingredient-list li {
                padding: 8px 0;
                border-bottom: 1px solid #f1f5f9;
                position: relative;
                padding-left: 25px;
              }
              .ingredient-list li:before {
                content: "•";
                color: #E9A178;
                font-weight: bold;
                position: absolute;
                left: 0;
              }
              .instruction-list li {
                padding: 12px 0;
                border-bottom: 1px solid #f1f5f9;
                position: relative;
                padding-left: 35px;
                counter-increment: step-counter;
              }
              .instruction-list {
                counter-reset: step-counter;
              }
              .instruction-list li:before {
                content: counter(step-counter);
                background: #647863;
                color: white;
                border-radius: 50%;
                width: 25px;
                height: 25px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: bold;
                position: absolute;
                left: 0;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                padding: 20px;
                background: #647863;
                color: white;
                border-radius: 12px;
              }
              @media print {
                body { background: white; }
                .section { box-shadow: none; border: 1px solid #ddd; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1 class="recipe-title">${recipe.title}</h1>
              <p>${recipe.description}</p>
              <div class="recipe-meta">
                <span class="meta-item">📋 ${recipe.category}</span>
                <span class="meta-item">${recipe.ageGroup}</span>
                <span class="meta-item">${recipe.preparationTime || recipe.time || '20 min'}</span>
                <span class="meta-item">👥 ${recipe.portions || 'Variable'}</span>
              </div>
            </div>
            
            <div class="section">
              <h2 class="section-title">🥗 Ingredientes</h2>
              <ul class="ingredient-list">
                ${Array.isArray(recipe.ingredients) ? 
                  recipe.ingredients.map(ing => `<li>${ing}</li>`).join('') :
                  (recipe.ingredients || '').split(',').map(ing => `<li>${ing.trim()}</li>`).join('')
                }
              </ul>
            </div>
            
            <div class="section">
              <h2 class="section-title">Instrucciones</h2>
              <ol class="instruction-list">
                ${Array.isArray(recipe.instructions) ? 
                  recipe.instructions.map(inst => `<li>${inst}</li>`).join('') :
                  (recipe.instructions || '').split('.').filter(inst => inst.trim()).map(inst => `<li>${inst.trim()}.</li>`).join('')
                }
              </ol>
            </div>
            
            ${recipe.blwNotes ? `
            <div class="section">
              <h2 class="section-title">Notas</h2>
              <p style="line-height: 1.6; color: #64748b;">${recipe.blwNotes}</p>
            </div>
            ` : ''}
            
            <div class="footer">
              <h3 style="margin: 0 0 10px 0;">@ibardamom - Creciendo Juntos</h3>
              <p style="margin: 0; opacity: 0.9;">Alimentación complementaria consciente • BLW • Maternidad</p>
              <p style="margin: 10px 0 0 0; font-size: 14px;">Descargado el ${new Date().toLocaleDateString()}</p>
            </div>
          </body>
        </html>
      `
      
      if (typeof Blob !== 'undefined') {
        const blob = new Blob([content], { type: 'text/html' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${recipe.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-receta.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
      
      // Also open print dialog for PDF conversion
      setTimeout(() => {
        const printWindow = window.open('', '_blank')
        printWindow.document.write(content)
        printWindow.document.close()
        printWindow.focus()
        printWindow.print()
      }, 500)
      
    } catch (error) {
      console.error('Error downloading recipe:', error)
      console.error('Error al descargar la receta. Por favor intenta de nuevo.')
    }
  }

  const showShareOptions = (shareText, recipe) => {
    try {
      const currentUrl = typeof window !== 'undefined' ? window.location.href : 'ibardamom.com'
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`
      const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${encodeURIComponent(shareText)}`
      const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`
      
      const shareOptions = `📱 COMPARTIR RECETA: ${recipe.title}

Elige una opción:

1️⃣ WhatsApp: ${whatsappUrl}

2️⃣ Facebook: ${facebookUrl}

3️⃣ Twitter: ${twitterUrl}

4️⃣ Copiar texto:
${shareText}

¡Copia el enlace que prefieras!`

      // Show options
      console.log(shareOptions)
      
      // Also copy to clipboard if available
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(shareText).catch(() => {
          console.log('Clipboard write failed')
        })
      }
    } catch (error) {
      console.error('Error in showShareOptions:', error)
      console.log(`Compartir: ${recipe.title} - ${recipe.description}`)
    }
  }
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <Button 
          onClick={onBack}
          variant="ghost"
          className="mb-8 text-[#647863] hover:bg-[#647863]/10"
        >
          ← Volver a recetas
        </Button>
        
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 mb-8">
            <div className="relative">
              <img 
                src={recipe.image} 
                alt={recipe.title}
                className="w-full h-96 object-cover rounded-2xl shadow-lg"
              />
              <button 
                onClick={() => onFavoriteToggle(recipe.id)}
                className="absolute top-4 right-4 p-3 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white transition-colors"
              >
                <Heart 
                  className={`h-6 w-6 ${recipe.isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
                />
              </button>
            </div>
            
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Badge className="bg-[#647863] text-white text-lg px-3 py-1">
                  {recipe.category}
                </Badge>
                <Badge variant="outline" className="border-[#E9A178] text-[#E9A178] text-lg px-3 py-1">
                  {recipe.ageGroup}
                </Badge>
              </div>
              
              <h1 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
                {recipe.title}
              </h1>
              
              <p className="text-xl text-[#5C5C5C] font-nunito leading-relaxed mb-6">
                {recipe.description}
              </p>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-4 bg-[#F8F5F1] rounded-xl">
                  <Clock className="h-8 w-8 text-[#647863] mx-auto mb-2" />
                  <p className="font-poppins font-semibold text-[#647863]">
                    {recipe.prepTime ? `${recipe.prepTime} min` : recipe.time || '20 min'}
                  </p>
                  <p className="text-sm text-[#5C5C5C]">Tiempo</p>
                </div>
                <div className="text-center p-4 bg-[#F8F5F1] rounded-xl">
                  <Users className="h-8 w-8 text-[#647863] mx-auto mb-2" />
                  <p className="font-poppins font-semibold text-[#647863]">
                    {recipe.servings || recipe.portions || '4'}
                  </p>
                  <p className="text-sm text-[#5C5C5C]">Porciones</p>
                </div>
                <div className="text-center p-4 bg-[#F8F5F1] rounded-xl">
                  <Star className="h-8 w-8 text-[#647863] mx-auto mb-2" />
                  <p className="font-poppins font-semibold text-[#647863]">
                    {recipe.rating || '4.5'}
                  </p>
                  <p className="text-sm text-[#5C5C5C]">Rating</p>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <Button 
                  onClick={handleDownloadPDF}
                  className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full px-6"
                >
                  <Download className="mr-2 h-5 w-5" />
                  Descargar PDF
                </Button>
                <Button 
                  onClick={() => onShare && onShare(recipe)}
                  variant="outline" 
                  className="border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white rounded-full px-6"
                >
                  <Share2 className="mr-2 h-5 w-5" />
                  Compartir
                </Button>
              </div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-none bg-[#F8F5F1] rounded-2xl">
              <CardHeader>
                <CardTitle className="text-2xl font-poppins font-bold text-[#647863]">
                  Ingredientes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {recipe.ingredients && typeof recipe.ingredients === 'string' ? 
                    recipe.ingredients.split(',').map((ingredient, index) => (
                      <li key={index} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-[#E9A178] rounded-full flex-shrink-0"></div>
                        <span className="font-nunito text-[#5C5C5C]">{ingredient.trim()}</span>
                      </li>
                    )) : 
                    recipe.ingredients && Array.isArray(recipe.ingredients) ?
                      recipe.ingredients.map((ingredient, index) => (
                        <li key={index} className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-[#E9A178] rounded-full flex-shrink-0"></div>
                          <span className="font-nunito text-[#5C5C5C]">{ingredient}</span>
                        </li>
                      )) : (
                    <>
                      <li className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-[#E9A178] rounded-full flex-shrink-0"></div>
                        <span className="font-nunito text-[#5C5C5C]">1 manzana mediana, pelada</span>
                      </li>
                      <li className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-[#E9A178] rounded-full flex-shrink-0"></div>
                        <span className="font-nunito text-[#5C5C5C]">1 plátano maduro</span>
                      </li>
                      <li className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-[#E9A178] rounded-full flex-shrink-0"></div>
                        <span className="font-nunito text-[#5C5C5C]">2 cucharadas de avena</span>
                      </li>
                    </>
                  )}
                </ul>
              </CardContent>
            </Card>
            
            <Card className="border-none bg-white rounded-2xl">
              <CardHeader>
                <CardTitle className="text-2xl font-poppins font-bold text-[#647863]">
                  Preparación
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-4">
                  {recipe.instructions && typeof recipe.instructions === 'string' ? 
                    recipe.instructions.split('\n').filter(step => step.trim()).map((step, index) => (
                      <li key={index} className="flex space-x-4">
                        <div className="w-8 h-8 bg-[#647863] text-white rounded-full flex items-center justify-center flex-shrink-0 font-poppins font-semibold">
                          {index + 1}
                        </div>
                        <span className="font-nunito text-[#5C5C5C] leading-relaxed">{step.trim()}</span>
                      </li>
                    )) :
                    recipe.instructions && Array.isArray(recipe.instructions) ?
                      recipe.instructions.map((step, index) => (
                        <li key={index} className="flex space-x-4">
                          <div className="w-8 h-8 bg-[#647863] text-white rounded-full flex items-center justify-center flex-shrink-0 font-poppins font-semibold">
                            {index + 1}
                          </div>
                          <span className="font-nunito text-[#5C5C5C] leading-relaxed">{step}</span>
                        </li>
                      )) : (
                    <>
                      <li className="flex space-x-4">
                        <div className="w-8 h-8 bg-[#647863] text-white rounded-full flex items-center justify-center flex-shrink-0 font-poppins font-semibold">
                          1
                        </div>
                        <span className="font-nunito text-[#5C5C5C] leading-relaxed">Lava y pela la manzana. Córtala en trozos pequeños.</span>
                      </li>
                      <li className="flex space-x-4">
                        <div className="w-8 h-8 bg-[#647863] text-white rounded-full flex items-center justify-center flex-shrink-0 font-poppins font-semibold">
                          2
                        </div>
                        <span className="font-nunito text-[#5C5C5C] leading-relaxed">Machaca el plátano hasta obtener un puré suave.</span>
                      </li>
                      <li className="flex space-x-4">
                        <div className="w-8 h-8 bg-[#647863] text-white rounded-full flex items-center justify-center flex-shrink-0 font-poppins font-semibold">
                          3
                        </div>
                        <span className="font-nunito text-[#5C5C5C] leading-relaxed">Mezcla todos los ingredientes y sirve inmediatamente.</span>
                      </li>
                    </>
                  )}
                </ol>
              </CardContent>
            </Card>
          </div>
          
          {/* Shopping List Section */}
          <div className="mt-12 mb-8">
            <Card className="border-none bg-gradient-to-r from-[#647863]/5 to-[#E9A178]/5 rounded-2xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-poppins font-bold text-[#647863] flex items-center">
                    <ShoppingBag className="mr-3 h-7 w-7 text-[#E9A178]" />
                    Lista de Supermercado
                  </CardTitle>
                  <div className="flex space-x-2">
                    <Button 
                      onClick={handlePrintShoppingList}
                      variant="outline" 
                      className="border-[#647863] text-[#647863] hover:bg-[#647863] hover:text-white"
                    >
                      <Printer className="mr-2 h-4 w-4" />
                      Imprimir
                    </Button>
                    <Button 
                      onClick={handleExportShoppingList}
                      className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Exportar
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Ingredients from recipe */}
                  <div>
                    <h4 className="font-poppins font-semibold text-[#647863] mb-3 flex items-center">
                      <ChefHat className="mr-2 h-4 w-4" />
                      Ingredientes de la receta
                    </h4>
                    <div className="space-y-2">
                      {shoppingList.filter(item => item.fromRecipe).map(item => (
                        <div key={item.id} className="flex items-center space-x-3 p-2 bg-white rounded-lg border border-[#647863]/10">
                          <button
                            onClick={() => handleToggleItem(item.id)}
                            className="flex-shrink-0"
                          >
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              item.checked 
                                ? 'bg-[#647863] border-[#647863] text-white' 
                                : 'border-[#5C5C5C] hover:border-[#647863]'
                            }`}>
                              {item.checked && <Check className="h-3 w-3" />}
                            </div>
                          </button>
                          <span className={`flex-1 font-nunito ${
                            item.checked ? 'line-through text-[#5C5C5C]/50' : 'text-[#5C5C5C]'
                          }`}>
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Additional items */}
                  <div>
                    <h4 className="font-poppins font-semibold text-[#647863] mb-3 flex items-center">
                      <Plus className="mr-2 h-4 w-4" />
                      Items adicionales
                    </h4>
                    
                    {/* Add new item input */}
                    <div className="flex space-x-2 mb-3">
                      <Input
                        value={newItem}
                        onChange={(e) => setNewItem(e.target.value)}
                        placeholder="Agregar item al supermercado..."
                        className="flex-1 border-[#647863]/30 focus:border-[#647863]"
                        onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                      />
                      <Button 
                        onClick={handleAddItem}
                        disabled={!newItem.trim()}
                        className="bg-[#647863] hover:bg-[#647863]/90 text-white px-4"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Additional items list */}
                    <div className="space-y-2">
                      {shoppingList.filter(item => !item.fromRecipe).map(item => (
                        <div key={item.id} className="flex items-center space-x-3 p-2 bg-[#E9A178]/10 rounded-lg border border-[#E9A178]/20">
                          <button
                            onClick={() => handleToggleItem(item.id)}
                            className="flex-shrink-0"
                          >
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              item.checked 
                                ? 'bg-[#E9A178] border-[#E9A178] text-white' 
                                : 'border-[#5C5C5C] hover:border-[#E9A178]'
                            }`}>
                              {item.checked && <Check className="h-3 w-3" />}
                            </div>
                          </button>
                          <span className={`flex-1 font-nunito ${
                            item.checked ? 'line-through text-[#5C5C5C]/50' : 'text-[#5C5C5C]'
                          }`}>
                            {item.text}
                          </span>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-[#5C5C5C] hover:text-red-500 transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                      
                      {shoppingList.filter(item => !item.fromRecipe).length === 0 && (
                        <p className="text-[#5C5C5C]/70 text-center py-4 font-nunito">
                          No hay items adicionales. ¡Agrega lo que necesites! 🛒
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Shopping summary */}
                  <div className="mt-6 p-4 bg-white rounded-xl border-l-4 border-[#647863]">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-poppins font-semibold text-[#647863]">
                          📋 Total de items: {shoppingList.length}
                        </p>
                        <p className="text-sm font-nunito text-[#5C5C5C]">
                          ✅ Marcados: {shoppingList.filter(item => item.checked).length} | 
                          ⏳ Pendientes: {shoppingList.filter(item => !item.checked).length}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-nunito text-[#5C5C5C]">
                          🍽️ Para {recipe.servings || recipe.portions || '4'} porciones
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {recipe.blwNotes && (
            <Card className="mt-8 border-none bg-gradient-to-r from-[#E9A178]/10 to-[#647863]/10 rounded-2xl">
              <CardHeader>
                <CardTitle className="text-2xl font-poppins font-bold text-[#647863] flex items-center">
                  <Baby className="mr-3 h-8 w-8" />
                  Notas de Alimentación
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-nunito text-[#5C5C5C] leading-relaxed space-y-4">
                  {recipe.blwNotes.split('\n').map((note, index) => (
                    <p key={index}>{note}</p>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  )
}

const RecipesPreviewSection = ({ onNavigate, onShare }) => {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        setLoading(true)
        const response = await fetch('/data-api/recipes')
        if (response.ok) {
          const data = await response.json()
          
          // Load favorites from localStorage
          const favorites = JSON.parse(localStorage.getItem('ibardamom_favorites') || '[]')
          
          // Set isFavorite property based on localStorage
          const recipesWithFavorites = data.map(recipe => ({
            ...recipe,
            isFavorite: favorites.includes(recipe.id)
          }))
          
          // Solo mostrar las primeras 6 recetas en la preview
          setRecipes(recipesWithFavorites.slice(0, 6))
        } else {
          console.error('Error loading recipes:', response.status)
        }
      } catch (error) {
        console.error('Error loading recipes:', error)
      } finally {
        setLoading(false)
      }
    }

    loadRecipes()
  }, [])

  const handleFavoriteToggle = async (recipeId) => {
    try {
      // Update recipes state
      setRecipes(recipes.map(recipe => 
        recipe.id === recipeId 
          ? { ...recipe, isFavorite: !recipe.isFavorite }
          : recipe
      ))

      // Save to localStorage for persistence
      const currentFavorites = JSON.parse(localStorage.getItem('ibardamom_favorites') || '[]')
      const recipe = recipes.find(r => r.id === recipeId)
      
      if (recipe && !recipe.isFavorite) {
        // Add to favorites
        if (!currentFavorites.includes(recipeId)) {
          currentFavorites.push(recipeId)
        }
      } else {
        // Remove from favorites
        const index = currentFavorites.indexOf(recipeId)
        if (index > -1) {
          currentFavorites.splice(index, 1)
        }
      }
      
      localStorage.setItem('ibardamom_favorites', JSON.stringify(currentFavorites))
      console.log(`Recipe ${recipeId} ${recipe.isFavorite ? 'added to' : 'removed from'} favorites`)

    } catch (error) {
      console.error('Error toggling favorite:', error)
    }
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            Recetas destacadas
          </h2>
          <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
            Descubre algunas de nuestras recetas más populares
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto"></div>
            <p className="mt-4 text-[#5C5C5C] font-nunito">Cargando recetas destacadas...</p>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {recipes.map(recipe => (
                <RecipeCard 
                  key={recipe.id} 
                  recipe={recipe} 
                  onFavoriteToggle={handleFavoriteToggle}
                  onShare={onShare}
                  onRecipeClick={(recipe) => {
                    // Navegar a la sección de recetas y luego abrir la receta individual
                    onNavigate('recetas')
                    // Usar setTimeout para asegurar que la navegación ocurra primero
                    setTimeout(() => {
                      // Disparar evento personalizado para que RecipesSection abra la receta
                      window.dispatchEvent(new CustomEvent('openRecipe', { detail: recipe }))
                    }, 100)
                  }}
                />
              ))}
            </div>
            
            <div className="text-center">
              <Button 
                onClick={() => onNavigate('recetas')}
                className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full px-8"
                size="lg"
              >
                Ver todas las recetas
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

const RecipesSection = ({ onShare }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedAge, setSelectedAge] = useState('all')
  const [appliedCategory, setAppliedCategory] = useState('all')
  const [appliedAge, setAppliedAge] = useState('all')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRecipe, setSelectedRecipe] = useState(null)

  const handleApplyFilters = () => {
    setAppliedSearch(searchTerm)
    setAppliedCategory(selectedCategory)
    setAppliedAge(selectedAge)
  }

  // Handle Enter key press for search and filters
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleApplyFilters()
    }
  }

  // Debounced search (optional enhancement)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== appliedSearch) {
        handleApplyFilters()
      }
    }, 400)

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  const handleClearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('all')
    setSelectedAge('all')
    setAppliedSearch('')
    setAppliedCategory('all')
    setAppliedAge('all')
  }

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        setLoading(true)
        const response = await fetch('/data-api/recipes')
        if (response.ok) {
          const data = await response.json()
          
          // Load favorites from localStorage
          const favorites = JSON.parse(localStorage.getItem('ibardamom_favorites') || '[]')
          
          // Set isFavorite property based on localStorage
          const recipesWithFavorites = data.map(recipe => ({
            ...recipe,
            isFavorite: favorites.includes(recipe.id)
          }))
          
          setRecipes(recipesWithFavorites)
        } else {
          console.error('Error loading recipes:', response.status)
        }
      } catch (error) {
        console.error('Error loading recipes:', error)
      } finally {
        setLoading(false)
      }
    }

    loadRecipes()

    // Escuchar evento personalizado para abrir receta desde preview
    const handleOpenRecipe = (event) => {
      const recipe = event.detail
      setSelectedRecipe(recipe)
    }

    window.addEventListener('openRecipe', handleOpenRecipe)

    return () => {
      window.removeEventListener('openRecipe', handleOpenRecipe)
    }
  }, [])

  const handleFavoriteToggle = async (recipeId) => {
    try {
      // Update recipes state
      setRecipes(recipes.map(recipe => 
        recipe.id === recipeId 
          ? { ...recipe, isFavorite: !recipe.isFavorite }
          : recipe
      ))

      // Save to localStorage for persistence
      const currentFavorites = JSON.parse(localStorage.getItem('ibardamom_favorites') || '[]')
      const recipe = recipes.find(r => r.id === recipeId)
      
      if (recipe && !recipe.isFavorite) {
        // Add to favorites
        if (!currentFavorites.includes(recipeId)) {
          currentFavorites.push(recipeId)
        }
      } else {
        // Remove from favorites
        const index = currentFavorites.indexOf(recipeId)
        if (index > -1) {
          currentFavorites.splice(index, 1)
        }
      }
      
      localStorage.setItem('ibardamom_favorites', JSON.stringify(currentFavorites))
      console.log(`Recipe ${recipeId} ${recipe.isFavorite ? 'added to' : 'removed from'} favorites`)

    } catch (error) {
      console.error('Error toggling favorite:', error)
    }
  }

  const handleRecipeClick = (recipe) => {
    setSelectedRecipe(recipe)
  }

  const handleBackToRecipes = () => {
    setSelectedRecipe(null)
  }

  // If a recipe is selected, show the detail view
  if (selectedRecipe) {
    return (
      <RecipeDetailView 
        recipe={selectedRecipe}
        onBack={handleBackToRecipes}
        onFavoriteToggle={handleFavoriteToggle}
        onShare={onShare}
      />
    )
  }

  // Helper function to normalize text for search (remove accents, special chars)
  const normalizeText = (text) => {
    if (!text) return ''
    return text.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9\s]/g, '') // Remove special chars
      .trim()
  }

  // Helper function to check if search term matches with tolerance
  const matchesWithTolerance = (text, searchTerm) => {
    if (!text || !searchTerm) return false
    
    const normalizedText = normalizeText(text)
    const normalizedSearch = normalizeText(searchTerm)
    
    // Direct match
    if (normalizedText.includes(normalizedSearch)) return true
    
    // Split search into words for partial matching
    const searchWords = normalizedSearch.split(/\s+/)
    return searchWords.some(word => word.length >= 3 && normalizedText.includes(word))
  }

  const filteredRecipes = recipes.filter(recipe => {
    if (!recipe || !recipe.title || !recipe.description) {
      return false
    }
    
    // Ensure search terms are strings
    const searchTerm = appliedSearch || ''
    
    // Use tolerant search
    const matchesSearch = !searchTerm || 
      matchesWithTolerance(recipe.title, searchTerm) ||
      matchesWithTolerance(recipe.description, searchTerm) ||
      matchesWithTolerance(recipe.category, searchTerm) ||
      (recipe.ingredients && Array.isArray(recipe.ingredients) && 
        recipe.ingredients.some(ing => matchesWithTolerance(ing, searchTerm)))
        
    const matchesCategory = appliedCategory === 'all' || recipe.category === appliedCategory
    const matchesAge = appliedAge === 'all' || recipe.ageGroup === appliedAge
    
    return matchesSearch && matchesCategory && matchesAge
  })

  const categories = ['all', ...new Set(recipes.map(recipe => recipe.category))]
  const ageGroups = ['all', ...new Set(recipes.map(recipe => recipe.ageGroup))]

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            Recetas para cada etapa
          </h2>
          <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
            Descubre recetas para la alimentación complementaria, organizadas por edad y categorías
          </p>
        </div>

        <div className="bg-[#F8F5F1] rounded-2xl p-6 mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#5C5C5C]" />
              <Input
                placeholder="Buscar recetas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pl-10 rounded-full border-none bg-white"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger 
                className="rounded-full border-none bg-white"
                onKeyPress={handleKeyPress}
              >
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                {categories.map(category => (
                  <SelectItem key={category} value={category} className="hover:bg-[#647863]/10 hover:text-[#647863] cursor-pointer">
                    {category === 'all' ? 'Todas las categorías' : category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedAge} onValueChange={setSelectedAge}>
              <SelectTrigger 
                className="rounded-full border-none bg-white"
                onKeyPress={handleKeyPress}
              >
                <SelectValue placeholder="Edad" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                {ageGroups.map(age => (
                  <SelectItem key={age} value={age} className="hover:bg-[#647863]/10 hover:text-[#647863] cursor-pointer">
                    {age === 'all' ? 'Todas las edades' : age}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex space-x-2">
              <Button 
                onClick={handleApplyFilters}
                className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full"
              >
                <Filter className="mr-2 h-4 w-4" />
                Filtrar
              </Button>
              <Button 
                onClick={handleClearFilters}
                variant="outline"
                className="border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white rounded-full"
              >
                Limpiar
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto"></div>
            <p className="mt-4 text-[#5C5C5C] font-nunito">Cargando deliciosas recetas...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredRecipes.map(recipe => (
              <RecipeCard 
                key={recipe.id} 
                recipe={recipe} 
                onFavoriteToggle={handleFavoriteToggle}
                onRecipeClick={handleRecipeClick}
                onShare={onShare}
              />
            ))}
          </div>
        )}

        {filteredRecipes.length === 0 && !loading && (
          <div className="text-center py-12">
            <ChefHat className="h-16 w-16 text-[#647863]/30 mx-auto mb-4" />
            <h3 className="text-xl font-poppins font-bold text-[#647863] mb-2">
              No encontramos recetas
            </h3>
            <p className="text-[#5C5C5C] font-nunito">
              Intenta cambiar los filtros o buscar algo diferente
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

// Componente Draggable para comidas (SOLUCIÓN COMPLETA)
const DraggableMeal = ({ meal, id }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: id,
    data: { meal }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        relative bg-white rounded-lg p-4 border-2 border-[#647863]/20 shadow-sm group cursor-grab active:cursor-grabbing
        ${isDragging ? 'opacity-50 scale-95 shadow-lg z-50' : 'hover:shadow-md hover:border-[#647863]/60'}
        transition-all duration-200 min-h-[100px] w-full
      `}
      {...attributes}
      {...listeners}
    >
      <div className="flex flex-col p-4">
        <div className="flex-1">
          {/* TÍTULO UNIFICADO - con validación de estructura */}
          <div className="mb-2">
            <span className="text-[#647863] font-poppins font-semibold text-sm leading-tight block">
              {meal?.data?.title || meal?.title || 'Comida sin título'}
            </span>
          </div>
          
          {/* TIPO DE COMIDA - solo si es receta y tiene categoría */}
          {meal?.type === 'recipe' && meal?.data?.category && (
            <div className="text-xs text-[#647863]/70 font-nunito">
              {meal.data.category}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Componente Droppable para slots (SOLUCIÓN COMPLETA)  
const DroppableSlot = ({ id, day, mealType, meal, onMealClick, onRemoveMeal }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: id,
    data: { day, mealType }
  });

  return (
    <div
      ref={setNodeRef}
      className={`
        min-h-[120px] p-3 rounded-lg border-2 border-dashed border-[#647863]/30 
        ${isOver ? 'border-[#647863] bg-[#647863]/10' : 'hover:border-[#647863] hover:bg-[#647863]/5'}
        transition-colors cursor-pointer bg-white flex flex-col justify-center relative
      `}
    >
      {meal ? (
        <div className="relative">
          <DraggableMeal meal={meal} id={`meal-${day}-${mealType}`} />
          {/* Delete Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveMeal(day, mealType);
            }}
            className="absolute top-2 right-2 opacity-40 hover:opacity-70 text-[#647863] hover:text-[#647863] hover:bg-[#647863]/10 h-5 w-5 p-0 transition-all flex items-center justify-center z-20 rounded-full bg-white/50"
            title="Eliminar comida"
          >
            <span className="text-sm font-normal leading-none">×</span>
          </Button>
        </div>
      ) : (
        <div 
          className="flex-1 flex items-center justify-center text-[#5C5C5C]/50 cursor-pointer"
          onClick={() => onMealClick(day, mealType)}
        >
          <div className="text-center">
            <div className="w-6 h-6 mx-auto mb-1 flex items-center justify-center">
              <span className="text-2xl text-[#5C5C5C]/50 font-light">+</span>
            </div>
            <span className="text-sm font-nunito">Agregar comida</span>
          </div>
        </div>
      )}
    </div>
  );
};

const WeeklyPlannerSection = () => {
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1); // Get Monday of current week
    return monday.toISOString().split('T')[0];
  });
  
  const [weeklyPlan, setWeeklyPlan] = useState(initializeEmptyWeek);

  const [recipes, setRecipes] = useState([]);
  const [showRecipeSelector, setShowRecipeSelector] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState({ day: '', meal: '' });
  const [savedPlans, setSavedPlans] = useState([]);
  
  // Estados para sistema de guardado (FASE 3)
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saving', 'saved', 'error'
  const [lastSaveTime, setLastSaveTime] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Estados para duplicar semana avanzado (FASE 4)
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [targetWeek, setTargetWeek] = useState('');
  const [duplicateConflict, setDuplicateConflict] = useState(null);

  // Estados para limpiar semana (FASE 3)
  const [showClearWeekModal, setShowClearWeekModal] = useState(false);



  // Estado para selector de semanas rápido (PRIORIDAD 3)
  const [availableWeeks, setAvailableWeeks] = useState([]);
  const [showWeeksDropdown, setShowWeeksDropdown] = useState(false);

  // Drag & Drop configuration (RESTORED AND FIXED)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 8,
      },
    })
  );

  // Calculate week range from selectedWeek
  const getWeekRange = (weekStart) => {
    const startDate = new Date(weekStart);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    
    return {
      start: startDate,
      end: endDate,
      startFormatted: startDate.toLocaleDateString('es-ES', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      }),
      endFormatted: endDate.toLocaleDateString('es-ES', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      })
    };
  };

  const currentWeekRange = getWeekRange(selectedWeek);

  // Drag & Drop handler (DEFINITIVE SOLUTION)
  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;
    
    if (!active || !over) return;
    if (active.id === over.id) return;
    
    // Parse IDs
    const activeIdParts = active.id.split('-');
    if (activeIdParts.length < 3 || activeIdParts[0] !== 'meal') return;
    
    const activeDay = activeIdParts[1];
    const activeMeal = activeIdParts[2];
    
    const overIdParts = over.id.split('-');
    if (overIdParts.length < 2) return;
    
    const overDay = overIdParts[0];
    const overMeal = overIdParts[1];
    
    // CRITICAL: Use functional update to avoid stale closures
    setWeeklyPlan(currentPlan => {
      const newPlan = { ...currentPlan };
      
      // Validate source and target exist
      if (!newPlan[activeDay]?.[activeMeal] && newPlan[activeDay]?.[activeMeal] !== null) return currentPlan;
      if (!newPlan[overDay]?.hasOwnProperty(overMeal)) return currentPlan;
      
      // Perform swap
      const mealToMove = newPlan[activeDay][activeMeal];
      const targetMeal = newPlan[overDay][overMeal];
      
      newPlan[activeDay][activeMeal] = targetMeal;
      newPlan[overDay][overMeal] = mealToMove;
      
      return newPlan;
    });
    
    // CRITICAL: Persistence AFTER state update using setTimeout
    setTimeout(() => {
      setWeeklyPlan(currentPlan => {
        // Save current state to localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem(`weeklyPlan_${selectedWeek}`, JSON.stringify(currentPlan));
        }
        
        // Mark as changed
        setHasUnsavedChanges(true);
        
        // Success toast
        toast.success(`Comida movida: ${activeDay}/${activeMeal} → ${overDay}/${overMeal}`, {
          duration: 2500,
          position: 'bottom-right'
        });
        
        return currentPlan; // Don't modify state, just persist
      });
    }, 0);
    
  }, [selectedWeek]);

  const handleMealClick = (day, meal) => {
    setSelectedSlot({ day, meal });
    setShowRecipeSelector(true);
  };

  // Navigate to previous week
  const handlePreviousWeek = () => {
    const currentDate = new Date(selectedWeek);
    currentDate.setDate(currentDate.getDate() - 7);
    const newWeekKey = currentDate.toISOString().split('T')[0];
    setSelectedWeek(newWeekKey);
  };

  // Navigate to next week  
  const handleNextWeek = () => {
    const currentDate = new Date(selectedWeek);
    currentDate.setDate(currentDate.getDate() + 7);
    const newWeekKey = currentDate.toISOString().split('T')[0];
    setSelectedWeek(newWeekKey);
  };

  // Handle date picker change
  const handleDateChange = (dateString) => {
    const selectedDate = new Date(dateString);
    // Calculate Monday of the selected date's week
    const monday = new Date(selectedDate);
    monday.setDate(selectedDate.getDate() - selectedDate.getDay() + 1);
    const mondayString = monday.toISOString().split('T')[0];
    setSelectedWeek(mondayString);
  };

  function initializeEmptyWeek() {
    const days = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
    const meals = ['desayuno', 'snack1', 'almuerzo', 'snack2', 'cena'];
    
    const plan = {};
    days.forEach(day => {
      plan[day] = {};
      meals.forEach(meal => {
        plan[day][meal] = null;
      });
    });
    return plan;
  }

  // Load recipes
  useEffect(() => {
    const loadRecipes = async () => {
      try {
        const response = await fetch('/data-api/recipes');
        if (response.ok) {
          const data = await response.json();
          
          // Load favorites from localStorage
          const favorites = JSON.parse(localStorage.getItem('ibardamom_favorites') || '[]')
          
          // Set isFavorite property based on localStorage
          const recipesWithFavorites = data.map(recipe => ({
            ...recipe,
            isFavorite: favorites.includes(recipe.id)
          }))
          
          setRecipes(recipesWithFavorites);
        }
      } catch (error) {
        console.error('Error loading recipes:', error);
      }
    };
    loadRecipes();
  }, []);

  // Load saved plans
  useEffect(() => {
    const plans = [];
    const weeks = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('weeklyPlan_')) {
        const date = key.replace('weeklyPlan_', '');
        plans.push(date);
        
        // Create week range for dropdown
        const weekRange = getWeekRange(date);
        weeks.push({
          key: date,
          label: `Semana ${weekRange.startFormatted} – ${weekRange.endFormatted}`,
          start: weekRange.start,
          end: weekRange.end
        });
      }
    }
    
    setSavedPlans(plans.sort().reverse());
    
    // Sort weeks by start date and update available weeks
    const sortedWeeks = weeks.sort((a, b) => a.start - b.start);
    setAvailableWeeks(sortedWeeks);
    
  }, [selectedWeek]);

  // Load weekly plan when selectedWeek changes (SSR-SAFE)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`weeklyPlan_${selectedWeek}`);
      setWeeklyPlan(saved ? JSON.parse(saved) : initializeEmptyWeek());
    }
    // Reset save states when loading new week
    setSaveStatus('saved');
    setHasUnsavedChanges(false);
    setLastSaveTime(null);
  }, [selectedWeek]);

  // Close dropdown when clicking outside (PRIORIDAD 3)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showWeeksDropdown && !event.target.closest('.weeks-dropdown-container')) {
        setShowWeeksDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showWeeksDropdown]);

  // Auto-save plan to localStorage whenever it changes (FASE 3)
  useEffect(() => {
    // Solo guardar si hay cambios pendientes
    if (hasUnsavedChanges) {
      setSaveStatus('saving');
      setHasUnsavedChanges(false);
      
      try {
        localStorage.setItem(`weeklyPlan_${selectedWeek}`, JSON.stringify(weeklyPlan));
        
        // Simular delay de guardado para UX realista
        setTimeout(() => {
          setSaveStatus('saved');
          setLastSaveTime(new Date());
          toast.success('Cambios guardados automáticamente', {
            duration: 2000,
            position: 'bottom-right'
          });
        }, 300);
        
      } catch (error) {
        console.error('Error saving to localStorage:', error);
        setSaveStatus('error');
        toast.error('Error al guardar cambios', {
          duration: 3000
        });
      }
    }
  }, [weeklyPlan, selectedWeek, hasUnsavedChanges]);

  const handleSlotClick = (day, meal) => {
    setSelectedSlot({ day, meal });
    setShowRecipeSelector(true);
  };

  const handleAddRecipe = (recipe) => {
    setWeeklyPlan(prev => {
      const newPlan = {
        ...prev,
        [selectedSlot.day]: {
          ...prev[selectedSlot.day],
          [selectedSlot.meal]: {
            type: 'recipe',
            data: recipe
          }
        }
      };
      
      // PERSISTENCIA INMEDIATA
      localStorage.setItem(`weeklyPlan_${selectedWeek}`, JSON.stringify(newPlan));
      
      return newPlan;
    });
    
    setHasUnsavedChanges(true);
    setShowRecipeSelector(false);
    
    toast.success('Receta agregada correctamente', {
      duration: 2000,
      position: 'bottom-right'
    });
  };

  const handleAddCustomMeal = (customText) => {
    if (customText.trim()) {
      setWeeklyPlan(prev => {
        const newPlan = {
          ...prev,
          [selectedSlot.day]: {
            ...prev[selectedSlot.day],
            [selectedSlot.meal]: {
              type: 'custom',
              data: { title: customText.trim() }
            }
          }
        };
        
        // PERSISTENCIA INMEDIATA
        localStorage.setItem(`weeklyPlan_${selectedWeek}`, JSON.stringify(newPlan));
        
        return newPlan;
      });
      
      setHasUnsavedChanges(true);
    }
    setShowRecipeSelector(false);
    
    toast.success('Comida agregada correctamente', {
      duration: 2000,
      position: 'bottom-right'
    });
  };

  const handleRemoveMeal = (day, meal) => {
    setWeeklyPlan(prev => {
      const newPlan = {
        ...prev,
        [day]: {
          ...prev[day],
          [meal]: null
        }
      };
      
      // PERSISTENCIA INMEDIATA
      localStorage.setItem(`weeklyPlan_${selectedWeek}`, JSON.stringify(newPlan));
      
      return newPlan;
    });
    
    setHasUnsavedChanges(true);
    
    toast.success('Comida eliminada', {
      duration: 2000,
      position: 'bottom-right'
    });
  };

  // Función manual de guardado para respaldo (FASE 3)
  const handleManualSave = () => {
    setSaveStatus('saving');
    
    try {
      localStorage.setItem(`weeklyPlan_${selectedWeek}`, JSON.stringify(weeklyPlan));
      
      setTimeout(() => {
        setSaveStatus('saved');
        setLastSaveTime(new Date());
        toast.success('Plan guardado manualmente', {
          duration: 3000,
          position: 'bottom-right'
        });
      }, 500);
      
    } catch (error) {
      console.error('Error saving manually:', error);
      setSaveStatus('error');
      toast.error('Error al guardar manualmente', {
        duration: 3000
      });
    }
  };

  const handleDuplicateWeek = () => {
    // Abrir modal avanzado de duplicación (FASE 4)
    const nextWeek = new Date(selectedWeek);
    nextWeek.setDate(nextWeek.getDate() + 7);
    setTargetWeek(nextWeek.toISOString().split('T')[0]);
    setDuplicateConflict(null);
    setShowDuplicateModal(true);
  };

  // Función para verificar si existe plan en una semana (FASE 4)
  const checkWeekConflict = (weekKey) => {
    const existingPlan = localStorage.getItem(`weeklyPlan_${weekKey}`);
    if (existingPlan) {
      const parsedPlan = JSON.parse(existingPlan);
      // Verificar si tiene alguna comida planificada
      const hasContent = Object.keys(parsedPlan).some(day => 
        Object.keys(parsedPlan[day]).some(meal => parsedPlan[day][meal] !== null)
      );
      return hasContent;
    }
    return false;
  };

  // Función para ejecutar duplicación con validaciones (FASE 4)
  const executeDuplicateWeek = (overwrite = false) => {
    const targetDate = new Date(targetWeek);
    const targetMondayDate = new Date(targetDate);
    // Calcular lunes de la semana seleccionada
    targetMondayDate.setDate(targetDate.getDate() - targetDate.getDay() + 1);
    const targetMondayKey = targetMondayDate.toISOString().split('T')[0];
    
    // Verificar conflicto si no se está sobrescribiendo
    if (!overwrite && checkWeekConflict(targetMondayKey)) {
      const conflictRange = getWeekRange(targetMondayKey);
      setDuplicateConflict({
        weekKey: targetMondayKey,
        range: `${conflictRange.startFormatted} – ${conflictRange.endFormatted}`
      });
      return;
    }
    
    // Proceder con la duplicación
    try {
      localStorage.setItem(`weeklyPlan_${targetMondayKey}`, JSON.stringify(weeklyPlan));
      setSelectedWeek(targetMondayKey);
      setShowDuplicateModal(false);
      
      const targetRange = getWeekRange(targetMondayKey);
      toast.success(`Semana duplicada para ${targetRange.startFormatted}`, {
        duration: 3500,
        position: 'bottom-right'
      });
    } catch (error) {
      console.error('Error duplicating week:', error);
      toast.error('Error al duplicar la semana', {
        duration: 3000
      });
    }
  };

  const handleClearWeek = () => {
    setShowClearWeekModal(true);
  };



  const confirmClearWeek = () => {
    try {
      // Clear all meals for current week
      const emptyWeek = initializeEmptyWeek();
      setWeeklyPlan(emptyWeek);
      
      // Update localStorage
      localStorage.setItem(`weeklyPlan_${selectedWeek}`, JSON.stringify(emptyWeek));
      
      // Close modal and show success message
      setShowClearWeekModal(false);
      
      toast.success('Semana limpiada correctamente', {
        duration: 3000,
        position: 'bottom-right'
      });
      
      // Mark as having changes for auto-save
      setHasUnsavedChanges(true);
      
    } catch (error) {
      console.error('Error clearing week:', error);
      toast.error('Error al limpiar la semana', {
        duration: 3000
      });
    }
  };

  const handleExportToPDF = async () => {
    const weekStart = new Date(selectedWeek);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    try {
      // Crear PDF usando jsPDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // Configuración de colores y fuentes
      const primaryColor = [100, 120, 99]; // #647863 en RGB
      const secondaryColor = [233, 161, 120]; // #E9A178 en RGB
      const textColor = [92, 92, 92]; // #5C5C5C en RGB
      
      // Título principal
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...primaryColor);
      pdf.text('Planificador Semanal', 20, 25);
      
      // Subtítulo con fechas
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(...textColor);
      pdf.text(`Semana del ${weekStart.toLocaleDateString('es-ES')} al ${weekEnd.toLocaleDateString('es-ES')}`, 20, 35);
      
      // Línea separadora
      pdf.setDrawColor(...secondaryColor);
      pdf.setLineWidth(2);
      pdf.line(20, 45, 190, 45);
      
      // Crear tabla manualmente
      const startY = 55;
      const cellHeight = 25;
      const colWidth = 28;
      const dayColWidth = 30;
      
      // Headers de la tabla
      pdf.setFillColor(...primaryColor);
      pdf.rect(20, startY, dayColWidth, 12, 'F');
      pdf.rect(20 + dayColWidth, startY, colWidth, 12, 'F');
      pdf.rect(20 + dayColWidth + colWidth, startY, colWidth, 12, 'F');
      pdf.rect(20 + dayColWidth + colWidth*2, startY, colWidth, 12, 'F');
      pdf.rect(20 + dayColWidth + colWidth*3, startY, colWidth, 12, 'F');
      pdf.rect(20 + dayColWidth + colWidth*4, startY, colWidth, 12, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Día', 22, startY + 8);
      pdf.text('Desayuno', 22 + dayColWidth, startY + 8);
      pdf.text('Snack AM', 22 + dayColWidth + colWidth, startY + 8);
      pdf.text('Almuerzo', 22 + dayColWidth + colWidth*2, startY + 8);
      pdf.text('Snack PM', 22 + dayColWidth + colWidth*3, startY + 8);
      pdf.text('Cena', 22 + dayColWidth + colWidth*4, startY + 8);
      
      // Filas de datos
      const days = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
      const meals = ['desayuno', 'snack1', 'almuerzo', 'snack2', 'cena'];
      
      days.forEach((day, dayIndex) => {
        const y = startY + 12 + (dayIndex * cellHeight);
        
        // Alternar color de fondo de las filas
        if (dayIndex % 2 === 0) {
          pdf.setFillColor(248, 245, 241);
          pdf.rect(20, y, dayColWidth + colWidth*5, cellHeight, 'F');
        }
        
        // Día
        pdf.setTextColor(...primaryColor);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        pdf.text(day.charAt(0).toUpperCase() + day.slice(1), 22, y + 8);
        
        // Comidas
        meals.forEach((meal, mealIndex) => {
          const x = 22 + dayColWidth + (mealIndex * colWidth);
          const mealData = weeklyPlan[day][meal];
          
          pdf.setTextColor(...textColor);
          pdf.setFontSize(8);
          pdf.setFont('helvetica', 'normal');
          
          if (mealData) {
            const title = mealData.data.title;
            // Dividir texto largo en múltiples líneas
            const lines = pdf.splitTextToSize(title, colWidth - 4);
            lines.slice(0, 3).forEach((line, lineIndex) => {
              pdf.text(line, x, y + 6 + (lineIndex * 4));
            });
          } else {
            pdf.setTextColor(200, 200, 200);
            pdf.text('No planificado', x, y + 8);
          }
        });
        
        // Bordes de la tabla
        pdf.setDrawColor(100, 120, 99);
        pdf.setLineWidth(0.5);
        pdf.rect(20, y, dayColWidth, cellHeight);
        meals.forEach((meal, mealIndex) => {
          pdf.rect(20 + dayColWidth + (mealIndex * colWidth), y, colWidth, cellHeight);
        });
      });
      
      // Pie de página
      pdf.setTextColor(...textColor);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generado desde ibardamom.com · ${new Date().toLocaleDateString('es-ES')}`, 20, 280);
      
      // Guardar PDF
      pdf.save(`planificador-semanal-${selectedWeek}.pdf`);
      
      toast.success('PDF del planificador generado correctamente', {
        duration: 3000
      });
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Error al generar el PDF del planificador', {
        duration: 3000
      });
    }
  };

  const generateShoppingList = async () => {
    const ingredients = [];
    
    Object.keys(weeklyPlan).forEach(day => {
      Object.keys(weeklyPlan[day]).forEach(meal => {
        const mealData = weeklyPlan[day][meal];
        if (mealData && mealData.type === 'recipe' && mealData.data.ingredients) {
          if (typeof mealData.data.ingredients === 'string') {
            mealData.data.ingredients.split(',').forEach(ing => {
              if (ing.trim()) ingredients.push(ing.trim());
            });
          } else if (Array.isArray(mealData.data.ingredients)) {
            ingredients.push(...mealData.data.ingredients);
          }
        }
      });
    });

    // Remove duplicates
    const uniqueIngredients = [...new Set(ingredients)];

    // Categorizar ingredientes
    const categories = {
      'Frutas': [],
      'Verduras': [],
      'Proteínas': [],
      'Lácteos': [],
      'Granos/Cereales': [],
      'Despensa/Especias': [],
      'Otros': []
    };

    // Clasificar ingredientes por categoría (básica)
    uniqueIngredients.forEach(ingredient => {
      const ing = ingredient.toLowerCase();
      if (ing.includes('manzana') || ing.includes('banana') || ing.includes('pera') || 
          ing.includes('fresa') || ing.includes('uva') || ing.includes('naranja') ||
          ing.includes('mango') || ing.includes('piña') || ing.includes('durazno')) {
        categories['Frutas'].push(ingredient);
      } else if (ing.includes('brócoli') || ing.includes('zanahoria') || ing.includes('calabaza') ||
                 ing.includes('espinaca') || ing.includes('apio') || ing.includes('tomate') ||
                 ing.includes('cebolla') || ing.includes('ajo') || ing.includes('lechuga')) {
        categories['Verduras'].push(ingredient);
      } else if (ing.includes('pollo') || ing.includes('pescado') || ing.includes('carne') ||
                 ing.includes('huevo') || ing.includes('salmón') || ing.includes('atún') ||
                 ing.includes('pavo') || ing.includes('jamón')) {
        categories['Proteínas'].push(ingredient);
      } else if (ing.includes('leche') || ing.includes('queso') || ing.includes('yogurt') ||
                 ing.includes('mantequilla') || ing.includes('crema')) {
        categories['Lácteos'].push(ingredient);
      } else if (ing.includes('arroz') || ing.includes('pasta') || ing.includes('pan') ||
                 ing.includes('avena') || ing.includes('quinoa') || ing.includes('harina') ||
                 ing.includes('cereal')) {
        categories['Granos/Cereales'].push(ingredient);
      } else if (ing.includes('sal') || ing.includes('aceite') || ing.includes('vinagre') ||
                 ing.includes('azúcar') || ing.includes('miel') || ing.includes('canela') ||
                 ing.includes('orégano') || ing.includes('comino') || ing.includes('pimienta')) {
        categories['Despensa/Especias'].push(ingredient);
      } else {
        categories['Otros'].push(ingredient);
      }
    });

    try {
      // Crear PDF usando jsPDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // Configuración de colores
      const primaryColor = [100, 120, 99]; // #647863 en RGB
      const secondaryColor = [233, 161, 120]; // #E9A178 en RGB
      const textColor = [92, 92, 92]; // #5C5C5C en RGB
      
      // Título principal
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...primaryColor);
      pdf.text('Lista de Supermercado', 20, 25);
      
      // Subtítulo con fechas
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(...textColor);
      const weekStart = new Date(selectedWeek);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      pdf.text(`Semana del ${weekStart.toLocaleDateString('es-ES')} al ${weekEnd.toLocaleDateString('es-ES')}`, 20, 35);
      
      // Línea separadora
      pdf.setDrawColor(...secondaryColor);
      pdf.setLineWidth(1.5);
      pdf.line(20, 42, 190, 42);
      
      let currentY = 52;
      
      // Iterar por cada categoría
      Object.entries(categories).forEach(([categoryName, items]) => {
        if (items.length > 0) {
          // Verificar si necesitamos una nueva página
          if (currentY > 250) {
            pdf.addPage();
            currentY = 25;
          }
          
          // Título de categoría
          pdf.setFillColor(...primaryColor);
          pdf.rect(20, currentY - 2, 170, 10, 'F');
          pdf.setTextColor(255, 255, 255);
          pdf.setFontSize(12);
          pdf.setFont('helvetica', 'bold');
          pdf.text(categoryName, 22, currentY + 5);
          
          currentY += 15;
          
          // Items de la categoría
          pdf.setTextColor(...textColor);
          pdf.setFontSize(10);
          pdf.setFont('helvetica', 'normal');
          
          items.forEach(item => {
            if (currentY > 270) {
              pdf.addPage();
              currentY = 25;
            }
            
            // Checkbox
            pdf.rect(22, currentY - 3, 3, 3);
            pdf.text(item, 30, currentY);
            currentY += 7;
          });
          
          currentY += 5; // Espacio entre categorías
        }
      });
      
      // Resumen
      if (currentY > 250) {
        pdf.addPage();
        currentY = 25;
      }
      
      currentY += 10;
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...primaryColor);
      pdf.text(`Total de ingredientes únicos: ${uniqueIngredients.length}`, 20, currentY);
      
      // Pie de página
      pdf.setTextColor(...textColor);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Lista generada desde ibardamom.com · ${new Date().toLocaleDateString('es-ES')}`, 20, 285);
      
      // Guardar PDF
      const weekDateStr = selectedWeek; // YYYY-MM-DD format
      pdf.save(`lista-supermercado-${weekDateStr}.pdf`);
      
      toast.success('Lista de supermercado generada correctamente', {
        duration: 3000
      });
      
    } catch (error) {
      console.error('Error generating shopping list PDF:', error);
      toast.error('Error al generar la lista de supermercado', {
        duration: 3000
      });
    }
  };

  const getMealLabel = (meal) => {
    const labels = {
      desayuno: 'Desayuno',
      snack1: 'Snack AM',
      almuerzo: 'Almuerzo', 
      snack2: 'Snack PM',
      cena: 'Cena'
    };
    return labels[meal] || meal;
  };

  const days = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const meals = ['desayuno', 'snack1', 'almuerzo', 'snack2', 'cena'];

  return (
    <section className="py-16 bg-gradient-to-br from-[#F8F5F1] to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4 flex items-center justify-center">
            <CalendarDays className="mr-3 h-10 w-10 text-[#E9A178]" />
            Planificador Semanal
          </h2>
          
          {/* Encabezado de semana actual */}
          <div className="bg-[#647863] text-white px-6 py-3 rounded-lg inline-block mb-6 shadow-lg">
            <span className="text-lg font-poppins font-semibold">
              Semana actual: {currentWeekRange.startFormatted} – {currentWeekRange.endFormatted}
            </span>
          </div>
          
          <div className="max-w-3xl mx-auto space-y-4">
            <p className="text-xl text-[#647863] font-poppins font-semibold">
              Organiza tu semana con amor (y sin estrés)
            </p>
            <p className="text-lg text-[#5C5C5C] font-nunito">
              Planifica desayuno, almuerzo, cena y snacks para cada día.
              Puedes elegir recetas de @ibardamom o escribir las tuyas.
            </p>
            <p className="text-[#5C5C5C] font-nunito">
              Guarda tus planes, duplica semanas y descárgalas en PDF para tenerlas a mano.
            </p>
          </div>
        </div>

        {/* Navigation and action controls - RESPONSIVE VERSION */}
        <Card className="mb-8 bg-white border-none shadow-lg">
          <CardHeader className="pb-4">
            {/* Barra de controles principal */}
            <div className="flex flex-col space-y-4">
              
              {/* Bloque izquierdo - Navegación de fechas */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-start gap-3">
                
                {/* Navegación con flechas - Responsive */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                  <Button 
                    onClick={handlePreviousWeek}
                    variant="outline" 
                    size="sm"
                    className="border-[#647863] text-[#647863] hover:bg-[#647863] hover:text-white w-full sm:w-auto"
                  >
                    ← Semana anterior
                  </Button>
                  
                  <Button 
                    onClick={handleNextWeek}
                    variant="outline" 
                    size="sm"
                    className="border-[#647863] text-[#647863] hover:bg-[#647863] hover:text-white w-full sm:w-auto"
                  >
                    Semana siguiente →
                  </Button>
                </div>

                {/* Selector de fecha manual - Responsive */}
                <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                  <label className="font-poppins font-semibold text-[#647863] text-sm">
                    Ir a fecha:
                  </label>
                  <Input
                    type="date"
                    value={selectedWeek}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="border-[#647863]/30 focus:border-[#647863] w-full sm:w-40"
                  />
                </div>

                {/* Selector de semanas rápido - Responsive */}
                {availableWeeks.length > 0 && (
                  <div className="relative weeks-dropdown-container w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowWeeksDropdown(!showWeeksDropdown)}
                      className="border-[#647863]/50 text-[#647863] hover:bg-[#647863]/10 flex items-center relative w-full sm:w-auto justify-between sm:justify-center"
                      style={{
                        paddingRight: '2rem'
                      }}
                    >
                      <span className="sm:hidden">Semanas</span>
                      <span className="hidden sm:inline">Semanas guardadas</span>
                      <span 
                        className="ml-2 inline-block w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-current"
                        style={{
                          transform: showWeeksDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s'
                        }}
                      />
                    </Button>
                    
                    {showWeeksDropdown && (
                      <div className="absolute top-full left-0 mt-2 w-full sm:w-64 bg-white border border-[#647863]/20 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                        {availableWeeks.map((week) => (
                          <button
                            key={week.key}
                            onClick={() => {
                              setSelectedWeek(week.key);
                              setShowWeeksDropdown(false);
                            }}
                            className={`
                              w-full px-4 py-3 text-left text-sm hover:bg-[#647863]/5 transition-colors
                              ${selectedWeek === week.key ? 'bg-[#647863]/10 text-[#647863] font-semibold' : 'text-[#5C5C5C]'}
                            `}
                          >
                            {week.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Línea de estatus y acciones - Responsive */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {/* Status de guardado */}
                <div className="flex items-center">
                  {saveStatus === 'saving' && (
                    <div className="flex items-center text-yellow-600 text-sm">
                      <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                      Guardando...
                    </div>
                  )}
                  {saveStatus === 'saved' && (
                    <div className="flex items-center text-green-600 text-sm">
                      <span className="w-4 h-4 mr-2 flex items-center justify-center text-green-600 font-bold">✓</span>
                      Guardado {lastSaveTime && `(${lastSaveTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })})`}
                    </div>
                  )}
                  {saveStatus === 'error' && (
                    <div className="flex items-center text-red-600 text-sm">
                      <span className="w-4 h-4 mr-2 flex items-center justify-center text-red-600 font-bold">×</span>
                      Error al guardar
                    </div>
                  )}
                </div>

                {/* Botones de acción - Grid responsive */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap gap-2">
                  {/* Botones secundarios - outline */}
                  <Button 
                    onClick={handleManualSave}
                    variant="outline" 
                    size="sm"
                    disabled={saveStatus === 'saving'}
                    className="border-[#647863] text-[#647863] hover:bg-[#647863] hover:text-white disabled:opacity-50 text-xs sm:text-sm"
                  >
                    Guardar
                  </Button>
                  
                  <Button 
                    onClick={handleDuplicateWeek}
                    variant="outline" 
                    size="sm"
                    className="border-[#647863] text-[#647863] hover:bg-[#647863] hover:text-white text-xs sm:text-sm"
                  >
                    Duplicar
                  </Button>
                  
                  <Button 
                    onClick={handleClearWeek}
                    variant="outline" 
                    size="sm"
                    className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-xs sm:text-sm"
                  >
                    Limpiar
                  </Button>
                  
                  {/* Botones principales - color fuerte */}
                  <Button 
                    onClick={generateShoppingList}
                    size="sm"
                    className="bg-[#647863] hover:bg-[#647863]/90 text-white text-xs sm:text-sm col-span-1"
                  >
                    Lista Compras
                  </Button>
                  
                  <Button 
                    onClick={handleExportToPDF}
                    size="sm"
                    className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white text-xs sm:text-sm col-span-1"
                  >
                    PDF
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Textos aclaratorios debajo - tipografía responsive */}
            <div className="mt-4 space-y-1">
              <p className="text-xs text-gray-500 font-nunito">
                Tip: Selecciona cualquier día de la semana y automáticamente se mostrará la semana completa
              </p>
              <p className="text-xs text-gray-500 font-nunito hidden sm:block">
                Duplicar copiará a la semana que inicia el {(() => {
                  const nextWeek = new Date(selectedWeek);
                  nextWeek.setDate(nextWeek.getDate() + 7);
                  return nextWeek.toLocaleDateString('es-ES', { 
                    day: '2-digit', 
                    month: '2-digit', 
                    year: 'numeric' 
                  });
                })()}
              </p>
            </div>
          </CardHeader>
        </Card>

        {/* Weekly planner GRID (DRAG & DROP RESTORED) - RESPONSIVE VERSION */}
        <DndContext
          sensors={sensors}
          collisionDetection={rectIntersection}
          onDragEnd={handleDragEnd}
        >
          {/* Desktop Version - Hidden on mobile */}
          <Card className="bg-white border-none shadow-lg overflow-hidden hidden lg:block">
            <CardContent className="p-4">
              {/* Header row */}
              <div className="grid grid-cols-6 gap-2 mb-4">
                <div className="font-poppins font-semibold text-[#647863] text-center py-2">
                  Día
                </div>
                {meals.map(meal => (
                  <div key={meal} className="font-poppins font-semibold text-[#647863] text-center py-2 text-sm xl:text-base">
                    {getMealLabel(meal)}
                  </div>
                ))}
              </div>
              
              {/* Days rows */}
              {days.map((day, dayIndex) => (
                <div key={day} className={`grid grid-cols-6 gap-2 mb-2 p-2 rounded-lg ${dayIndex % 2 === 0 ? 'bg-[#F8F5F1]/30' : 'bg-white'}`}>
                  <div className="font-poppins font-semibold text-[#647863] capitalize py-4 flex items-center text-sm xl:text-base">
                    {day}
                  </div>
                  {meals.map(meal => {
                    const slotId = `${day}-${meal}`;
                    const meal_data = weeklyPlan[day][meal];
                    return (
                      <DroppableSlot
                        key={`${slotId}-${meal_data ? meal_data.data?.title || 'empty' : 'empty'}-${JSON.stringify(meal_data)}`}
                        id={slotId}
                        day={day}
                        mealType={meal}
                        meal={meal_data}
                        onMealClick={handleMealClick}
                        onRemoveMeal={handleRemoveMeal}
                      />
                    );
                  })}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Mobile Version - Card layout per day */}
          <div className="lg:hidden space-y-4">
            {days.map((day, dayIndex) => (
              <Card key={day} className="bg-white border-none shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-poppins font-bold text-[#647863] capitalize">
                    {day}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {meals.map(meal => {
                      const slotId = `${day}-${meal}`;
                      const meal_data = weeklyPlan[day][meal];
                      return (
                        <div key={meal} className="border border-[#647863]/20 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-poppins font-semibold text-[#647863] text-sm">
                              {getMealLabel(meal)}
                            </h4>
                          </div>
                          <DroppableSlot
                            id={slotId}
                            day={day}
                            mealType={meal}
                            meal={meal_data}
                            onMealClick={handleMealClick}
                            onRemoveMeal={handleRemoveMeal}
                            isMobile={true}
                          />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DndContext>

        {/* Recipe/Custom meal selector modal */}
        {showRecipeSelector && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4">
            <Card className="w-full max-w-5xl h-[90vh] overflow-hidden bg-white shadow-2xl flex flex-col">
              <CardHeader className="bg-[#647863] text-white flex-shrink-0">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl font-poppins font-bold flex items-center">
                    Agregar a {selectedSlot.day} - {selectedSlot.meal}
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowRecipeSelector(false)}
                    className="text-white hover:bg-white/20"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto bg-white p-6">
                <div className="space-y-6">
                  {/* Custom meal input - PRIORITIZED */}
                  <Card className="border-2 border-[#E9A178] bg-gradient-to-r from-[#E9A178]/5 to-[#647863]/5">
                    <CardHeader>
                      <h3 className="font-poppins font-bold text-[#647863] text-lg mb-0 flex items-center">
                        <Edit3 className="mr-2 h-5 w-5 text-[#E9A178]" />
                        Escribir comida personalizada
                      </h3>
                      <p className="text-sm text-[#5C5C5C] font-nunito">
                        La forma más rápida de planificar. Solo escribe lo que quieres comer.
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex space-x-2">
                          <Input
                            id="custom-meal-input"
                            placeholder="Ej: Puré de manzana, Papilla de avena, Banana machacada..."
                            className="flex-1 border-[#647863]/50 focus:border-[#647863] bg-white"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                handleAddCustomMeal(e.target.value);
                                e.target.value = '';
                              }
                            }}
                          />
                          <Button 
                            onClick={(e) => {
                              const input = document.getElementById('custom-meal-input');
                              handleAddCustomMeal(input.value);
                              input.value = '';
                            }}
                            className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white px-6"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            Agregar
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {['Puré de manzana', 'Bastones de brócoli al vapor', 'Puré de calabaza', 'Papilla de avena', 'Banana machacada', 'Puré de zanahoria'].map(suggestion => (
                            <Button
                              key={suggestion}
                              variant="outline"
                              size="sm"
                              className="text-xs border-[#647863]/30 text-[#647863] hover:bg-[#647863] hover:text-white"
                              onClick={() => {
                                handleAddCustomMeal(suggestion);
                              }}
                            >
                              {suggestion}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Separator className="my-6" />

                  {/* Recipe selector */}
                  <Card className="border-[#647863]/20">
                    <CardHeader>
                      <h3 className="font-poppins font-bold text-[#647863] text-lg mb-0 flex items-center">
                        <ChefHat className="mr-2 h-5 w-5 text-[#E9A178]" />
                        Elegir de las recetas de @ibardamom
                      </h3>
                      <p className="text-sm text-[#5C5C5C] font-nunito">
                        Recetas completas con ingredientes e instrucciones. {recipes.length} recetas disponibles.
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-[600px] overflow-y-auto pr-2">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {recipes.map(recipe => (
                            <Card 
                              key={recipe.id} 
                              className="cursor-pointer hover:shadow-lg transition-all duration-200 border-[#647863]/20 hover:border-[#647863] hover:scale-[1.02]"
                              onClick={() => handleAddRecipe(recipe)}
                            >
                              <CardContent className="p-4">
                                <img 
                                  src={recipe.image} 
                                  alt={recipe.title}
                                  className="w-full h-32 object-cover rounded-lg mb-3"
                                />
                                <h4 className="font-poppins font-semibold text-[#647863] mb-2 line-clamp-2">
                                  {recipe.title}
                                </h4>
                                <div className="flex space-x-2 mb-2">
                                  <Badge className="bg-[#647863] text-white text-xs">
                                    {recipe.category}
                                  </Badge>
                                  <Badge variant="outline" className="border-[#E9A178] text-[#E9A178] text-xs">
                                    {recipe.ageGroup}
                                  </Badge>
                                </div>
                                <p className="text-sm text-[#5C5C5C] font-nunito line-clamp-2">
                                  {recipe.description}
                                </p>
                                <div className="mt-2 flex items-center text-xs text-[#5C5C5C]">
                                  <Clock className="mr-1 h-3 w-3" />
                                  {recipe.prepTime ? recipe.prepTime + ' min' : recipe.time || '20 min'}
                                  <Users className="ml-2 mr-1 h-3 w-3" />
                                  {recipe.servings || recipe.portions || '4'} porciones
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                        
                        {recipes.length === 0 && (
                          <div className="text-center py-12">
                            <ChefHat className="h-16 w-16 text-[#647863]/30 mx-auto mb-4" />
                            <h3 className="text-lg font-poppins font-bold text-[#647863] mb-2">
                              No hay recetas disponibles
                            </h3>
                            <p className="text-[#5C5C5C] font-nunito">
                              Las recetas se cargarán automáticamente cuando estén disponibles.
                            </p>
                          </div>
                        )}
                        
                        {recipes.length > 0 && (
                          <div className="text-center py-4 border-t border-[#647863]/10 mt-6">
                            <p className="text-sm text-[#5C5C5C] font-nunito">
                              📚 {recipes.length} recetas de @ibardamom disponibles
                            </p>
                            <p className="text-xs text-[#5C5C5C]/70 font-nunito mt-1">
                              Haz scroll para ver todas las opciones ↑↓
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Advanced Duplicate Week Modal (FASE 4) */}
        {showDuplicateModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4">
            <Card className="w-full max-w-md bg-white shadow-2xl">
              <CardHeader className="bg-[#647863] text-white">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg font-poppins font-bold flex items-center">
                    <Copy className="mr-2 h-5 w-5" />
                    Duplicar Semana
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowDuplicateModal(false)}
                    className="text-white hover:bg-white/20"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-poppins font-semibold text-[#647863] mb-2">
                    Selecciona la fecha de destino:
                  </label>
                  <Input
                    type="date"
                    value={targetWeek}
                    onChange={(e) => {
                      setTargetWeek(e.target.value);
                      setDuplicateConflict(null); // Reset conflict when changing date
                    }}
                    className="border-[#647863]/30 focus:border-[#647863] w-full"
                  />
                  <p className="text-xs text-[#5C5C5C] mt-1">
                    Se copiará a la semana que contenga esta fecha
                  </p>
                </div>

                {/* Conflict warning */}
                {duplicateConflict && (
                  <div className="border-2 border-red-200 bg-red-50 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <span className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0 flex items-center justify-center font-bold">!</span>
                      <div className="flex-1">
                        <h4 className="font-poppins font-semibold text-red-800 mb-1">
                          Ya existe un plan en esa semana
                        </h4>
                        <p className="text-sm text-red-700">
                          La semana {duplicateConflict.range} ya tiene comidas planificadas.
                        </p>
                        <div className="flex gap-2 mt-3">
                          <Button 
                            size="sm"
                            variant="outline" 
                            onClick={() => setDuplicateConflict(null)}
                            className="text-red-600 border-red-300 hover:bg-red-50"
                          >
                            Elegir otra fecha
                          </Button>
                          <Button 
                            size="sm"
                            onClick={() => executeDuplicateWeek(true)}
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            Sobrescribir
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Preview info */}
                {targetWeek && !duplicateConflict && (
                  <div className="bg-[#647863]/5 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-[#647863]" />
                      <span className="text-sm text-[#647863] font-nunito">
                        Se duplicará a la semana: {(() => {
                          const range = getWeekRange(targetWeek);
                          return `${range.startFormatted} – ${range.endFormatted}`;
                        })()}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4">
                  <Button 
                    variant="outline"
                    onClick={() => setShowDuplicateModal(false)}
                    className="border-[#647863]/30 text-[#647863]"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    onClick={() => executeDuplicateWeek(false)}
                    disabled={!targetWeek}
                    className="bg-[#647863] hover:bg-[#647863]/90 text-white"
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Duplicar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Clear Week Confirmation Modal */}
        {showClearWeekModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4">
            <Card className="w-full max-w-md bg-white shadow-2xl">
              <CardHeader className="bg-red-500 text-white">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg font-poppins font-bold flex items-center">
                    <Trash2 className="mr-2 h-5 w-5" />
                    Limpiar Semana
                  </CardTitle>
                  <Button 
                    variant="ghost" 
                    onClick={() => setShowClearWeekModal(false)}
                    className="text-white hover:bg-white/20"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <p className="text-[#5C5C5C] font-nunito">
                    ¿Estás seguro de que deseas limpiar toda la semana?
                  </p>
                  
                  <div className="bg-red-50 rounded-lg p-3 border border-red-200">
                    <p className="text-sm text-red-700 font-nunito">
                      <strong>Semana a limpiar:</strong><br/>
                      {currentWeekRange.startFormatted} – {currentWeekRange.endFormatted}
                    </p>
                  </div>
                  
                  <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                    <p className="text-sm text-amber-800 font-nunito">
                      Esta acción eliminará todas las comidas planificadas para esta semana y no se puede deshacer.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button 
                    variant="outline"
                    onClick={() => setShowClearWeekModal(false)}
                    className="border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    onClick={confirmClearWeek}
                    className="bg-red-500 hover:bg-red-600 text-white"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Limpiar Semana
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}


      </div>
    </section>
  );
};

const CheckoutModal = ({ isOpen, onClose, items = [], onPaymentSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('yappy')  
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'Panamá'
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setCustomerInfo(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handlePayPalPayment = async () => {
    if (!customerInfo.name || !customerInfo.email) {
      console.log('Por favor completa la información de contacto')
      return
    }

    setIsProcessing(true)
    try {
      console.log('🔵 PayPal: Starting payment process')
      console.log('🔵 PayPal: Customer info:', customerInfo)
      console.log('🔵 PayPal: Items to send:', JSON.stringify(items, null, 2))
      
      // Make sure we have valid items
      if (!items || items.length === 0) {
        throw new Error('No items to purchase')
      }

      // Validate items have required fields
      const validatedItems = items.map(item => {
        if (!item.id) {
          throw new Error(`Item missing ID: ${JSON.stringify(item)}`)
        }
        if (!item.name && !item.title) {
          throw new Error(`Item missing name/title: ${JSON.stringify(item)}`)
        }
        if (!item.price || isNaN(parseFloat(item.price))) {
          throw new Error(`Item has invalid price: ${JSON.stringify(item)}`)
        }
        
        return {
          id: String(item.id),
          name: String(item.name || item.title),
          price: parseFloat(item.price),
          quantity: parseInt(item.quantity) || 1
        }
      })

      const requestPayload = {
        items: validatedItems,
        shipping: 0,
      }
      
      console.log('🔵 PayPal: Final request payload:', JSON.stringify(requestPayload, null, 2))

      const response = await fetch('/data-api/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestPayload),
      })

      console.log('🔵 PayPal: Response received')
      console.log('🔵 PayPal: Response status:', response.status)
      console.log('🔵 PayPal: Response ok:', response.ok)
      console.log('🔵 PayPal: Response statusText:', response.statusText)
      console.log('🔵 PayPal: Response headers:', Object.fromEntries(response.headers.entries()))

      // Get the response as text first to see what we're actually getting
      const responseText = await response.text()
      console.log('🔵 PayPal: Raw response text:', responseText)
      console.log('🔵 PayPal: Response text length:', responseText.length)

      if (!response.ok) {
        console.error('❌ PayPal: HTTP Error', response.status, response.statusText)
        console.error('❌ PayPal: Error response body:', responseText)
        
        let errorMessage = `HTTP ${response.status}`
        if (response.statusText) {
          errorMessage += `: ${response.statusText}`
        }
        if (responseText && responseText.trim()) {
          errorMessage += ` - ${responseText.substring(0, 200)}`
        }
        
        throw new Error(errorMessage)
      }

      // Try to parse as JSON
      let orderData
      try {
        if (!responseText || responseText.trim().length === 0) {
          throw new Error('Empty response from server')
        }
        orderData = JSON.parse(responseText)
        console.log('🔵 PayPal: Parsed order data:', orderData)
      } catch (parseError) {
        console.error('🔵 PayPal: JSON parse error:', parseError)
        console.error('🔵 PayPal: Raw text that failed to parse:', responseText)
        throw new Error(`Invalid JSON response: ${responseText.substring(0, 200)}...`)
      }
      
      if (orderData && orderData.id) {
        console.log('✅ PayPal: Order created successfully:', orderData.id)
        
        // Simulate successful payment for testing
        const simulatedOrderData = {
          id: orderData.id,
          status: 'COMPLETED',
          method: 'paypal',
          customer: customerInfo,
          items: items,
          total: items.reduce((total, item) => total + (item.price * item.quantity), 0)
        }
        
        onPaymentSuccess(simulatedOrderData)
        onClose()
        
      } else {
        throw new Error(`Invalid order response: ${JSON.stringify(orderData)}`)
      }
    } catch (error) {
      console.error('❌ PayPal error:', error)
      console.error('❌ PayPal error stack:', error.stack)
      
      // Show user-friendly error message
      setError('Tuvimos un pequeño problema al procesar tu pago con PayPal. Por favor intenta de nuevo o usa Yappy. Si el problema persiste, contáctanos.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleACH = async () => {
    if (!customerInfo.name || !customerInfo.email) {
      console.log('Por favor completa la información de contacto')
      return
    }

    setIsProcessing(true)
    try {
      // Simulate ACH process
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const orderData = {
        method: 'ach',
        customer: customerInfo,
        items: items,
        total: items.reduce((total, item) => total + (item.price * item.quantity), 0),
        bankInfo: {
          beneficiary: 'INGRITH MARISABEL BARDAYAN ROJAS',
          bank: 'Banco General',
          accountType: 'Cuenta de ahorros',
          accountNumber: '0472975551600'
        }
      }
      
      onPaymentSuccess(orderData)
      onClose()
      // Success message now handled by handlePaymentSuccess
    } catch (error) {
      console.error('ACH error:', error)
      setError('Error procesando la orden. Por favor intenta de nuevo.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleYappyPayment = async () => {
    if (!customerInfo.name || !customerInfo.email) {
      console.log('Por favor completa la información de contacto')
      return
    }

    setIsProcessing(true)
    try {
      // Simulate Yappy payment process
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const orderData = {
        method: 'yappy',
        customer: customerInfo,
        items: items,
        total: items.reduce((total, item) => total + (item.price * item.quantity), 0),
        yappyNumber: '6676-1798'
      }
      
      onPaymentSuccess(orderData)
      onClose()
    } catch (error) {
      console.error('Yappy payment error:', error)
      console.error('Error procesando el pago. Inténtalo de nuevo.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  const total = items.reduce((total, item) => total + (item.price * item.quantity), 0)

  return (
    <>
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={onClose}
      />
      
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl">
          <CardHeader className="border-b">
            <CardTitle className="text-xl font-poppins font-bold text-[#647863] flex items-center justify-between">
              Finalizar Compra
              <Button variant="ghost" size="sm" onClick={onClose}>
                ✕
              </Button>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Error Message */}
              {error && (
                <div className="md:col-span-2 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}
              
              {/* Customer Information */}
              <div className="space-y-4">
                <h3 className="font-poppins font-semibold text-[#647863] text-lg">Información de contacto</h3>
                
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Nombre completo *
                  </label>
                  <Input
                    type="text"
                    name="name"
                    value={customerInfo.name}
                    onChange={handleInputChange}
                    className="rounded-full"
                    placeholder="Tu nombre completo"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Email *
                  </label>
                  <Input
                    type="email"
                    name="email"
                    value={customerInfo.email}
                    onChange={handleInputChange}
                    className="rounded-full"
                    placeholder="tu@email.com"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Teléfono
                  </label>
                  <Input
                    type="tel"
                    name="phone"
                    value={customerInfo.phone}
                    onChange={handleInputChange}
                    className="rounded-full"
                    placeholder="+507 1234-5678"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Dirección
                  </label>
                  <Input
                    type="text"
                    name="address"
                    value={customerInfo.address}
                    onChange={handleInputChange}
                    className="rounded-full"
                    placeholder="Tu dirección"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#5C5C5C] mb-2">
                    Ciudad
                  </label>
                  <Input
                    type="text"
                    name="city"
                    value={customerInfo.city}
                    onChange={handleInputChange}
                    className="rounded-full"
                    placeholder="Tu ciudad"
                  />
                </div>
              </div>

              {/* Order Summary and Payment */}
              <div className="space-y-4">
                <h3 className="font-poppins font-semibold text-[#647863] text-lg">Resumen del pedido</h3>
                
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center p-3 bg-[#F8F5F1] rounded-lg">
                      <div>
                        <p className="font-medium text-[#647863] text-sm">{item.name}</p>
                        <p className="text-xs text-[#5C5C5C]">Cantidad: {item.quantity}</p>
                      </div>
                      <p className="font-bold text-[#647863] text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                  
                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span className="text-[#647863]">Total:</span>
                      <span className="text-[#647863]">${total.toFixed(2)} USD</span>
                    </div>
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="space-y-4">
                  <h3 className="font-poppins font-semibold text-[#647863] text-lg">Método de pago</h3>
                  
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-[#F8F5F1]">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="yappy"
                        checked={paymentMethod === 'yappy'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="text-[#647863]"
                      />
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-[#647863]">Yappy</span>
                        <span className="text-sm text-[#5C5C5C]">- Transferencia a 6676-1798</span>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-[#F8F5F1]">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="ach"
                        checked={paymentMethod === 'ach'}
                        onChange={(e) => setPaymentMethod(e.target.value)}  
                        className="text-[#647863]"
                      />
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-[#647863]">ACH</span>
                        <span className="text-sm text-[#5C5C5C]">- Banco General</span>
                      </div>
                    </label>
                    
                    <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-[#F8F5F1]">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="paypal"
                        checked={paymentMethod === 'paypal'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="text-[#647863]"
                      />
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-[#647863]">PayPal</span>
                        <span className="text-sm text-[#5C5C5C]">- Pago seguro con tarjeta</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Payment Button */}
                <div className="pt-4">
                  {paymentMethod === 'yappy' ? (
                    <Button 
                      onClick={handleYappyPayment}
                      disabled={isProcessing}
                      className="w-full bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full py-3"
                      size="lg"
                    >
                      {isProcessing ? 'Procesando...' : `Pagar con Yappy - $${total.toFixed(2)}`}
                    </Button>
                  ) : paymentMethod === 'ach' ? (
                    <Button 
                      onClick={handleACH}
                      disabled={isProcessing}
                      className="w-full bg-[#2563eb] hover:bg-[#2563eb]/90 text-white rounded-full py-3"
                      size="lg"
                    >
                      {isProcessing ? 'Procesando...' : `Pagar con ACH - $${total.toFixed(2)}`}
                    </Button>
                  ) : (
                    <div className="w-full">
                      <PayPalButton 
                        items={items.map(item => ({
                          id: item.id,
                          quantity: item.quantity || 1
                        }))}
                        customerInfo={customerInfo}
                        onSuccess={(paymentData) => {
                          console.log('✅ PayPal payment successful:', paymentData);
                          onPaymentSuccess({
                            ...paymentData,
                            method: 'paypal',
                            customer: customerInfo
                          });
                          onClose();
                        }}
                        onError={(error) => {
                          console.error('❌ PayPal payment error:', error);
                          setError('Error en el pago con PayPal. Por favor intenta de nuevo.');
                        }}
                        disabled={!customerInfo.name || !customerInfo.email || isProcessing}
                      />
                    </div>
                  )}
                  
                  {paymentMethod === 'yappy' && (
                    <div className="mt-3 p-3 bg-[#E9A178]/10 rounded-lg">
                      <p className="text-sm text-[#5C5C5C]">
                        <strong>Instrucciones:</strong> Enviar comprobante de pago al <strong>6676-1798</strong>. Una vez confirmado el pago recibirás la información de descarga.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'ach' && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-[#5C5C5C] mb-2">
                        <strong>Datos para ACH:</strong>
                      </p>
                      <div className="text-sm text-[#5C5C5C] space-y-1">
                        <p><strong>Beneficiario:</strong> INGRITH MARISABEL BARDAYAN ROJAS</p>
                        <p><strong>Banco:</strong> Banco General</p>
                        <p><strong>Tipo:</strong> Cuenta de ahorros</p>
                        <p><strong>Número:</strong> 0472975551600</p>
                      </div>
                      <p className="text-sm text-[#5C5C5C] mt-2">
                        <strong>Instrucciones:</strong> Realiza el ACH y envía el comprobante al <strong>6676-1798</strong>. Una vez confirmado recibirás la información de descarga.
                      </p>
                    </div>
                  )}
                  
                  {paymentMethod === 'paypal' && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-[#5C5C5C]">
                        <strong>PayPal:</strong> Se abrirá una ventana nueva para completar el pago de forma segura. Los productos digitales se envían por email tras confirmar el pago.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <p className="text-xs text-[#5C5C5C] text-center mt-6">
              Los productos digitales se descargan inmediatamente tras confirmar el pago.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

const Footer = ({ onNavigate }) => {
  return (
    <footer className="bg-[#647863] text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-white/10 p-2 rounded-full">
                <img 
                  src="https://customer-assets.emergentagent.com/job_baby-food-hub/artifacts/c8icyhos_ChatGPT%20Image%2016%20ago%202025%2C%2015_43_07.png" 
                  alt="Creciendo Juntos - @ibardamom"
                  className="h-8 w-8 object-contain filter brightness-0 invert drop-shadow-lg"
                />
              </div>
              <span className="text-2xl font-poppins font-bold">Creciendo Juntos</span>
            </div>
            <p className="font-nunito text-white/80">
              Acompañando familias en la alimentación complementaria y maternidad consciente.
            </p>
          </div>
          <div>
            <h4 className="font-poppins font-semibold mb-4">Navegación</h4>
            <ul className="space-y-2 font-nunito text-white/80">
              <li>
                <button 
                  onClick={() => onNavigate('recetas')}
                  className="hover:text-white transition-colors text-left"
                >
                  Recetas
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('tienda')}
                  className="hover:text-white transition-colors text-left"
                >
                  Tienda
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('servicios')}
                  className="hover:text-white transition-colors text-left"
                >
                  Servicios
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('blog')}
                  className="hover:text-white transition-colors text-left"
                >
                  Blog
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-poppins font-semibold mb-4">Recursos</h4>
            <ul className="space-y-2 font-nunito text-white/80">
              <li>
                <button 
                  onClick={() => {
                    if (isShopifyMode) {
                      // En modo Shopify: redirigir a la sección tienda que muestra widgets de Shopify
                      setActiveSection('tienda')
                    } else {
                      // En modo Emergent: ir a la página específica del ebook
                      window.location.href = '/producto/ebook-alimentacion-complementaria'
                    }
                  }}
                  className="hover:text-white transition-colors text-left"
                >
                  Ebook Alimentación
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('recetas')}
                  className="hover:text-white transition-colors text-left"
                >
                  Guías BLW
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('faq')}
                  className="hover:text-white transition-colors text-left"
                >
                  FAQ
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onNavigate('contacto')}
                  className="hover:text-white transition-colors text-left"
                >
                  Newsletter
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-poppins font-semibold mb-4">Contacto</h4>
            <div className="space-y-3">
              <a 
                href="mailto:hola@ibardamom.com"
                className="font-nunito text-white/80 mb-2 hover:text-white transition-colors cursor-pointer"
              >
                hola@ibardamom.com
              </a>
              <a 
                href="https://www.instagram.com/ibardamom/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 font-nunito text-white/80 hover:text-white transition-colors"
              >
                <Instagram className="h-5 w-5" />
                <span>@ibardamom</span>
              </a>
            </div>
          </div>
        </div>
        <Separator className="my-8 bg-white/20" />
        <div className="text-center font-nunito text-white/60">
          <p>© 2024 Creciendo Juntos. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const { user, isAuthenticated } = useAuth()
  const { isShopifyMode } = useShopifyMode()
  const router = useRouter()
  const [activeSection, setActiveSection] = useState('inicio')
  const [cart, setCart] = useState([])

  // Load cart from localStorage and listen for updates
  useEffect(() => {
    // Load cart from localStorage on mount
    const loadCartFromStorage = () => {
      try {
        const storedCart = localStorage.getItem('cart')
        if (storedCart) {
          setCart(JSON.parse(storedCart))
        }
      } catch (error) {
        console.error('Error loading cart from localStorage:', error)
        setCart([])
      }
    }

    loadCartFromStorage()

    // Listen for cart updates from other pages (PDP, cart page)
    const handleCartUpdate = () => {
      loadCartFromStorage()
    }

    window.addEventListener('cartUpdated', handleCartUpdate)
    window.addEventListener('storage', loadCartFromStorage) // Listen for localStorage changes from other tabs

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate)
      window.removeEventListener('storage', loadCartFromStorage)
    }
  }, [])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareRecipe, setShareRecipe] = useState(null)
  const [paymentSuccessMessage, setPaymentSuccessMessage] = useState({ show: false, message: '' })
  const [orders, setOrders] = useState([])
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const today = new Date()
    const monday = new Date(today.setDate(today.getDate() - today.getDay() + 1))
    return monday.toISOString().split('T')[0]
  })
  const [weekPlan, setWeekPlan] = useState({})
  
  // Product detail modal state
  const [isProductDetailOpen, setIsProductDetailOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  
  // Function to open product detail modal
  const handleOpenProductDetail = (product) => {
    setSelectedProduct(product)
    setIsProductDetailOpen(true)
  }
  
  // Function to close product detail modal
  const handleCloseProductDetail = () => {
    setIsProductDetailOpen(false)
    setSelectedProduct(null)
  }

  // Function to check if user has Gold Plan
  const hasGoldPlan = () => {
    if (!user || !orders || orders.length === 0) return false
    
    // Check if user has purchased any Gold Plan or high-value service
    return orders.some(order => 
      order.customerInfo?.email === user.email &&
      order.paymentStatus === 'paid' &&
      (
        order.items?.some(item => 
          item.name?.toLowerCase().includes('gold') ||
          item.name?.toLowerCase().includes('premium') ||
          item.name?.toLowerCase().includes('asesoría personalizada') ||
          item.price >= 50 // Consider high-value services as Gold
        )
      )
    )
  }

  // Load user orders when user changes
  useEffect(() => {
    const loadUserOrders = async () => {
      if (!user) {
        setOrders([])
        return
      }

      try {
        const response = await fetch('/data-api/orders')
        if (response.ok) {
          const allOrders = await response.json()
          // Filter orders for current user
          const userOrders = allOrders.filter(order => 
            order.customerInfo?.email === user.email
          )
          setOrders(userOrders)
        }
      } catch (error) {
        console.error('Error loading user orders:', error)
        setOrders([])
      }
    }

    loadUserOrders()
  }, [user])

  // Handle custom navigation events from blog buttons
  useEffect(() => {
    const handleNavigateToServices = () => setActiveSection('servicios')
    const handleNavigateToStore = () => setActiveSection('tienda')
    
    window.addEventListener('navigateToServices', handleNavigateToServices)
    window.addEventListener('navigateToStore', handleNavigateToStore)
    
    // Handle direct recipe links from URL parameters
    const urlParams = new URLSearchParams(window.location.search)
    const recipeParam = urlParams.get('recipe')
    
    if (recipeParam) {
      // Navigate to recipes section and potentially open specific recipe
      setActiveSection('recetas')
      
      // Try to find and open the specific recipe
      const loadSpecificRecipe = async () => {
        try {
          const response = await fetch('/data-api/recipes')
          if (response.ok) {
            const data = await response.json()
            const foundRecipe = data.recipes?.find(r => 
              r.id === recipeParam || 
              r.slug === recipeParam ||
              r.title.toLowerCase().includes(recipeParam.toLowerCase().replace('-', ' '))
            )
            
            if (foundRecipe) {
              // Open the specific recipe (this will depend on your RecipeDetailView implementation)
              console.log('Found recipe to open:', foundRecipe.title)
              // You could set a state here to auto-open the recipe detail view
            }
          }
        } catch (error) {
          console.error('Error loading specific recipe:', error)
        }
      }
      
      loadSpecificRecipe()
    }
    
    return () => {
      window.removeEventListener('navigateToServices', handleNavigateToServices)
      window.removeEventListener('navigateToStore', handleNavigateToStore)
    }
  }, [])

  // ===== INVENTORY CONTROL UTILITIES =====
  
  // Get available stock for a specific product variant
  const getAvailableStock = (product, selectedVariant = null) => {
    // For digital products, return unlimited stock (represented as 9999)
    if (product.productType === 'digital') {
      return 9999;
    }
    
    // For physical products, check variant stock or total stock
    if (selectedVariant && product.variants) {
      const variant = product.variants.find(v => v.color === selectedVariant || v.name === selectedVariant);
      return variant ? parseInt(variant.stock || 0) : 0;
    }
    
    // Fallback to total stock
    return parseInt(product.totalStock || 0);
  };

  // Check if product is digital
  const isDigitalProduct = (product) => {
    return product.productType === 'digital' || 
           product.name?.toLowerCase().includes('ebook') ||
           product.category?.toLowerCase().includes('digital');
  };

  // Get maximum allowed quantity for a product
  const getMaxQuantity = (product, selectedVariant = null) => {
    if (isDigitalProduct(product)) {
      return 1; // Digital products limited to 1
    }
    
    return getAvailableStock(product, selectedVariant);
  };

  // Check if quantity is valid for product
  const isValidQuantity = (product, quantity, selectedVariant = null) => {
    const maxQuantity = getMaxQuantity(product, selectedVariant);
    return quantity > 0 && quantity <= maxQuantity;
  };

  // Check if product is out of stock
  const isOutOfStock = (product, selectedVariant = null) => {
    if (isDigitalProduct(product)) {
      return false; // Digital products never out of stock
    }
    
    return getAvailableStock(product, selectedVariant) === 0;
  };

  // Generate stock validation messages
  const getStockMessage = (product, attemptedQuantity, selectedVariant = null) => {
    const maxStock = getAvailableStock(product, selectedVariant);
    const variantName = selectedVariant ? ` (${selectedVariant})` : '';
    
    if (isDigitalProduct(product)) {
      return "Este producto digital ya está en tu carrito.";
    }
    
    if (maxStock === 0) {
      return "No hay stock disponible para la cantidad seleccionada.";
    }
    
    if (attemptedQuantity > maxStock) {
      return `Solo quedan ${maxStock} unidades de ${product.name}${variantName}.`;
    }
    
    return null; // No error
  };

  // Cart management (sync with localStorage) - Updated with inventory control
  const addToCart = (product, quantity = 1, selectedVariant = null) => {
    console.log('🔍 Adding product to cart:', product.name, 'variant:', selectedVariant, 'quantity:', quantity);
    console.log('🛒 Current cart state:', cart);
    
    // ===== INVENTORY VALIDATION =====
    
    // Check if product is digital
    if (isDigitalProduct(product)) {
      // For digital products, check if already in cart (no duplicates allowed)
      const existingDigitalItem = cart.find(item => 
        item.id === product.id && isDigitalProduct(item)
      );
      
      if (existingDigitalItem) {
        toast.error("Este producto digital ya está en tu carrito.");
        return;
      }
      
      // Add digital product with quantity = 1
      const newItem = { 
        ...product, 
        quantity: 1,
        selectedVariant: null,
        productType: 'digital'
      };
      
      const updatedCart = [...cart, newItem];
      setCart(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      window.dispatchEvent(new CustomEvent('cartUpdated'));
      
      setIsCartOpen(true);
      toast.success(`${product.name} agregado al carrito`);
      return;
    }
    
    // For physical products, validate stock BEFORE adding
    const maxStock = getAvailableStock(product, selectedVariant);
    
    // Normalize variant values for comparison (handle undefined, null, empty string)
    const normalizedSelectedVariant = selectedVariant || null;
    
    // CRITICAL FIX: Calculate total quantity across ALL cart items for this product+variant
    let totalCartQuantityForVariant = 0;
    const allItemsForProductVariant = cart.filter(item => {
      const normalizedItemVariant = item.selectedVariant || null;
      const sameProduct = item.id === product.id;
      const sameVariant = normalizedItemVariant === normalizedSelectedVariant;
      return sameProduct && sameVariant;
    });
    
    totalCartQuantityForVariant = allItemsForProductVariant.reduce((sum, item) => sum + item.quantity, 0);
    
    const newTotalQuantity = totalCartQuantityForVariant + quantity;
    
    console.log('📊 Stock validation:', {
      productName: product.name,
      selectedVariant: normalizedSelectedVariant,
      maxStock,
      totalCartQuantityForVariant,
      requestedQuantity: quantity,
      newTotalQuantity,
      existingItems: allItemsForProductVariant.length
    });
    
    // Check stock limits BEFORE adding
    if (maxStock === 0) {
      toast.error("No hay stock disponible para este producto.");
      return;
    }
    
    if (newTotalQuantity > maxStock) {
      const variantName = selectedVariant ? ` (${selectedVariant})` : '';
      toast.error(`Solo quedan ${maxStock} unidades de ${product.name}${variantName}. Ya tienes ${totalCartQuantityForVariant} en tu carrito.`);
      return;
    }
    
    // If there's already an existing item, consolidate quantities instead of creating duplicates
    if (allItemsForProductVariant.length > 0) {
      // Update the first existing item and remove any duplicates
      const updatedCart = cart.map(item => {
        const normalizedItemVariant = item.selectedVariant || null;
        const sameProduct = item.id === product.id;
        const sameVariant = normalizedItemVariant === normalizedSelectedVariant;
        
        if (sameProduct && sameVariant) {
          // Update the first match and mark others for removal
          if (item === allItemsForProductVariant[0]) {
            return { ...item, quantity: newTotalQuantity };
          } else {
            return null; // Mark for removal
          }
        }
        return item;
      }).filter(Boolean); // Remove nulls (duplicates)
      
      setCart(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    } else {
      // Add new item
      const newItem = { 
        ...product, 
        quantity: quantity,
        selectedVariant: normalizedSelectedVariant,
        productType: product.productType || 'physical'
      };
      
      const updatedCart = [...cart, newItem];
      setCart(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    }
    
    // Open cart drawer
    setIsCartOpen(true);
    
    // Show success message
    const variantText = selectedVariant ? ` (${selectedVariant})` : '';
    toast.success(`${product.name}${variantText} agregado al carrito`);
  }

  const removeFromCart = (productId, selectedVariant = null) => {
    const updatedCart = cart.filter(item => 
      !(item.id === productId && (item.selectedVariant || null) === (selectedVariant || null))
    );
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  };

  const updateQuantity = (productId, newQuantity, selectedVariant = null) => {
    if (newQuantity === 0) {
      removeFromCart(productId, selectedVariant)
      return
    }

    // Find the specific cart item (considering variant)
    const cartItem = cart.find(item => 
      item.id === productId && 
      (item.selectedVariant || null) === (selectedVariant || null)
    );

    if (!cartItem) {
      console.error('Cart item not found for update');
      return;
    }

    // For digital products, always keep quantity = 1
    if (isDigitalProduct(cartItem)) {
      toast.info("Los productos digitales tienen cantidad fija de 1.");
      return;
    }

    // For physical products, validate against stock
    const maxStock = getAvailableStock(cartItem, selectedVariant);
    
    if (newQuantity > maxStock) {
      const variantName = selectedVariant ? ` (${selectedVariant})` : '';
      toast.error(`Solo quedan ${maxStock} unidades de ${cartItem.name}${variantName}.`);
      
      // Auto-adjust to maximum available
      if (maxStock > 0) {
        const adjustedCart = cart.map(item =>
          item.id === productId && (item.selectedVariant || null) === (selectedVariant || null)
            ? { ...item, quantity: maxStock }
            : item
        );
        setCart(adjustedCart);
        localStorage.setItem('cart', JSON.stringify(adjustedCart));
        window.dispatchEvent(new CustomEvent('cartUpdated'));
        
        toast.success(`Actualizamos tu carrito. El máximo disponible para ${cartItem.name} es ${maxStock}.`);
      }
      return;
    }

    // Update quantity normally
    const updatedCart = cart.map(item =>
      item.id === productId && (item.selectedVariant || null) === (selectedVariant || null)
        ? { ...item, quantity: newQuantity }
        : item
    );
    
    setCart(updatedCart);
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  };

  const buyNow = (product, selectedVariant = null) => {
    // Use addToCart with inventory validation
    const originalCart = [...cart];
    
    // Attempt to add to cart with validation
    addToCart(product, 1, selectedVariant);
    
    // If successful (cart was updated), proceed to checkout
    setTimeout(() => {
      const updatedCart = JSON.parse(localStorage.getItem('cart') || '[]');
      
      // Check if item was actually added (cart length increased)
      if (updatedCart.length > originalCart.length || 
          updatedCart.some(item => item.id === product.id)) {
        
        toast.success('Producto agregado, redirigiendo al checkout...', {
          duration: 1500
        });
        
        // Navigate to checkout page using router
        setTimeout(() => {
          router.push('/checkout');
        }, 800);
      }
    }, 100);
  };

  const proceedToCheckout = () => {
    setIsCartOpen(false)
    // Navigate to modern checkout page instead of opening modal
    router.push('/checkout')
  }

  const handlePaymentSuccess = async (paymentData) => {
    console.log('Payment successful:', paymentData)
    
    try {
      // Create order in database
      const orderData = {
        id: `ORD-${Date.now()}`,
        customerInfo: paymentData.customer || {
          name: paymentData.payer?.name?.given_name + ' ' + paymentData.payer?.name?.surname || 'Cliente',
          email: paymentData.payer?.email_address || 'cliente@example.com',
          phone: paymentData.customer?.phone || '',
          address: paymentData.customer?.address || ''
        },
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          type: item.productType || 'digital'
        })),
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        paymentMethod: paymentData.method || 'unknown',
        paymentStatus: paymentData.method === 'paypal' ? 'paid' : 'pending',
        orderStatus: 'received',
        createdAt: new Date().toISOString(),
        paymentId: paymentData.id
      }

      // Save order to database
      const response = await fetch('/data-api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      if (response.ok) {
        const savedOrder = await response.json()
        console.log('✅ Order created successfully:', savedOrder.orderNumber)
        
        // Clear cart
        setCart([])
        setIsCheckoutOpen(false)
        
        // Show success message with order number
        setPaymentSuccessMessage({
          show: true,
          message: `¡Gracias por tu compra! Pedido #${savedOrder.orderNumber}`
        })
        
        // If PayPal payment, automatically send download links
        if (paymentData.method === 'paypal') {
          console.log('💌 Sending emails for PayPal payment')
          
          // Send order confirmation email
          try {
            await fetch('/data-api/send-email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'order_confirmation',
                orderData
              })
            })
            
            // Send download links for digital products
            await fetch('/data-api/send-email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'download_links',
                orderData
              })
            })
            
          } catch (emailError) {
            console.error('Error sending emails:', emailError)
            // Don't fail the payment process if emails fail
          }
        } else {
          // For ACH/Yappy, just send order confirmation
          try {
            await fetch('/data-api/send-email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'order_confirmation',
                orderData
              })
            })
          } catch (emailError) {
            console.error('Error sending confirmation email:', emailError)
          }
        }
        
      } else {
        console.error('❌ Failed to create order:', response.status)
        setPaymentSuccessMessage({
          show: true,
          message: 'Error al procesar el pedido. Contacta soporte.'
        })
      }
      
    } catch (error) {
      console.error('❌ Error processing payment:', error)
      setPaymentSuccessMessage({
        show: true,
        message: 'Error al procesar el pedido. Contacta soporte.'
      })
    }
    
    // Hide message after 10 seconds
    setTimeout(() => {
      setPaymentSuccessMessage({ show: false, message: '' })
    }, 10000)
  }

  const getCartItemsCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const toggleCart = () => {
    // Solo se llama en modo Emergent ya que el botón no se muestra en Shopify
    setIsCartOpen(!isCartOpen)
  }

  const openAuthModal = () => {
    setIsAuthModalOpen(true)
  }

  const closeAuthModal = () => {
    setIsAuthModalOpen(false)
  }

  const openAdminPanel = () => {
    setIsAdminPanelOpen(true)
  }

  const closeAdminPanel = () => {
    setIsAdminPanelOpen(false)
  }

  const handleShare = async (recipe) => {
    try {
      // Set the recipe to share and open the modal
      setShareRecipe(recipe)
      setShowShareModal(true)
    } catch (error) {
      console.error('Error in handleShare:', error)
      // Simple fallback if everything fails - use console instead of alert for SSR compatibility
      console.log(`Compartir receta: ${recipe.title}`)
    }
  }

  const renderSection = () => {
    switch(activeSection) {
      case 'inicio':
        return (
          <>
            <HeroCarousel onNavigate={setActiveSection} />
            <DynamicBanner onNavigate={setActiveSection} />
            <QuickAccess onNavigate={setActiveSection} />
            <RecipesPreviewSection onNavigate={setActiveSection} onShare={handleShare} />
          </>
        )
      case 'sobre-mi':
        return <AboutSection onNavigate={setActiveSection} />
      case 'recetas':
        return <RecipesSection onShare={handleShare} />
      case 'planificador':
        return <WeeklyPlannerSection />
      case 'tienda':
        return isShopifyMode ? (
          <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
                  Tienda
                </h2>
                <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
                  Recursos digitales y productos para acompañarte en cada paso de la alimentación complementaria
                </p>
              </div>
              <div className="max-w-4xl mx-auto">
                <ShopifyCollection className="w-full" />
              </div>
              {/* Small Shopify badge at bottom */}
              <div className="mt-8 text-center">
                <div className="inline-flex items-center px-3 py-1 bg-[#647863]/10 border border-[#647863]/20 rounded-full">
                  <Settings className="h-3 w-3 mr-1 text-[#647863]" />
                  <span className="text-xs font-medium text-[#647863]">Powered by Shopify</span>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <StoreSection 
            cart={cart}
            onAddToCart={addToCart}
            onBuyNow={buyNow}
            onRemoveFromCart={removeFromCart}
            onUpdateQuantity={updateQuantity}
            onOpenDetail={handleOpenProductDetail}
          />
        )
      case 'servicios':
        return isShopifyMode ? (
          <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
                  Mis Servicios
                </h2>
                <p className="text-xl text-[#5C5C5C] font-nunito max-w-2xl mx-auto">
                  Servicios personalizados de alimentación complementaria para ti y tu bebé
                </p>
              </div>
              <div className="max-w-4xl mx-auto">
                <ShopifyServicesCollection className="w-full" />
              </div>
              {/* Small Shopify badge at bottom */}
              <div className="mt-8 text-center">
                <div className="inline-flex items-center px-3 py-1 bg-[#647863]/10 border border-[#647863]/20 rounded-full">
                  <Settings className="h-3 w-3 mr-1 text-[#647863]" />
                  <span className="text-xs font-medium text-[#647863]">Powered by Shopify</span>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <ServicesSection onBuyNow={buyNow} onOpenDetail={handleOpenProductDetail} />
        )
      case 'blog':
        return <BlogSection />
      case 'faq':
        return <FAQSection />
      case 'contacto':
        return <ContactSection />
      default:
        return (
          <>
            <HeroCarousel onNavigate={setActiveSection} />
            <QuickAccess onNavigate={setActiveSection} />
            <RecipesPreviewSection onNavigate={setActiveSection} onShare={handleShare} />
          </>
        )
    }
  }

  return (
    <AuthProvider>
      <PayPalScriptProvider options={{ 
        "client-id": process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
        currency: "USD"
      }}>
        <div className="min-h-screen">
          <Navigation 
            activeSection={activeSection} 
            setActiveSection={setActiveSection}
            cartItemsCount={getCartItemsCount()}
            onToggleCart={toggleCart}
            onOpenAuth={openAuthModal}
            onOpenAdmin={openAdminPanel}
            isShopifyMode={isShopifyMode}
          />
          {renderSection()}
          <Footer onNavigate={setActiveSection} />
          
          {/* Cart Sidebar */}
          <Cart 
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onCheckout={proceedToCheckout}
          />

          {/* Checkout Modal */}
          <CheckoutModal 
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            items={cart}
            onPaymentSuccess={handlePaymentSuccess}
          />

          {/* Auth Modal */}
          <AuthModal 
            isOpen={isAuthModalOpen}
            onClose={closeAuthModal}
          />

          {/* Admin Panel */}
          {isAdminPanelOpen && (
            <AdminPanel 
              onClose={closeAdminPanel}
            />
          )}

          {/* Share Modal */}
          <ShareModal 
            isOpen={showShareModal}
            onClose={() => setShowShareModal(false)}
            recipe={shareRecipe}
          />

          {/* Payment Success Message */}
          {paymentSuccessMessage.show && (
            <div className="fixed top-4 right-4 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50">
              <div className="flex items-center space-x-2">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">{paymentSuccessMessage.message}</span>
              </div>
            </div>
          )}

          {/* Product Detail Modal */}
          <ProductDetailModal
            product={selectedProduct}
            isOpen={isProductDetailOpen}
            onClose={handleCloseProductDetail}
            onAddToCart={addToCart}
            onBuyNow={buyNow}
          />
        </div>
      </PayPalScriptProvider>
    </AuthProvider>
  )
}
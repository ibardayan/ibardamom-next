'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import { useShopifyMode } from '../../hooks/useShopifyMode'
import { ShopifyCollection } from '../../components/ShopifyEmbeds'

export default function ProductsPage() {
  const router = useRouter()
  const { isShopifyMode, loading: shopifyLoading } = useShopifyMode()

  if (shopifyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto mb-4"></div>
          <p className="text-[#5C5C5C]">Cargando tienda...</p>
        </div>
      </div>
    )
  }



  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Bar */}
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
              <Link href="/producto" className="text-[#647863] font-medium font-nunito">
                Tienda
              </Link>
              <Link href="/servicio" className="text-[#5C5C5C] hover:text-[#647863] transition-colors font-nunito">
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
                onClick={() => router.push('/')}
                className="text-[#647863] hover:bg-[#647863]/10"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver
              </Button>
              
              <Button 
                onClick={() => router.push('/carrito')}
                className="bg-[#E9A178] hover:bg-[#E9A178]/90 text-white rounded-full"
              >
                Descargar Ebook
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => router.push('/carrito')}
                className="border-[#647863] text-[#647863] hover:bg-[#647863]/10"
              >
                <ShoppingCart className="h-4 w-4 mr-1" />
                Carrito
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Page Header */}
      <div className="bg-gradient-to-r from-[#647863]/10 to-[#E9A178]/10 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-poppins font-bold text-[#647863] mb-4">
            Nuestra Tienda
          </h1>
          <p className="text-lg text-[#5C5C5C] max-w-2xl mx-auto">
            Descubre productos cuidadosamente seleccionados para acompañarte en el proceso de alimentación complementaria de tu bebé
          </p>
        </div>
      </div>

      {/* Products Content - Shopify Collection */}
      <div className="container mx-auto px-4 py-12">
        {isShopifyMode ? (
          <div className="text-center mb-8">
            <p className="text-lg text-[#5C5C5C] mb-6">
              Productos disponibles en nuestra tienda Shopify
            </p>
            <ShopifyCollection className="w-full" />
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🛍️</div>
            <h2 className="text-2xl font-bold text-[#647863] mb-4">
              Tienda temporalmente no disponible
            </h2>
            <p className="text-[#5C5C5C] mb-8">
              Estamos trabajando en mejorar tu experiencia de compra.
            </p>
            <Button 
              onClick={() => router.push('/')}
              className="bg-[#647863] hover:bg-[#647863]/90"
            >
              Volver al Inicio
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
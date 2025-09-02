'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const HeroCarousel = ({ onNavigate }) => {
  const [slides, setSlides] = useState([])
  const [currentSlide, setCurrentSlide] = useState(0)
  const [loading, setLoading] = useState(true)
  const [autoSlide, setAutoSlide] = useState(true)
  
  // Touch/swipe states for mobile
  const [touchStart, setTouchStart] = useState(null)
  const [touchEnd, setTouchEnd] = useState(null)

  // Fetch slides from API
  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const response = await fetch('/data-api/carousel')
        const data = await response.json()
        if (data.success) {
          const activeSlides = data.slides.filter(slide => slide.isActive)
          setSlides(activeSlides)
          // Ensure auto-slide starts after slides are loaded
          if (activeSlides.length > 1) {
            setAutoSlide(true)
          }
        }
      } catch (error) {
        console.error('Error fetching carousel slides:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSlides()
  }, [])

  // Auto-slide functionality - Fixed to ensure it continues working
  useEffect(() => {
    if (slides.length <= 1) return

    const interval = setInterval(() => {
      if (autoSlide) {
        setCurrentSlide((prev) => (prev + 1) % slides.length)
      }
    }, 5000) // Change slide every 5 seconds

    return () => clearInterval(interval)
  }, [slides.length, autoSlide])

  // Navigation functions
  const goToSlide = (index) => {
    setCurrentSlide(index)
    // Pause auto-slide temporarily
    setAutoSlide(false)
    setTimeout(() => setAutoSlide(true), 8000) // Resume after 8s
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
    // Pause auto-slide temporarily  
    setAutoSlide(false)
    setTimeout(() => setAutoSlide(true), 8000) // Resume after 8s
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
    // Pause auto-slide temporarily
    setAutoSlide(false)
    setTimeout(() => setAutoSlide(true), 8000) // Resume after 8s
  }

  // Button action handler - Fixed navigation routes
  const handleButtonClick = (action) => {
    switch (action) {
      case 'ebook':
        // "Descargar Ebook" → ir a la sección tienda donde está el ebook
        onNavigate('tienda')
        break
      case 'recursos':
        // "Explorar recursos" → ir a servicios 
        onNavigate('servicios')
        break
      case 'tienda':
        // "Ver tienda" → ir a la tienda
        onNavigate('tienda')
        break
      case 'planificador':
        // "Probar planificador" → ir al planificador
        onNavigate('planificador')
        break
      case 'asesoria':
        // "Agendar asesoría" → ir a servicios/asesoría
        onNavigate('servicios')
        break
      default:
        onNavigate('inicio')
    }
  }

  // Touch/swipe handlers for mobile
  const minSwipeDistance = 50

  const onTouchStart = (e) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX)

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      nextSlide() // This already handles auto-slide pause/resume
    } else if (isRightSwipe) {
      prevSlide() // This already handles auto-slide pause/resume
    }
  }

  if (loading) {
    return (
      <section className="py-20 bg-gradient-to-br from-[#F8F5F1] to-[#647863]/10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863]"></div>
          </div>
        </div>
      </section>
    )
  }

  if (slides.length === 0) {
    return (
      <section className="py-20 bg-gradient-to-br from-[#F8F5F1] to-[#647863]/10">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-4">
              No hay slides disponibles
            </h2>
            <p className="text-[#5C5C5C] font-nunito">
              Configure los slides desde el panel de administración.
            </p>
          </div>
        </div>
      </section>
    )
  }

  const currentSlideData = slides[currentSlide]

  return (
    <section className="relative py-10 sm:py-16 lg:py-20 pb-20 sm:pb-24 bg-gradient-to-br from-[#F8F5F1] to-[#647863]/10 overflow-hidden">
      <div className="container mx-auto px-4">
        <div 
          className="relative"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Carousel Container */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center min-h-[400px] sm:min-h-[450px] lg:min-h-[500px]">
            
            {/* Text Content */}
            <div className="order-2 lg:order-1 text-center lg:text-left">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-poppins font-bold text-[#647863] mb-4 sm:mb-6 transition-all duration-500 leading-tight">
                {currentSlideData.title}
              </h1>
              <div className="text-base sm:text-lg lg:text-xl text-[#5C5C5C] mb-6 sm:mb-8 font-nunito leading-relaxed">
                <p className="hidden sm:block">
                  Mi mayor inspiración son mis hijos, Gian Felipe y Gian Lucca. 
                  Desde @ibardamom acompaño a familias que quieren iniciar la 
                  alimentación complementaria de manera tranquila, informada y feliz.
                </p>
                <p className="sm:hidden">
                  Acompañando familias en la alimentación complementaria con BLW y maternidad consciente.
                </p>
              </div>
              <div className="flex justify-center lg:justify-start">
                <Button 
                  onClick={() => handleButtonClick(currentSlideData.buttonAction)}
                  className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full px-6 sm:px-8 py-2 sm:py-3 text-sm sm:text-base transition-all duration-300"
                >
                  {currentSlideData.buttonText}
                </Button>
              </div>
            </div>

            {/* Image Content */}
            <div className="relative order-1 lg:order-2">
              <div className="relative mx-auto max-w-sm sm:max-w-md lg:max-w-none">
                <img 
                  src={currentSlideData.image} 
                  alt={currentSlideData.title}
                  className="rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl w-full h-[280px] sm:h-[350px] md:h-[400px] lg:h-[450px] xl:h-[500px] object-cover object-center transition-all duration-500"
                />
                {/* "50+ Families" card - Repositioned to bottom-right to avoid dots collision */}
                <div className="absolute -bottom-3 -right-3 sm:-bottom-6 sm:-right-6 bg-white p-3 sm:p-6 rounded-xl sm:rounded-2xl shadow-lg">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="bg-[#E9A178] p-2 sm:p-3 rounded-full">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:h-6 sm:w-6 text-white">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                      </svg>
                    </div>
                    <div>
                      <p className="font-poppins font-semibold text-[#647863] text-lg sm:text-xl">50+</p>
                      <p className="text-xs sm:text-sm text-[#5C5C5C] font-nunito">Familias acompañadas</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Arrows - Minimalist design at carousel edges */}
          {slides.length > 1 && (
            <>
              {/* Desktop arrows - Minimalist and outside content */}
              <button
                onClick={prevSlide}
                className="absolute -left-6 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-white/60 hover:bg-white text-[#647863] rounded-full transition-all duration-300 hover:scale-105 hidden lg:flex shadow-sm"
                aria-label="Slide anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute -right-6 top-1/2 -translate-y-1/2 z-10 w-8 h-8 flex items-center justify-center bg-white/60 hover:bg-white text-[#647863] rounded-full transition-all duration-300 hover:scale-105 hidden lg:flex shadow-sm"
                aria-label="Siguiente slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              
              {/* Tablet arrows - Smaller and at container edges */}
              <button
                onClick={prevSlide}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-6 h-6 flex items-center justify-center bg-white/70 hover:bg-white text-[#647863] rounded-full transition-all duration-300 lg:hidden sm:flex hidden shadow-sm"
                aria-label="Slide anterior"
              >
                <ChevronLeft className="h-3 w-3" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-6 h-6 flex items-center justify-center bg-white/70 hover:bg-white text-[#647863] rounded-full transition-all duration-300 lg:hidden sm:flex hidden shadow-sm"
                aria-label="Siguiente slide"
              >
                <ChevronRight className="h-3 w-3" />
              </button>
            </>
          )}

          {/* Navigation Dots - Improved spacing and mobile design */}
          {slides.length > 1 && (
            <div className="absolute -bottom-12 sm:-bottom-16 left-1/2 -translate-x-1/2 z-10">
              {/* Desktop version - More spaced dots */}
              <div className="hidden sm:flex space-x-3 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentSlide 
                        ? 'bg-[#647863] w-10' 
                        : 'bg-white/50 hover:bg-white/70'
                    }`}
                    aria-label={`Ir al slide ${index + 1}`}
                  />
                ))}
              </div>
              
              {/* Mobile version - Discrete circle with slide number */}
              <div className="sm:hidden flex items-center justify-center w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full shadow-lg">
                <div className="text-center">
                  <div className="text-sm font-semibold text-[#647863]">
                    {currentSlide + 1}
                  </div>
                  <div className="text-xs text-[#647863]/60">
                    {slides.length}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default HeroCarousel
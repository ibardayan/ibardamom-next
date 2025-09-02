'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Star, Clock, Users, ArrowLeft, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function ServiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadService()
  }, [params.slug])

  const loadService = async () => {
    try {
      setLoading(true)
      
      const response = await fetch('/data-api/services')
      if (!response.ok) throw new Error('Error loading services')
      
      const services = await response.json()
      
      const foundService = services.find(s => 
        createSlug(s.name) === params.slug || 
        s.id === params.slug ||
        s._id === params.slug
      )
      
      if (!foundService) {
        setError('Servicio no encontrado')
        return
      }
      
      setService(foundService)
      
    } catch (error) {
      console.error('Error loading service:', error)
      setError('Error al cargar el servicio')
    } finally {
      setLoading(false)
    }
  }

  const createSlug = (name) => {
    return name
      ?.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  const handleScheduleNow = () => {
    // TODO: Implement scheduling functionality
    console.log('Schedule now:', service)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863] mx-auto mb-4"></div>
          <p className="text-[#5C5C5C]">Cargando servicio...</p>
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

  if (!service) return null

  const images = service.images || []
  const currentImage = images[selectedImageIndex] || '/placeholder-service.jpg'

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              onClick={() => router.back()}
              className="text-[#647863] hover:bg-[#647863]/10"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
            <Link href="/" className="font-poppins font-bold text-[#647863] text-xl">
              @ibardamom
            </Link>
            <div className="w-20"></div>
          </div>
        </div>
      </nav>

      {/* Service Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square bg-green-50 rounded-2xl overflow-hidden flex items-center justify-center">
              {currentImage !== '/placeholder-service.jpg' ? (
                <img 
                  src={currentImage} 
                  alt={service.name}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="text-center text-green-600">
                  <Calendar className="h-24 w-24 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">Servicio de Asesoría</p>
                </div>
              )}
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
                        ? 'border-green-500 shadow-md' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img 
                      src={image} 
                      alt={`${service.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Service Info */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="flex gap-2">
              {service.featured && (
                <span className="bg-yellow-100 text-yellow-800 border border-yellow-300 text-xs px-3 py-1 rounded-full font-medium">
                  Destacado
                </span>
              )}
              {service.popular && (
                <span className="bg-red-100 text-red-800 border border-red-300 text-xs px-3 py-1 rounded-full font-medium">
                  Popular
                </span>
              )}
              <span className="bg-green-100 text-green-800 border border-green-300 text-xs px-3 py-1 rounded-full font-medium">
                Servicio
              </span>
            </div>

            {/* Service Title */}
            <h1 className="text-3xl font-poppins font-bold text-[#647863] leading-tight">
              {service.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`h-5 w-5 ${
                      star <= Math.round(service.rating || 5) 
                        ? 'fill-[#E9A178] text-[#E9A178]' 
                        : 'fill-gray-200 text-gray-200'
                    }`} 
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-[#5C5C5C]">
                {parseFloat(service.rating || 5).toFixed(1)}
              </span>
              <span className="text-sm text-[#5C5C5C]">
                ({service.reviewCount || 0} reseñas)
              </span>
            </div>

            {/* Price */}
            <div className="text-4xl font-poppins font-bold text-green-600">
              ${service.price}
              <span className="text-lg font-normal text-[#5C5C5C] ml-2">USD</span>
            </div>

            {/* Service Details */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 space-y-4">
              {service.duration && (
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <div>
                    <strong className="text-green-800">Duración:</strong>
                    <span className="text-green-700 ml-2">{service.duration}</span>
                  </div>
                </div>
              )}
              
              {service.idealFor && (
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <div>
                    <strong className="text-green-800">Ideal para:</strong>
                    <span className="text-green-700 ml-2">{service.idealFor}</span>
                  </div>
                </div>
              )}
              
              {service.delivery && (
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <div>
                    <strong className="text-green-800">Modalidad:</strong>
                    <span className="text-green-700 ml-2">{service.delivery}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Action Button */}
            <div className="pt-4">
              <Button 
                onClick={handleScheduleNow}
                className="w-full bg-green-600 hover:bg-green-700 text-white rounded-full py-4 text-lg font-medium"
                size="lg"
              >
                <Calendar className="mr-2 h-5 w-5" />
                Agendar Ahora
              </Button>
            </div>
          </div>
        </div>

        {/* Service Description */}
        <div className="mt-16 max-w-4xl">
          <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-6">
            Descripción del Servicio
          </h2>
          <div className="prose prose-lg max-w-none">
            <div 
              className="text-[#5C5C5C] font-nunito leading-relaxed"
              dangerouslySetInnerHTML={{ __html: service.description || service.shortDescription || 'Sin descripción disponible' }}
            />
          </div>
        </div>

        {/* What's Included */}
        {service.features && service.features.length > 0 && (
          <div className="mt-16 max-w-4xl">
            <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-6">
              Qué incluye:
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {service.features.map((feature, index) => (
                <li key={index} className="flex items-start space-x-3">
                  <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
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
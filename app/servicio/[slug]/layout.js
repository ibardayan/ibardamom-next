export async function generateMetadata({ params }) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/data-api/services`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return {
        title: 'Servicio - @ibardamom',
        description: 'Servicios de asesoría para alimentación complementaria y crianza consciente'
      }
    }
    
    const services = await response.json()
    
    const createSlug = (name) => {
      return name
        ?.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
    }
    
    const service = services.find(s => 
      createSlug(s.name) === params.slug || 
      s.id === params.slug ||
      s._id === params.slug
    )
    
    if (!service) {
      return {
        title: 'Servicio no encontrado - @ibardamom',
        description: 'El servicio que buscas no está disponible'
      }
    }
    
    const serviceImage = service.images?.[0] || `${process.env.NEXT_PUBLIC_BASE_URL}/default-service.jpg`
    const servicePrice = service.price ? `$${service.price} USD` : ''
    
    return {
      title: `${service.name} ${servicePrice} - Asesoría @ibardamom`,
      description: service.shortDescription || service.description || `Servicio de asesoría personalizada: ${service.name}. Especialistas en alimentación complementaria y crianza consciente.`,
      keywords: `${service.name}, asesoría, consultoría, alimentación complementaria, BLW, crianza, ibardamom, servicio`,
      
      openGraph: {
        title: `${service.name} - Asesoría @ibardamom`,
        description: service.shortDescription || `Servicio de asesoría: ${service.name}`,
        images: [
          {
            url: serviceImage,
            width: 800,
            height: 600,
            alt: service.name,
          }
        ],
        type: 'website',
        siteName: '@ibardamom',
      },
      
      twitter: {
        card: 'summary_large_image',
        title: `${service.name} - Asesoría @ibardamom`,
        description: service.shortDescription || `Servicio de asesoría: ${service.name}`,
        images: [serviceImage],
      },
      
      other: {
        'service:price:amount': service.price || '0',
        'service:price:currency': 'USD',
        'service:duration': service.duration || '',
        'service:delivery': service.delivery || '',
        'service:provider': '@ibardamom'
      }
    }
    
  } catch (error) {
    console.error('Error generating service metadata:', error)
    return {
      title: 'Servicio - @ibardamom',
      description: 'Servicios de asesoría para alimentación complementaria y crianza consciente'
    }
  }
}

export default function ServiceLayout({ children }) {
  return (
    <div>
      {children}
    </div>
  )
}
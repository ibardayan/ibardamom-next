export async function generateMetadata({ params }) {
  try {
    // Fetch product data for SEO
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/data-api/products`, {
      cache: 'no-store'
    })
    
    if (!response.ok) {
      return {
        title: 'Producto - @ibardamom',
        description: 'Productos para alimentación complementaria y crianza consciente'
      }
    }
    
    const products = await response.json()
    
    // Create slug function (same as in page.js)
    const createSlug = (name) => {
      return name
        ?.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
    }
    
    // Find product by slug
    const product = products.find(p => 
      createSlug(p.name) === params.slug || 
      p.id === params.slug ||
      p._id === params.slug
    )
    
    if (!product) {
      return {
        title: 'Producto no encontrado - @ibardamom',
        description: 'El producto que buscas no está disponible'
      }
    }
    
    const productImage = product.images?.[0] || `${process.env.NEXT_PUBLIC_BASE_URL}/default-product.jpg`
    const productPrice = product.price ? `$${product.price} USD` : ''
    const productType = product.productType === 'service' ? 'Servicio' : 
                       product.productType === 'digital' ? 'Producto Digital' : 'Producto'
    
    return {
      title: `${product.name} ${productPrice} - @ibardamom`,
      description: product.shortDescription || product.description || `${productType} para alimentación complementaria y crianza consciente. ${product.name}`,
      keywords: `${product.name}, alimentación complementaria, BLW, crianza, ibardamom, ${product.productType}`,
      
      // Open Graph
      openGraph: {
        title: `${product.name} - @ibardamom`,
        description: product.shortDescription || `${productType}: ${product.name}`,
        images: [
          {
            url: productImage,
            width: 800,
            height: 600,
            alt: product.name,
          }
        ],
        type: 'website',
        siteName: '@ibardamom',
      },
      
      // Twitter Card
      twitter: {
        card: 'summary_large_image',
        title: `${product.name} - @ibardamom`,
        description: product.shortDescription || `${productType}: ${product.name}`,
        images: [productImage],
      },
      
      // Product-specific meta tags
      other: {
        'product:price:amount': product.price || '0',
        'product:price:currency': 'USD',
        'product:availability': product.stock > 0 ? 'in stock' : 'available',
        'product:condition': 'new',
        'product:brand': '@ibardamom'
      }
    }
    
  } catch (error) {
    console.error('Error generating metadata:', error)
    return {
      title: 'Producto - @ibardamom',
      description: 'Productos para alimentación complementaria y crianza consciente'
    }
  }
}

export default function ProductLayout({ children }) {
  return (
    <div>
      {children}
    </div>
  )
}
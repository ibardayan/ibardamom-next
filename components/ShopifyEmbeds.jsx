'use client'

import React, { useEffect } from 'react'

// Shopify configuration
const SHOPIFY_CONFIG = {
  domain: '0nsesx-1i.myshopify.com',
  storefrontAccessToken: 'acd99582ea352223874a5cde2bfe85c3',
  scriptURL: 'https://sdks.shopifycdn.com/buy-button/latest/buy-button-storefront.min.js'
}

// Product IDs from your Shopify setup
const SHOPIFY_PRODUCTS = {
  EBOOK: '8706450751716',
  ASESORIA: '8706452652260',
  PRODUCTS_COLLECTION: '464016507108',  // Colección original para productos (tienda)
  SERVICES_COLLECTION: '465350459620',  // Colección de servicios con ID correcto del Buy Button
  COLLECTION: '464016507108'  // Mantengo la original para productos
}

// Base Shopify embed component
const ShopifyEmbedBase = ({ config, containerId, type = 'product' }) => {
  useEffect(() => {
    // Clean up any existing Shopify instances
    const existingContainer = document.getElementById(containerId)
    if (existingContainer) {
      existingContainer.innerHTML = ''
    }

    // Load Shopify Buy Button SDK with proper error handling
    const initShopify = () => {
      if (typeof window !== 'undefined') {
        if (window.ShopifyBuy && window.ShopifyBuy.UI) {
          // SDK already loaded, create component
          createShopifyComponent(config, containerId, type)
        } else {
          // Load SDK first, then create component
          loadShopifyScript(() => {
            // Double check after script loads
            if (window.ShopifyBuy && window.ShopifyBuy.UI) {
              createShopifyComponent(config, containerId, type)
            } else {
              console.error('Shopify Buy Button SDK failed to load properly')
            }
          })
        }
      }
    }

    // Add small delay to ensure DOM is ready
    const timeoutId = setTimeout(initShopify, 100)

    // Cleanup function
    return () => {
      clearTimeout(timeoutId)
      const container = document.getElementById(containerId)
      if (container) {
        container.innerHTML = ''
      }
    }
  }, [config, containerId, type])

  return <div id={containerId} className="w-full" />
}

// Load Shopify script
const loadShopifyScript = (callback) => {
  if (typeof window === 'undefined') {
    console.error('Cannot load Shopify script: window is undefined')
    return
  }

  // Check if script already exists
  if (document.querySelector(`script[src="${SHOPIFY_CONFIG.scriptURL}"]`)) {
    // Script exists, check if it loaded properly
    if (window.ShopifyBuy && window.ShopifyBuy.UI) {
      callback()
    } else {
      // Script exists but didn't load properly, wait a bit longer
      setTimeout(() => {
        if (window.ShopifyBuy && window.ShopifyBuy.UI) {
          callback()
        } else {
          console.error('Shopify script loaded but SDK not available')
        }
      }, 1000)
    }
    return
  }

  const script = document.createElement('script')
  script.async = true
  script.src = SHOPIFY_CONFIG.scriptURL
  
  script.onload = () => {
    // Wait a moment for the SDK to initialize
    setTimeout(() => {
      if (window.ShopifyBuy && window.ShopifyBuy.UI) {
        callback()
      } else {
        console.error('Shopify script loaded but SDK not initialized')
      }
    }, 500)
  }
  
  script.onerror = () => {
    console.error('Failed to load Shopify Buy Button SDK')
  }
  
  document.head.appendChild(script)
}

// Create Shopify component
const createShopifyComponent = (config, containerId, type) => {
  try {
    if (typeof window === 'undefined') {
      console.error('Cannot create Shopify component: window is undefined')
      return
    }

    if (!window.ShopifyBuy) {
      console.error('ShopifyBuy SDK not available')
      return
    }

    if (!window.ShopifyBuy.UI) {
      console.error('ShopifyBuy.UI not available')
      return
    }

    const client = window.ShopifyBuy.buildClient({
      domain: SHOPIFY_CONFIG.domain,
      storefrontAccessToken: SHOPIFY_CONFIG.storefrontAccessToken
    })

    window.ShopifyBuy.UI.onReady(client).then((ui) => {
      const container = document.getElementById(containerId)
      if (!container) {
        console.error(`Container with ID ${containerId} not found`)
        return
      }

      ui.createComponent(type, {
        id: config.id,
        node: container,
        moneyFormat: '%24%7B%7Bamount%7D%7D',
        options: getShopifyOptions(type)
      })
    }).catch((error) => {
      console.error('Error creating Shopify component:', error)
    })
  } catch (error) {
    console.error('Error in createShopifyComponent:', error)
  }
}

// Get Shopify styling options
const getShopifyOptions = (type) => {
  const baseButtonStyles = {
    "font-family": "Open Sans, sans-serif",
    ":hover": {
      "background-color": "#5a6c59"
    },
    "background-color": "#647863",
    ":focus": {
      "background-color": "#5a6c59"
    },
    "border-radius": "25px"
  }

  const commonOptions = {
    "product": {
      "styles": {
        "product": {
          "@media (min-width: 601px)": {
            "max-width": "calc(25% - 20px)",
            "margin-left": "20px",
            "margin-bottom": "50px"
          }
        },
        "button": baseButtonStyles
      },
      "buttonDestination": "modal",
      "contents": {
        "options": false
      },
      "text": {
        "button": "Ver producto"
      },
      "googleFonts": ["Open Sans"]
    },
    "modalProduct": {
      "contents": {
        "img": false,
        "imgWithCarousel": true,
        "button": false,  
        "buttonWithQuantity": true
      },
      "styles": {
        "product": {
          "@media (min-width: 601px)": {
            "max-width": "100%",
            "margin-left": "0px",
            "margin-bottom": "0px"
          }
        },
        "button": baseButtonStyles
      },
      "googleFonts": ["Open Sans"],
      "text": {
        "button": "Agregar al carrito"
      }
    },
    "cart": {
      "styles": {
        "button": baseButtonStyles
      },
      "text": {
        "total": "Subtotal",
        "button": "Checkout"
      },
      "googleFonts": ["Open Sans"]
    },
    "toggle": {
      "styles": {
        "toggle": {
          "font-family": "Open Sans, sans-serif",
          "background-color": "#647863",
          ":hover": {
            "background-color": "#5a6c59"
          },
          ":focus": {
            "background-color": "#5a6c59"
          }
        }
      },
      "googleFonts": ["Open Sans"]
    }
  }

  if (type === 'collection') {
    return {
      ...commonOptions,
      "product": {
        ...commonOptions.product,
        "styles": {
          ...commonOptions.product.styles,
          "product": {
            ...commonOptions.product.styles.product,
            "@media (min-width: 601px)": {
              ...commonOptions.product.styles.product["@media (min-width: 601px)"],
              "width": "calc(25% - 20px)"
            },
            "img": {
              "height": "calc(100% - 15px)",
              "position": "absolute",
              "left": "0",
              "right": "0",
              "top": "0"
            },
            "imgWrapper": {
              "padding-top": "calc(75% + 15px)",
              "position": "relative",
              "height": "0"
            }
          },
          "title": {
            "font-family": "Open Sans, sans-serif",
            "font-weight": "normal"
          },
          "price": {
            "font-family": "Open Sans, sans-serif"
          }
        }
      }
    }
  }

  return commonOptions
}

// Individual product components
export const ShopifyEbook = ({ className = "" }) => {
  const containerId = `shopify-ebook-${Date.now()}`
  
  return (
    <div className={`shopify-product-embed ${className}`}>
      <ShopifyEmbedBase 
        config={{ id: SHOPIFY_PRODUCTS.EBOOK }}
        containerId={containerId}
        type="product"
      />
    </div>
  )
}

export const ShopifyAsesoria = ({ className = "" }) => {
  const containerId = `shopify-asesoria-${Date.now()}`
  
  return (
    <div className={`shopify-product-embed ${className}`}>
      <ShopifyEmbedBase 
        config={{ id: SHOPIFY_PRODUCTS.ASESORIA }}
        containerId={containerId}
        type="product"
      />
    </div>
  )
}

export const ShopifyServicesCollection = ({ className = "" }) => {
  const containerId = `shopify-services-collection-${Date.now()}`
  
  return (
    <div className={`shopify-services-collection-embed ${className}`}>
      <ShopifyEmbedBase 
        config={{ id: SHOPIFY_PRODUCTS.SERVICES_COLLECTION || SHOPIFY_PRODUCTS.ASESORIA }}
        containerId={containerId}
        type={SHOPIFY_PRODUCTS.SERVICES_COLLECTION ? "collection" : "product"}
      />
    </div>
  )
}

export const ShopifyCollection = ({ className = "" }) => {
  const containerId = `shopify-collection-${Date.now()}`
  
  return (
    <div className={`shopify-collection-embed ${className}`}>
      <ShopifyEmbedBase 
        config={{ id: SHOPIFY_PRODUCTS.COLLECTION }}
        containerId={containerId}
        type="collection"
      />
    </div>
  )
}

// Main component for product-specific embedding
export const ShopifyProductEmbed = ({ productType, className = "" }) => {
  switch (productType) {
    case 'ebook':
      return <ShopifyEbook className={className} />
    case 'asesoria':
      return <ShopifyAsesoria className={className} />
    case 'collection':
      return <ShopifyCollection className={className} />
    default:
      return <ShopifyCollection className={className} />
  }
}

export default ShopifyProductEmbed
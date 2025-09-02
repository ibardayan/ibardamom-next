'use client'

import React, { useEffect } from 'react'

// Shopify Blog configuration (usa la misma configuración que productos)
const SHOPIFY_CONFIG = {
  domain: '0nsesx-1i.myshopify.com',
  storefrontAccessToken: 'acd99582ea352223874a5cde2bfe85c3',
  apiUrl: 'https://0nsesx-1i.myshopify.com/blogs/news.json', // URL de tu blog
  blogHandle: 'creciendo-juntos' // Handle correcto de tu blog
}

// Componente para cargar blog de Shopify
const ShopifyBlogEmbeds = ({ className = "" }) => {
  useEffect(() => {
    // Función para cargar artículos del blog desde Shopify
    const loadShopifyBlog = async () => {
      try {
        // Usar Shopify Storefront API para obtener artículos del blog
        const query = `
          query getBlogArticles($first: Int!) {
            blog(handle: "${SHOPIFY_CONFIG.blogHandle}") {
              articles(first: $first) {
                edges {
                  node {
                    id
                    title
                    handle
                    excerpt
                    content
                    publishedAt
                    image {
                      url
                      altText
                    }
                    author {
                      displayName
                    }
                    tags
                  }
                }
              }
            }
          }
        `

        const response = await fetch(`https://${SHOPIFY_CONFIG.domain}/api/2023-10/graphql.json`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': SHOPIFY_CONFIG.storefrontAccessToken
          },
          body: JSON.stringify({
            query,
            variables: { first: 10 }
          })
        })

        const data = await response.json()
        
        if (data.data && data.data.blog && data.data.blog.articles) {
          renderBlogArticles(data.data.blog.articles.edges)
        } else {
          console.error('No se pudieron cargar los artículos del blog:', data)
          showFallbackMessage()
        }
      } catch (error) {
        console.error('Error cargando blog de Shopify:', error)
        showFallbackMessage()
      }
    }

    // Función para renderizar los artículos
    const renderBlogArticles = (articles) => {
      const container = document.getElementById('shopify-blog-container')
      if (!container) return

      const articlesHTML = articles.map(({ node: article }) => `
        <article class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
          ${article.image ? `
            <div class="aspect-video overflow-hidden">
              <img 
                src="${article.image.url}" 
                alt="${article.image.altText || article.title}"
                class="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </div>
          ` : ''}
          
          <div class="p-6">
            <div class="flex items-center gap-2 text-sm text-gray-500 mb-3">
              <span class="bg-[#647863] text-white px-2 py-1 rounded-full text-xs">BLW</span>
              <span>${new Date(article.publishedAt).toLocaleDateString('es-ES')}</span>
            </div>
            
            <h3 class="text-xl font-bold mb-3 text-gray-800 hover:text-[#647863] cursor-pointer">
              ${article.title}
            </h3>
            
            ${article.excerpt ? `
              <p class="text-gray-600 mb-4 line-clamp-3">
                ${article.excerpt}
              </p>
            ` : ''}
            
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-500">
                Por ${article.author ? article.author.displayName : 'Ingrith Bardayan'}
              </span>
              
              <a 
                href="https://${SHOPIFY_CONFIG.domain}/blogs/${SHOPIFY_CONFIG.blogHandle}/${article.handle}"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center px-4 py-2 bg-[#647863] text-white rounded-lg hover:bg-[#5a6b56] transition-colors duration-200"
              >
                Leer más →
              </a>
            </div>
          </div>
        </article>
      `).join('')

      container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${articlesHTML}
        </div>
      `
    }

    // Función para mostrar mensaje de fallback
    const showFallbackMessage = () => {
      const container = document.getElementById('shopify-blog-container')
      if (container) {
        container.innerHTML = `
          <div class="text-center py-12">
            <div class="mb-4">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 class="text-lg font-medium text-gray-900 mb-2">Blog en desarrollo</h3>
            <p class="text-gray-500">Los artículos del blog se están cargando desde Shopify...</p>
          </div>
        `
      }
    }

    // Cargar el blog cuando el componente se monta
    loadShopifyBlog()
  }, [])

  return (
    <div className={`w-full ${className}`}>
      {/* Título de la sección */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          Artículos sobre BLW y Alimentación Complementaria
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Descubre consejos profesionales, recetas y guías para la alimentación de tu bebé
        </p>
      </div>
      
      {/* Container donde se renderizarán los artículos */}
      <div id="shopify-blog-container" className="min-h-[300px]">
        {/* Loading state */}
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#647863]"></div>
          <span className="ml-3 text-gray-600">Cargando artículos...</span>
        </div>
      </div>
    </div>
  )
}

export default ShopifyBlogEmbeds
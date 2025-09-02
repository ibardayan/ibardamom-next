#!/usr/bin/env node

// Script para encontrar todos los blogs en tu Shopify

const SHOPIFY_CONFIG = {
  domain: '0nsesx-1i.myshopify.com',
  storefrontAccessToken: 'acd99582ea352223874a5cde2bfe85c3'
}

async function findAllBlogs() {
  console.log('🔍 BUSCANDO TODOS LOS BLOGS EN TU SHOPIFY');
  console.log('========================================');

  try {
    // Query para obtener TODOS los blogs
    const query = `
      query getAllBlogs {
        blogs(first: 10) {
          edges {
            node {
              id
              title
              handle
              articles(first: 3) {
                edges {
                  node {
                    id
                    title
                    handle
                  }
                }
              }
            }
          }
        }
      }
    `;

    console.log('📡 Consultando Shopify GraphQL...');
    
    const response = await fetch(`https://${SHOPIFY_CONFIG.domain}/api/2023-10/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': SHOPIFY_CONFIG.storefrontAccessToken
      },
      body: JSON.stringify({ query })
    });

    const data = await response.json();
    
    if (data.errors) {
      console.log('❌ ERRORES:');
      data.errors.forEach(error => console.log(`   - ${error.message}`));
      return;
    }

    if (data.data && data.data.blogs && data.data.blogs.edges.length > 0) {
      console.log('✅ BLOGS ENCONTRADOS:');
      console.log('====================');
      
      data.data.blogs.edges.forEach(({ node: blog }, index) => {
        console.log(`${index + 1}. 📝 BLOG: "${blog.title}"`);
        console.log(`   🔗 Handle: "${blog.handle}" ← ¡ESTE ES EL QUE NECESITAS!`);
        console.log(`   📄 Artículos: ${blog.articles.edges.length}`);
        
        if (blog.articles.edges.length > 0) {
          console.log('   📰 Artículos:');
          blog.articles.edges.forEach(({ node: article }) => {
            console.log(`      - "${article.title}"`);
          });
        }
        console.log('');
      });
      
      // Mostrar cuál usar
      const firstBlog = data.data.blogs.edges[0].node;
      console.log('🎯 CONFIGURACIÓN PARA TU COMPONENTE:');
      console.log('===================================');
      console.log(`blogHandle: '${firstBlog.handle}'`);
      
    } else {
      console.log('❌ NO SE ENCONTRARON BLOGS');
      console.log('Asegúrate de:');
      console.log('1. Haber creado un blog en Shopify Admin');
      console.log('2. Que el blog esté publicado');
      console.log('3. Que tenga al menos un artículo');
    }

  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

findAllBlogs().catch(console.error);
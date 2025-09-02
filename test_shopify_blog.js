#!/usr/bin/env node

// Script de prueba para verificar la conexión con el blog de Shopify

const SHOPIFY_CONFIG = {
  domain: '0nsesx-1i.myshopify.com',
  storefrontAccessToken: 'acd99582ea352223874a5cde2bfe85c3',
  blogHandle: 'creciendo-juntos' // Handle correcto de tu blog
}

async function testShopifyBlogConnection() {
  console.log('🧪 PROBANDO CONEXIÓN CON BLOG DE SHOPIFY');
  console.log('=====================================');
  console.log(`🏪 Dominio: ${SHOPIFY_CONFIG.domain}`);
  console.log(`📝 Blog Handle: ${SHOPIFY_CONFIG.blogHandle}`);
  console.log('');

  try {
    // Query GraphQL para obtener artículos del blog
    const query = `
      query getBlogArticles($blogHandle: String!, $first: Int!) {
        blog(handle: $blogHandle) {
          id
          title
          handle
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
    `;

    console.log('📡 Enviando request a Shopify GraphQL API...');
    
    const response = await fetch(`https://${SHOPIFY_CONFIG.domain}/api/2023-10/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': SHOPIFY_CONFIG.storefrontAccessToken
      },
      body: JSON.stringify({
        query,
        variables: { 
          blogHandle: SHOPIFY_CONFIG.blogHandle,
          first: 10 
        }
      })
    });

    console.log(`📊 Status: ${response.status}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    console.log('📥 Respuesta recibida:');
    console.log(JSON.stringify(data, null, 2));
    
    if (data.errors) {
      console.log('❌ ERRORES EN LA RESPUESTA:');
      data.errors.forEach(error => {
        console.log(`   - ${error.message}`);
      });
      return;
    }

    if (data.data && data.data.blog) {
      const blog = data.data.blog;
      console.log('✅ BLOG ENCONTRADO:');
      console.log(`   📝 Título: ${blog.title}`);
      console.log(`   🔗 Handle: ${blog.handle}`);
      console.log(`   📄 Artículos: ${blog.articles.edges.length}`);
      
      if (blog.articles.edges.length > 0) {
        console.log('\n📰 ARTÍCULOS ENCONTRADOS:');
        blog.articles.edges.forEach(({ node: article }, index) => {
          console.log(`${index + 1}. "${article.title}"`);
          console.log(`   🔗 Handle: ${article.handle}`);
          console.log(`   📅 Publicado: ${article.publishedAt}`);
          console.log(`   👤 Autor: ${article.author ? article.author.displayName : 'Sin autor'}`);
          console.log(`   🏷️ Tags: ${article.tags.join(', ') || 'Sin tags'}`);
          console.log('');
        });
      } else {
        console.log('⚠️ No se encontraron artículos en el blog');
        console.log('');
        console.log('🔧 ESTO SIGNIFICA QUE NECESITAS:');
        console.log('1. Crear artículos en tu Shopify Admin');
        console.log('2. O verificar el blogHandle (puede ser "blog" en lugar de "news")');
      }
    } else {
      console.log('❌ NO SE ENCONTRÓ EL BLOG');
      console.log('');
      console.log('🔧 POSIBLES SOLUCIONES:');
      console.log('1. Verificar que el blogHandle sea correcto');
      console.log('2. Crear un blog en Shopify Admin');
      console.log('3. Verificar permisos del Storefront Access Token');
    }

  } catch (error) {
    console.error('❌ ERROR EN LA CONEXIÓN:', error.message);
    console.log('');
    console.log('🔧 POSIBLES CAUSAS:');
    console.log('1. Token de acceso incorrecto');
    console.log('2. Dominio de Shopify incorrecto');
    console.log('3. Problemas de red');
    console.log('4. Blog no configurado en Shopify');
  }
}

// Función adicional para probar diferentes blog handles
async function testDifferentBlogHandles() {
  const commonHandles = ['news', 'blog', 'articles', 'posts'];
  
  console.log('\n🔍 PROBANDO DIFERENTES BLOG HANDLES...');
  console.log('====================================');
  
  for (const handle of commonHandles) {
    console.log(`\n📝 Probando handle: "${handle}"`);
    
    try {
      const query = `
        query getBlog($handle: String!) {
          blog(handle: $handle) {
            id
            title
            handle
            articles(first: 1) {
              edges {
                node {
                  id
                  title
                }
              }
            }
          }
        }
      `;

      const response = await fetch(`https://${SHOPIFY_CONFIG.domain}/api/2023-10/graphql.json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': SHOPIFY_CONFIG.storefrontAccessToken
        },
        body: JSON.stringify({
          query,
          variables: { handle }
        })
      });

      const data = await response.json();
      
      if (data.data && data.data.blog) {
        console.log(`   ✅ ¡Encontrado! Título: "${data.data.blog.title}"`);
        console.log(`   📄 Artículos: ${data.data.blog.articles.edges.length}`);
      } else {
        console.log(`   ❌ No encontrado`);
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }
}

// Ejecutar las pruebas
async function runTests() {
  await testShopifyBlogConnection();
  await testDifferentBlogHandles();
  
  console.log('\n🎯 PRÓXIMOS PASOS:');
  console.log('================');
  console.log('1. Si no hay artículos: Crear blog posts en Shopify Admin');
  console.log('2. Si no se encuentra el blog: Crear un blog en Shopify Admin');
  console.log('3. Si hay errores de token: Verificar configuración en Shopify');
  console.log('4. Una vez funcionando: ¡Tu blog estará listo! 🎉');
}

runTests().catch(console.error);
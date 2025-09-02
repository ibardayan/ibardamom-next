#!/usr/bin/env node

// Script específico para probar tu blog "creciendo-juntos"

const SHOPIFY_CONFIG = {
  domain: '0nsesx-1i.myshopify.com',
  storefrontAccessToken: 'acd99582ea352223874a5cde2bfe85c3',
  blogHandle: 'creciendo-juntos'
}

async function testSpecificBlog() {
  console.log('🧪 PROBANDO TU BLOG "CRECIENDO-JUNTOS"');
  console.log('===================================');
  console.log(`🔗 URL: https://${SHOPIFY_CONFIG.domain}/blogs/${SHOPIFY_CONFIG.blogHandle}`);
  console.log('');

  try {
    // Query corregido sin displayName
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
                  firstName
                  lastName
                }
                tags
              }
            }
          }
        }
      }
    `;

    console.log('📡 Consultando tu blog específico...');
    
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
    
    const data = await response.json();
    
    if (data.errors) {
      console.log('❌ ERRORES:');
      data.errors.forEach(error => console.log(`   - ${error.message}`));
      return;
    }

    if (data.data && data.data.blog) {
      const blog = data.data.blog;
      console.log('✅ ¡BLOG "CRECIENDO-JUNTOS" ENCONTRADO!');
      console.log('=====================================');
      console.log(`📝 Título: ${blog.title}`);
      console.log(`🔗 Handle: ${blog.handle}`);
      console.log(`📄 Artículos: ${blog.articles.edges.length}`);
      console.log('');
      
      if (blog.articles.edges.length > 0) {
        console.log('📰 TUS ARTÍCULOS:');
        console.log('=================');
        blog.articles.edges.forEach(({ node: article }, index) => {
          console.log(`${index + 1}. "${article.title}"`);
          console.log(`   🔗 Handle: ${article.handle}`);
          console.log(`   📅 Publicado: ${new Date(article.publishedAt).toLocaleDateString('es-ES')}`);
          
          const authorName = article.author ? 
            `${article.author.firstName || ''} ${article.author.lastName || ''}`.trim() :
            'Ingrith Bardayan';
          console.log(`   👤 Autor: ${authorName}`);
          
          console.log(`   🏷️ Tags: ${article.tags.join(', ') || 'Sin tags'}`);
          console.log(`   📝 Excerpt: ${article.excerpt ? article.excerpt.substring(0, 100) + '...' : 'Sin excerpt'}`);
          console.log('');
        });
        
        console.log('🎉 ¡TU BLOG DE SHOPIFY ESTÁ LISTO!');
        console.log('==================================');
        console.log('✅ El componente ShopifyBlogEmbeds ahora funcionará');
        console.log('✅ Tus artículos aparecerán en la sección blog');
        console.log('✅ Con el handle correcto: "creciendo-juntos"');
        
      } else {
        console.log('⚠️ EL BLOG EXISTE PERO NO TIENE ARTÍCULOS');
        console.log('=======================================');
        console.log('Para que funcione necesitas:');
        console.log('1. Crear artículos en tu Shopify Admin');
        console.log('2. Publicar los artículos');
        console.log('3. Asegurarte de que estén en el blog "Creciendo Juntos"');
      }
    } else {
      console.log('❌ NO SE ENCONTRÓ EL BLOG "CRECIENDO-JUNTOS"');
      console.log('Verifica que:');
      console.log('1. El blog existe en tu Shopify');
      console.log('2. Está publicado');
      console.log('3. El handle es exactamente "creciendo-juntos"');
    }

  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
}

testSpecificBlog().catch(console.error);
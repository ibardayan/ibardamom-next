// Test the formatBlogContent function with sample content

const sampleContent = `<p>¿Sabías que la sal puede ser un tema complejo cuando se trata de alimentación infantil? Muchas familias tienen dudas sobre cuándo y cómo introducir la sal en la dieta de sus bebés. Aquí te explico todo lo que necesitas saber. ## ¿Los bebés pueden consumir sal? La respuesta es **sí, pero con muchas precauciones y en cantidades muy limitadas**. Los riñones de los bebés están en desarrollo y no pueden procesar grandes cantidades de sodio. Por eso, es fundamental ser muy cuidadosos con la cantidad y el momento de introducción. ## ¿Cuándo introducir la sal? ### Antes de los 6 meses **Nunca**. La leche materna o de fórmula proporciona todo el sodio que el bebé necesita. ### Entre 6 y 12 meses **Muy poca o ninguna**. Los alimentos naturales ya contienen sodio suficiente para las necesidades del bebé.</p>`;

// Copy the formatBlogContent function here for testing
const formatBlogContent = (content) => {
  if (!content) return '';
  
  // First, remove all emojis from content using comprehensive Unicode ranges
  let cleanContent = content
    // Remove emoji characters (comprehensive Unicode ranges)
    .replace(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1F018}-\u{1F270}]/gu, '')
    // Remove additional emoji ranges
    .replace(/[\u{23E9}-\u{23EC}]|[\u{23F0}]|[\u{23F3}]|[\u{25FD}-\u{25FE}]|[\u{2614}-\u{2615}]|[\u{2648}-\u{2653}]|[\u{267F}]|[\u{2693}]|[\u{26A1}]|[\u{26AA}-\u{26AB}]|[\u{26BD}-\u{26BE}]|[\u{26C4}-\u{26C5}]|[\u{26CE}]|[\u{26D4}]|[\u{26EA}]|[\u{26F2}-\u{26F3}]|[\u{26F5}]|[\u{26FA}]|[\u{26FD}]|[\u{2705}]|[\u{270A}-\u{270B}]|[\u{2728}]|[\u{274C}]|[\u{274E}]|[\u{2753}-\u{2755}]|[\u{2757}]|[\u{2795}-\u{2797}]|[\u{27B0}]|[\u{27BF}]|[\u{2B1B}-\u{2B1C}]|[\u{2B50}]|[\u{2B55}]/gu, '')
    // Remove common emoji symbols
    .replace(/[💛✨📸🗓️🎉⭐💾🏠❌⚠️📝]/g, '')
    // Clean up multiple spaces and line breaks left by emoji removal
    .replace(/\s+/g, ' ')
    .trim();
  
  // Check if content has HTML wrapper but contains markdown inside
  const hasHTMLWrapper = cleanContent.startsWith('<p>') && cleanContent.endsWith('</p>');
  const hasMarkdownInside = /##\s|###\s|\*\*[^*]+\*\*|\*\s+[^*]/.test(cleanContent);
  
  console.log('hasHTMLWrapper:', hasHTMLWrapper);
  console.log('hasMarkdownInside:', hasMarkdownInside);
  
  if (hasHTMLWrapper && hasMarkdownInside) {
    // Content is HTML-wrapped but contains markdown - need to extract and process the inner content
    const innerContent = cleanContent.replace(/^<p>|<\/p>$/g, '');
    cleanContent = innerContent;
    console.log('Extracted innerContent:', innerContent.substring(0, 200) + '...');
  }
  
  // Now process as markdown
  let formatted = cleanContent
    // Convert ### headers to h3 FIRST (to avoid ## matching ###)
    .replace(/^###\s+(.+?)$/gm, '<h3 class="text-xl font-semibold text-[#647863] mt-6 mb-3 leading-tight">$1</h3>')
    // Convert ## headers to h2 AFTER h3
    .replace(/^##\s+(.+?)$/gm, '<h2 class="text-2xl font-bold text-[#647863] mt-8 mb-4 leading-tight">$1</h2>')
    // Convert **bold** text (non-greedy match)
    .replace(/\*\*([^*]+?)\*\*/g, '<strong class="font-semibold text-[#647863]">$1</strong>');
  
  console.log('Formatted result:', formatted);
  return formatted;
};

// Test the function
console.log('Testing formatBlogContent function:');
console.log('=====================================');
const result = formatBlogContent(sampleContent);
console.log('FINAL RESULT:');
console.log(result);
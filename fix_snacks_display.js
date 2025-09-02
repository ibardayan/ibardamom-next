const { MongoClient } = require('mongodb');

const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'ibardamom_db';

async function fixSnacksDisplay() {
  let client;
  
  try {
    console.log('🚀 Connecting to MongoDB...');
    client = new MongoClient(mongoUrl);
    await client.connect();
    const db = client.db(dbName);
    
    console.log('🔧 Fixing snacks product display...');
    
    // Find the snacks product
    const snacksProduct = await db.collection('products').findOne({
      name: { $regex: /snacks/i }
    });
    
    if (!snacksProduct) {
      console.log('❌ Snacks product not found');
      return;
    }
    
    console.log(`Found product: ${snacksProduct.name} (ID: ${snacksProduct.id})`);
    
    // New uniform description for the card (like ebook format)
    const uniformDescription = `Una bolsa práctica y con estilo para llevar y organizar tus snacks. Con diseño moderno, gran capacidad y doble compartimento, es perfecta para mantener tus alimentos siempre a mano y separados de forma higiénica.

**Características:**

✓ Doble compartimento con cremalleras independientes

✓ Sección impermeable para snacks que puedan derramarse  

✓ Sección seca para galletas, frutas, barras o alimentos empacados

✓ Medidas: 30 × 21 × 16 cm (espacio amplio y práctico)

✓ Material PU impermeable y PVC transparente, fácil de limpiar`;

    // Keep the detailed HTML description for modal
    const detailedDescription = `<div class="space-y-4">
      <h3 class="text-lg font-semibold text-green-700">Bolsa "SNACKS" multiusos transparente</h3>
      
      <p class="text-gray-700">Organiza tu día con estilo y practicidad con esta bolsa de gran capacidad y diseño moderno. Perfecta para mamás, viajes o uso diario.</p>
      
      <div class="space-y-3">
        <div class="flex items-start space-x-3">
          <span class="text-green-600 font-bold">✔</span>
          <div>
            <h4 class="font-semibold text-gray-800">Diseño único y llamativo</h4>
            <p class="text-gray-600">Con letras bordadas en chenilla multicolor y borde dorado brillante, tu bolsa se convertirá en un accesorio divertido y diferente. Las letras están cosidas con firmeza, por lo que no tienes que preocuparte de que se caigan.</p>
          </div>
        </div>
        
        <div class="flex items-start space-x-3">
          <span class="text-green-600 font-bold">✔</span>
          <div>
            <h4 class="font-semibold text-gray-800">Compartimentos dobles: húmedo y seco</h4>
            <p class="text-gray-600">Incluye dos secciones con cremalleras independientes:</p>
            <ul class="ml-4 mt-2 space-y-1 text-gray-600">
              <li>• <strong>Compartimento impermeable</strong> (PVC forrado) ideal para toallitas, trajes de baño, pañales húmedos o cosméticos que puedan derramarse.</li>
              <li>• <strong>Compartimento seco</strong> perfecto para snacks, maquillaje, artículos de cuidado personal o lo que necesites mantener separado.</li>
            </ul>
          </div>
        </div>
        
        <div class="flex items-start space-x-3">
          <span class="text-green-600 font-bold">✔</span>
          <div>
            <h4 class="font-semibold text-gray-800">Gran capacidad en tamaño práctico</h4>
            <p class="text-gray-600"><strong>Medidas:</strong> 30 × 21 × 16 cm.<br>
            Espacio suficiente para guardar snacks, cosméticos, toallitas, biberones pequeños, accesorios o artículos de viaje sin perder orden.</p>
          </div>
        </div>
        
        <div class="flex items-start space-x-3">
          <span class="text-green-600 font-bold">✔</span>
          <div>
            <h4 class="font-semibold text-gray-800">Material resistente y fácil de limpiar</h4>
            <p class="text-gray-600">Fabricada en PU impermeable y PVC transparente, es duradera, ligera y muy fácil de mantener limpia.</p>
          </div>
        </div>
        
        <div class="flex items-start space-x-3">
          <span class="text-green-600 font-bold">✔</span>
          <div>
            <h4 class="font-semibold text-gray-800">Multiusos y versátil</h4>
            <p class="text-gray-600">Ideal para:</p>
            <ul class="ml-4 mt-2 space-y-1 text-gray-600">
              <li>• Guardar snacks de los niños en la escuela o viajes</li>
              <li>• Llevar cosméticos y productos de cuidado personal</li>
              <li>• Usar como neceser o bolso de playa</li>
              <li>• Acompañarte en conciertos, vuelos y actividades al aire libre</li>
            </ul>
          </div>
        </div>
        
        <div class="bg-orange-50 border-l-4 border-orange-400 p-4 rounded">
          <h4 class="font-semibold text-orange-800">🎁 Regalo perfecto</h4>
          <p class="text-orange-700">Disponible en varios colores (rosado, blanco y negro). Es un detalle práctico y con estilo para mamás, amigas o familiares.</p>
        </div>
      </div>
    </div>`;

    // Update the product with uniform formatting
    const updatedData = {
      name: 'Bolsa para los SNACKS',
      description: uniformDescription, // This will be used in the card
      detailedDescription: detailedDescription, // This for the modal
      updatedAt: new Date()
    };
    
    const result = await db.collection('products').updateOne(
      { id: snacksProduct.id },
      { $set: updatedData }
    );
    
    if (result.modifiedCount === 1) {
      console.log('✅ Product display fixed successfully!');
      console.log('📝 New name: "Bolsa para los SNACKS"');
      console.log('📄 Description now uniform with ebook format');
      console.log('📋 Added characteristics list like ebook');
    } else {
      console.log('❌ Failed to update product');
    }
    
    // Verify the update
    const updatedProduct = await db.collection('products').findOne({ id: snacksProduct.id });
    console.log('\n🔍 Verification:');
    console.log(`Name: ${updatedProduct.name}`);
    console.log(`Description length: ${updatedProduct.description.length} characters`);
    console.log(`Has detailed description: ${updatedProduct.detailedDescription ? 'Yes' : 'No'}`);
    
  } catch (error) {
    console.error('❌ Error fixing display:', error);
  } finally {
    if (client) {
      await client.close();
      console.log('🔐 Database connection closed');
    }
  }
}

// Run the function
if (require.main === module) {
  console.log('🔧 Fixing snacks product display to match ebook format...');
  fixSnacksDisplay().then(() => {
    console.log('🎉 Display fix completed!');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Script failed:', error);
    process.exit(1);
  });
}

module.exports = { fixSnacksDisplay };
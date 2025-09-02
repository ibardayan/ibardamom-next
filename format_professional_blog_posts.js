#!/usr/bin/env node

const { MongoClient } = require('mongodb');

const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'ibardamom_db';

// Artículos reformateados con estilo profesional limpio (SIN EMOJIS)
const professionalArticles = {
  // 1. Señales de preparación
  '39904308-652d-493c-83e1-b3c6bb7eb668': {
    title: 'Señales de preparación para iniciar la alimentación complementaria',
    content: `
      <h1>Señales de preparación para iniciar la alimentación complementaria</h1>
      
      <p>La <strong>alimentación complementaria</strong> es uno de los hitos más emocionantes en el desarrollo de tu bebé. Pero, ¿cómo saber cuándo está realmente preparado? Aquí te explico todo lo que necesitas saber para comenzar este hermoso proceso de manera segura.</p>

      <h2>¿Cuándo puede mi bebé empezar a comer sólidos?</h2>
      
      <p>La recomendación actual es introducir alimentos sólidos cuando el bebé muestre que está preparado a nivel de desarrollo, lo que ocurre normalmente <strong>alrededor de los 6 meses de edad</strong>.</p>

      <blockquote>
        <p>La <em>Organización Mundial de la Salud (OMS)</em> y la <em>Academia Americana de Pediatría</em> recomiendan la lactancia materna exclusiva durante los primeros 6 meses de vida, seguida de la introducción de alimentos complementarios nutricionalmente adecuados y seguros.</p>
      </blockquote>

      <h2>Las 3 señales clave de preparación</h2>

      <p>Tu bebé está listo para empezar con sólidos cuando presenta <strong>las tres señales siguientes de manera simultánea</strong>:</p>

      <h3>Control de cabeza y cuello</h3>
      <ul>
        <li>Puede <strong>mantener la cabeza erguida</strong> de forma estable</li>
        <li>Tiene buen control del cuello sin ayuda</li>
        <li>Puede sentarse con apoyo mínimo</li>
      </ul>

      <h3>Postura sentada</h3>
      <ul>
        <li>Puede <strong>sentarse con apoyo</strong> (no necesariamente sin ayuda)</li>
        <li>Mantiene una postura estable en la trona</li>
        <li>No se inclina hacia los lados constantemente</li>
      </ul>

      <h3>Pérdida del reflejo de extrusión</h3>
      <ul>
        <li>Ya no <strong>empuja automáticamente la comida</strong> hacia afuera con la lengua</li>
        <li>Puede mantener comida en la boca sin escupirla inmediatamente</li>
        <li>Muestra coordinación lengua-deglución mejorada</li>
      </ul>

      <h2>Señales adicionales de interés</h2>

      <p>Aunque no son requisitos esenciales, estas señales indican que tu bebé está desarrollando interés por la comida:</p>

      <ul>
        <li><strong>Interés por la comida</strong>: Observa con curiosidad cuando otros comen</li>
        <li><strong>Intenta alcanzar la comida</strong>: Extiende las manos hacia los alimentos</li>
        <li><strong>Movimientos de masticación</strong>: Imita los movimientos al ver comer</li>
        <li><strong>Sigue teniendo hambre</strong>: No se sacia completamente con leche</li>
      </ul>

      <h2>¿Qué NO son señales de preparación?</h2>

      <p>Es importante no confundir estos comportamientos normales con señales de preparación:</p>

      <ul>
        <li><strong>Llevarse objetos a la boca</strong> (es desarrollo normal)</li>
        <li><strong>Despertarse más por las noches</strong> (puede tener muchas causas)</li>
        <li><strong>Llegar a cierto peso</strong> (el desarrollo importa más que el peso)</li>
        <li><strong>Cumplir exactamente 6 meses</strong> (algunos bebés necesitan más tiempo)</li>
      </ul>

      <h2>Consejos importantes antes de empezar</h2>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #647863;">
        <h3>Recuerda:</h3>
        <ul>
          <li><strong>Cada bebé es único</strong>: No todos están listos exactamente a los 6 meses</li>
          <li><strong>Consulta con tu pediatra</strong>: Especialmente si hay dudas sobre el desarrollo</li>
          <li><strong>No hay prisa</strong>: Es mejor esperar a que esté completamente preparado</li>
          <li><strong>La leche sigue siendo principal</strong>: Los sólidos complementan, no reemplazan</li>
        </ul>
      </div>

      <p>¿Tu bebé ya muestra estas señales? Es momento de comenzar esta hermosa aventura juntos. Recuerda que cada pequeño paso es un logro y que tu acompañamiento amoroso es lo más importante en este proceso.</p>
    `,
    excerpt: 'Descubre las 3 señales clave que indican que tu bebé está preparado para comenzar con la alimentación complementaria de manera segura.',
    category: 'BLW'
  },

  // 2. Métodos para introducir alimentos
  'c04f418e-ded2-4fc4-bd0c-77d84486661a': {
    title: 'Métodos para introducir alimentos sólidos',
    content: `
      <h1>Métodos para introducir alimentos sólidos</h1>
      
      <p>Cuando llega el momento de iniciar la <strong>alimentación complementaria</strong>, surgen muchas preguntas sobre cuál es la mejor manera de hacerlo. ¿BLW? ¿Purés? ¿Método mixto? Aquí te explico los diferentes enfoques para que puedas elegir el que mejor se adapte a tu familia.</p>

      <h2>Los 3 métodos principales</h2>

      <h3>Alimentación tradicional con purés</h3>
      
      <p>Este es el método <strong>más conocido tradicionalmente</strong>, donde los padres ofrecen alimentos triturados con cuchara.</p>

      <h4>Características:</h4>
      <ul>
        <li><strong>Los padres controlan</strong> qué y cuánto come el bebé</li>
        <li>Se comienza con <strong>texturas muy suaves</strong> (purés líquidos)</li>
        <li>Progresión gradual hacia texturas más gruesas</li>
        <li>Mayor control sobre la ingesta nutricional</li>
      </ul>

      <h4>Ventajas:</h4>
      <ul>
        <li>Fácil de implementar para cuidadores</li>
        <li>Menor desperdicio de comida inicial</li>
        <li>Control preciso de cantidades</li>
        <li>Ideal para bebés que necesitan tiempo extra</li>
      </ul>

      <h4>Consideraciones:</h4>
      <ul>
        <li>Requiere más preparación de alimentos</li>
        <li>El bebé tiene menos control sobre su alimentación</li>
        <li>Puede retrasar el desarrollo de habilidades motoras</li>
      </ul>

      <h3>Baby-Led Weaning (BLW)</h3>
      
      <p>Un enfoque donde el <strong>bebé se alimenta por sí mismo</strong> desde el inicio, explorando alimentos en trozos seguros.</p>

      <h4>Características:</h4>
      <ul>
        <li><strong>El bebé lidera</strong> su proceso de alimentación</li>
        <li>Se ofrecen <strong>alimentos en trozos</strong> apropiados para la edad</li>
        <li>Exploración sensorial completa de texturas y sabores</li>
        <li>Desarrollo de autonomía desde el inicio</li>
      </ul>

      <h4>Ventajas:</h4>
      <ul>
        <li><strong>Desarrollo de coordinación</strong> mano-ojo-boca</li>
        <li><strong>Autorregulación natural</strong> del apetito</li>
        <li>Exposición temprana a texturas variadas</li>
        <li>Participa en comidas familiares desde el inicio</li>
        <li>Menos preparación especial de alimentos</li>
      </ul>

      <h4>Consideraciones:</h4>
      <ul>
        <li>Mayor desperdicio inicial de comida</li>
        <li>Requiere supervisión constante</li>
        <li>Puede generar ansiedad en algunos padres</li>
        <li>Necesita conocimiento sobre cortes seguros</li>
      </ul>

      <h3>Método mixto o combinado</h3>
      
      <p>Combina elementos del BLW y la alimentación tradicional, adaptándose a las <strong>necesidades específicas</strong> de cada bebé y familia.</p>

      <h4>Características:</h4>
      <ul>
        <li><strong>Flexibilidad</strong> según la situación</li>
        <li>Algunas comidas con purés, otras con trozos</li>
        <li>Adaptación según el momento del día o cuidador</li>
        <li>Transición gradual entre métodos</li>
      </ul>

      <h4>Ventajas:</h4>
      <ul>
        <li>Aprovecha los beneficios de ambos métodos</li>
        <li>Se adapta a diferentes contextos familiares</li>
        <li>Menos presión sobre padres y bebés</li>
        <li>Mayor flexibilidad en situaciones sociales</li>
      </ul>

      <h2>¿Cómo elegir el método adecuado?</h2>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #E9A178;">
        <h3>Reflexiona sobre:</h3>
        <ul>
          <li><strong>Tu comodidad y confianza</strong>: ¿Qué método te genera más tranquilidad?</li>
          <li><strong>El desarrollo de tu bebé</strong>: ¿Muestra buena coordinación motora?</li>
          <li><strong>Tu disponibilidad de tiempo</strong>: ¿Puedes supervisar comidas más largas?</li>
          <li><strong>Contexto familiar</strong>: ¿Otros cuidadores están de acuerdo?</li>
          <li><strong>Cultura alimentaria</strong>: ¿Qué se adapta mejor a tus tradiciones?</li>
        </ul>
      </div>

      <h2>Principios importantes independientemente del método</h2>

      <p>Sin importar qué enfoque elijas, estos principios son fundamentales:</p>

      <ul>
        <li><strong>Seguridad ante todo</strong>: Conoce los cortes seguros y supervisa siempre</li>
        <li><strong>Respeta las señales del bebé</strong>: Hambre, saciedad e interés</li>
        <li><strong>La leche sigue siendo principal</strong>: "Comida antes del año es para probar"</li>
        <li><strong>Mantén un ambiente relajado</strong>: Las comidas deben ser momentos agradables</li>
        <li><strong>Sé flexible</strong>: Puedes cambiar de método si no funciona</li>
      </ul>

      <h2>Consejos para el éxito</h2>

      <blockquote>
        <p><strong>Recuerda:</strong> No existe un método "perfecto" para todos los bebés. Lo importante es encontrar lo que funciona mejor para tu familia, mantener la seguridad y disfrutar este proceso de descubrimiento juntos.</p>
      </blockquote>

      <p>Sea cual sea el método que elijas, ten paciencia contigo misma y con tu bebé. Cada pequeño paso es un logro, y tu amor y dedicación son los ingredientes más importantes en esta hermosa aventura alimentaria.</p>
    `,
    excerpt: 'Conoce los diferentes métodos para introducir sólidos: BLW, purés tradicionales y método mixto. Encuentra el que mejor se adapte a tu familia.',
    category: 'BLW'
  },

  // 3. Preguntas frecuentes
  '09d97c3b-c85a-48ed-8209-79b86deeba47': {
    title: 'Preguntas frecuentes sobre el inicio de la alimentación complementaria',
    content: `
      <h1>Preguntas frecuentes sobre el inicio de la alimentación complementaria</h1>
      
      <p>Cuando llega el momento de empezar con los sólidos, surgen muchas dudas. Como madre y asesora en alimentación complementaria, he recopilado las <strong>preguntas más frecuentes</strong> que recibo de las familias. Aquí encontrarás respuestas claras y basadas en evidencia.</p>

      <h2>Seguridad y preparación de alimentos</h2>

      <h3>¿Cuál es la forma más segura de cortar y servir los alimentos?</h3>
      <p>La seguridad es lo más importante. Aquí las pautas por edad:</p>

      <h4>6-8 meses:</h4>
      <ul>
        <li><strong>Trozos largos</strong> del tamaño del puño del bebé</li>
        <li><strong>Forma de bastoncito</strong> que sobresalga de su puñito</li>
        <li><strong>Textura suave</strong> que se deshaga con la presión de la lengua</li>
        <li><strong>Evitar formas redondas</strong> como uvas enteras o tomates cherry</li>
      </ul>

      <h4>8-12 meses:</h4>
      <ul>
        <li><strong>Trozos más pequeños</strong> que pueda tomar con el agarre de pinza</li>
        <li><strong>Tamaño aproximado</strong> de la uña del pulgar del bebé</li>
        <li><strong>Texturas más variadas</strong> pero siempre apropiadas</li>
      </ul>

      <h3>¿Qué alimentos debo evitar el primer año?</h3>
      <div style="background-color: #fff5f5; padding: 20px; border-radius: 8px; border-left: 4px solid #fc8181;">
        <h4>Alimentos prohibidos antes del año:</h4>
        <ul>
          <li><strong>Miel</strong> (riesgo de botulismo)</li>
          <li><strong>Frutos secos enteros</strong> (riesgo de atragantamiento)</li>
          <li><strong>Leche de vaca como bebida</strong> (como ingrediente está bien)</li>
          <li><strong>Alimentos duros y redondos</strong> (uvas enteras, palomitas)</li>
          <li><strong>Pescados altos en mercurio</strong> (tiburón, pez espada)</li>
          <li><strong>Alimentos procesados con exceso de sal/azúcar</strong></li>
        </ul>
      </div>

      <h2>Utensilios y equipo</h2>

      <h3>¿Qué necesito para empezar?</h3>
      <p>Mantén la simplicidad. Lo esencial incluye:</p>

      <h4>Imprescindibles:</h4>
      <ul>
        <li><strong>Trona segura</strong> con bandeja removible</li>
        <li><strong>Baberos</strong> (preferiblemente de silicona fácil de limpiar)</li>
        <li><strong>Platos y vasos</strong> antideslizantes</li>
        <li><strong>Cucharas de silicona suave</strong> para ofrecer purés</li>
      </ul>

      <h4>Opcionales pero útiles:</h4>
      <ul>
        <li>Mantel o alfombra para el suelo</li>
        <li>Cucharas de entrenamiento para el bebé</li>
        <li>Vasos de aprendizaje con boquilla</li>
      </ul>

      <h3>¿Necesito comprar comida especial para bebés?</h3>
      <p><strong>No necesariamente.</strong> Muchos alimentos familiares son perfectos:</p>
      <ul>
        <li>Frutas blandas (plátano, pera madura, aguacate)</li>
        <li>Verduras cocidas (brócoli, zanahoria, calabaza)</li>
        <li>Proteínas suaves (pollo desmenuzado, pescado)</li>
        <li>Cereales (avena, arroz, quinoa)</li>
      </ul>

      <h2>Comportamiento y desarrollo</h2>

      <h3>¿Es normal que mi bebé tire la comida al suelo?</h3>
      <p><strong>Completamente normal.</strong> Tirar comida es parte del aprendizaje:</p>
      <ul>
        <li><strong>Exploración sensorial</strong>: Están aprendiendo sobre texturas</li>
        <li><strong>Desarrollo motor</strong>: Practican coordinación mano-ojo</li>
        <li><strong>Causa y efecto</strong>: Descubren qué pasa cuando sueltan algo</li>
        <li><strong>Comunicación</strong>: Es una forma de decir "no más" o "no me gusta"</li>
      </ul>

      <h3>Mi bebé solo quiere leche, ¿es normal?</h3>
      <p>Sí, es completamente normal. Recuerda:</p>
      <blockquote>
        <p><em>"Comida antes del año es para probar, después del año es para nutrir"</em></p>
      </blockquote>
      <ul>
        <li><strong>La leche sigue siendo principal</strong> hasta los 12 meses</li>
        <li><strong>Algunos bebés tardan más</strong> en interesarse por los sólidos</li>
        <li><strong>Sigue ofreciendo</strong> sin presionar</li>
        <li><strong>Consulta si hay preocupaciones</strong> sobre el crecimiento</li>
      </ul>

      <h2>Timing y rutinas</h2>

      <h3>¿Cuándo del día debo ofrecer comida?</h3>
      <p>La flexibilidad es clave, pero estas pautas pueden ayudar:</p>

      <h4>6-8 meses:</h4>
      <ul>
        <li><strong>1-2 comidas al día</strong> inicialmente</li>
        <li><strong>Momentos donde el bebé esté alerta</strong> pero no demasiado hambriento</li>
        <li><strong>Coincidiendo con comidas familiares</strong> cuando sea posible</li>
      </ul>

      <h4>8-12 meses:</h4>
      <ul>
        <li><strong>3 comidas principales</strong> más 1-2 snacks</li>
        <li><strong>Establecer rutina</strong> pero manteniendo flexibilidad</li>
        <li><strong>Participar en comidas familiares</strong> regularmente</li>
      </ul>

      <h3>¿Debo darle agua?</h3>
      <p>La hidratación es importante:</p>
      <ul>
        <li><strong>Desde los 6 meses</strong>: Puedes ofrecer pequeñas cantidades con las comidas</li>
        <li><strong>No es urgente</strong>: La leche materna/fórmula provee la hidratación principal</li>
        <li><strong>Ofrece en vaso</strong>: Evita biberones para agua</li>
        <li><strong>Cantidad moderada</strong>: 2-4 oz (60-120ml) por día es suficiente inicialmente</li>
      </ul>

      <h2>Lactancia y alimentación complementaria</h2>

      <h3>¿Afectará la comida a mi producción de leche?</h3>
      <p><strong>Al principio, no significativamente</strong>. Algunas consideraciones:</p>
      <ul>
        <li><strong>Ofrece pecho primero</strong> en las primeras semanas</li>
        <li><strong>Mantén las tomas habituales</strong> especialmente nocturnas</li>
        <li><strong>Observa las señales del bebé</strong>: algunos reducen tomas gradualmente</li>
        <li><strong>La producción se ajustará naturalmente</strong> conforme el bebé crezca</li>
      </ul>

      <h2>¿Cuándo preocuparse?</h2>

      <div style="background-color: #fffbeb; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b;">
        <h3>Consulta con tu pediatra si:</h3>
        <ul>
          <li><strong>Rechazo total</strong> de alimentos después de varias semanas</li>
          <li><strong>Pérdida de peso</strong> o falta de ganancia apropiada</li>
          <li><strong>Vómitos frecuentes</strong> o signos de alergia</li>
          <li><strong>Problemas para tragar</strong> o atragantamientos repetidos</li>
          <li><strong>Extremo rechazo a texturas</strong> pasados los 10-12 meses</li>
        </ul>
      </div>

      <h2>Mensaje final</h2>

      <p>Recuerda que <strong>cada bebé es único</strong> y desarrolla sus habilidades alimentarias a su propio ritmo. Tu paciencia, amor y acompañamiento son los ingredientes más importantes en este proceso. Confía en tu instinto maternal y disfruta esta hermosa etapa juntos.</p>

      <p>¿Tienes alguna pregunta específica que no está aquí? No dudes en contactarme. Estoy aquí para acompañarte en cada paso de este camino.</p>
    `,
    excerpt: 'Resuelve todas tus dudas sobre alimentación complementaria: seguridad, utensilios, comportamientos normales, timing y cuándo consultar al pediatra.',
    category: 'FAQ'
  },

  // 4. Artículo de la sal (FORMATO LIMPIO SIN EMOJIS)
  'd3a08fcf-53ec-4134-ada1-3f29a00f805e': {
    title: '¿Los bebés pueden consumir sal?',
    content: `
      <h1>¿Los bebés pueden consumir sal?</h1>
      
      <p>¿Sabías que la <strong>sal</strong> puede ser un tema complejo cuando se trata de alimentación infantil? Muchas familias tienen dudas sobre cuándo y cómo introducir la sal en la dieta de sus bebés. Aquí te explico todo lo que necesitas saber.</p>

      <h2>¿Los bebés pueden consumir sal?</h2>

      <p>La respuesta es <strong>sí, pero con muchas precauciones</strong>. Los riñones de los bebés menores de 1 año aún están en desarrollo y no pueden procesar grandes cantidades de sodio eficientemente.</p>

      <blockquote>
        <p><strong>Recomendación clave:</strong> Los bebés menores de 12 meses no necesitan sal añadida a sus alimentos. Su requerimiento de sodio se cubre completamente con la leche materna o fórmula y los alimentos naturales.</p>
      </blockquote>

      <h2>¿Por qué limitar la sal en bebés?</h2>

      <h3>Desarrollo renal inmaduro</h3>
      <ul>
        <li>Los <strong>riñones del bebé</strong> no están completamente desarrollados hasta alrededor del año</li>
        <li>Exceso de sodio puede <strong>sobrecargar sus riñones</strong></li>
        <li>Puede afectar el <strong>equilibrio de líquidos</strong> en su cuerpo</li>
      </ul>

      <h3>Formación del paladar</h3>
      <ul>
        <li>Los bebés nacen con <strong>preferencia natural por sabores suaves</strong></li>
        <li>Introducir sal temprano puede <strong>alterar sus preferencias</strong> gustativas</li>
        <li>Es mejor que aprendan a <strong>apreciar sabores naturales</strong> de los alimentos</li>
      </ul>

      <h3>Salud cardiovascular futura</h3>
      <ul>
        <li>Establecer <strong>hábitos alimentarios saludables</strong> desde temprano</li>
        <li>Prevenir <strong>hipertensión</strong> en la edad adulta</li>
        <li>Reducir riesgo de <strong>enfermedades cardiovasculares</strong> futuras</li>
      </ul>

      <h2>¿Cuánta sal es segura?</h2>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #647863;">
        <h3>Límites recomendados por edad:</h3>
        <ul>
          <li><strong>0-6 meses:</strong> Sin sal añadida (solo leche materna/fórmula)</li>
          <li><strong>6-12 meses:</strong> Menos de 1g de sal por día (400mg de sodio)</li>
          <li><strong>1-3 años:</strong> Máximo 2g de sal por día (800mg de sodio)</li>
          <li><strong>4-6 años:</strong> Máximo 3g de sal por día (1200mg de sodio)</li>
        </ul>
      </div>

      <h2>Fuentes "ocultas" de sodio</h2>

      <p>Muchos alimentos contienen sodio natural o añadido que debemos considerar:</p>

      <h3>Fuentes naturales (apropiadas):</h3>
      <ul>
        <li><strong>Leche materna y fórmula</strong></li>
        <li><strong>Verduras frescas</strong> (apio, espinacas, remolacha)</li>
        <li><strong>Carnes y pescados frescos</strong></li>
        <li><strong>Huevos</strong></li>
      </ul>

      <h3>Fuentes añadidas (limitar):</h3>
      <ul>
        <li><strong>Quesos curados</strong> y procesados</li>
        <li><strong>Embutidos y carnes procesadas</strong></li>
        <li><strong>Panes y galletas comerciales</strong></li>
        <li><strong>Caldos y sopas enlatadas</strong></li>
        <li><strong>Salsas y condimentos</strong></li>
      </ul>

      <h2>Alternativas saludables para dar sabor</h2>

      <p>Puedes hacer que la comida de tu bebé sea deliciosa sin usar sal:</p>

      <h3>Hierbas aromáticas:</h3>
      <ul>
        <li><strong>Albahaca, orégano, romero</strong> (frescas o secas)</li>
        <li><strong>Perejil, cilantro, menta</strong></li>
        <li><strong>Tomillo, laurel</strong> (retirar antes de servir)</li>
      </ul>

      <h3>Aromáticos naturales:</h3>
      <ul>
        <li><strong>Ajo y cebolla</strong> (en pequeñas cantidades)</li>
        <li><strong>Jengibre fresco</strong> (muy poquito)</li>
        <li><strong>Limón y lima</strong> (unas gotas)</li>
      </ul>

      <h3>Especias suaves:</h3>
      <ul>
        <li><strong>Comino, cúrcuma, paprika</strong> (sin picante)</li>
        <li><strong>Canela</strong> (en preparaciones dulces)</li>
        <li><strong>Nuez moscada</strong> (en muy pequeña cantidad)</li>
      </ul>

      <h2>Consejos prácticos para familias</h2>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #E9A178;">
        <h3>Tips para el día a día:</h3>
        <ul>
          <li><strong>Cocina sin sal</strong> y agrega sal solo al plato de los adultos</li>
          <li><strong>Lee etiquetas</strong> cuidadosamente en productos empacados</li>
          <li><strong>Prepara caldos caseros</strong> sin sal añadida</li>
          <li><strong>Lava alimentos enlatados</strong> para reducir el sodio</li>
          <li><strong>Opta por alimentos frescos</strong> en lugar de procesados</li>
        </ul>
      </div>

      <h2>¿Cuándo puedo empezar a añadir un poco de sal?</h2>

      <p>Después del primer año, puedes empezar a introducir <strong>cantidades muy pequeñas</strong>:</p>

      <ul>
        <li><strong>Usa sal con moderación</strong>: Una pizca pequeña es suficiente</li>
        <li><strong>Prefiere sal marina o del Himalaya</strong>: Sin aditivos químicos</li>
        <li><strong>Mantén el enfoque en sabores naturales</strong>: La sal debe realzar, no dominar</li>
        <li><strong>Observa la reacción del niño</strong>: Algunos prefieren sabores más suaves</li>
      </ul>

      <h2>Señales de alarma</h2>

      <div style="background-color: #fff5f5; padding: 20px; border-radius: 8px; border-left: 4px solid #fc8181;">
        <h3>Consulta al pediatra si observas:</h3>
        <ul>
          <li><strong>Sed excesiva</strong> en el bebé</li>
          <li><strong>Hinchazón</strong> en manos, pies o cara</li>
          <li><strong>Cambios en el patrón de orina</strong></li>
          <li><strong>Irritabilidad inusual</strong> después de comer</li>
          <li><strong>Vómitos o malestar</strong> digestivo frecuente</li>
        </ul>
      </div>

      <h2>Mensaje final</h2>

      <p>Recuerda que establecer <strong>hábitos alimentarios saludables</strong> desde el inicio es uno de los mejores regalos que puedes darle a tu hijo. Al limitar la sal en sus primeros años, estás ayudando a:</p>

      <ul>
        <li><strong>Desarrollar un paladar saludable</strong></li>
        <li><strong>Proteger sus riñones en desarrollo</strong></li>
        <li><strong>Prevenir problemas de salud futuros</strong></li>
        <li><strong>Fomentar el amor por sabores naturales</strong></li>
      </ul>

      <p>Cada decisión consciente que tomas en su alimentación está construyendo las bases para una vida más saludable.</p>
    `,
    excerpt: 'Descubre cuándo y cómo introducir sal en la dieta de tu bebé de forma segura, y conoce alternativas saludables para dar sabor a sus comidas.',
    category: 'BLW'
  },

  // 5. Artículo del agua (FORMATO LIMPIO SIN EMOJIS)
  '8798d790-13b2-42af-a740-37f8ec5da825': {
    title: 'Agua para bebés y niños pequeños',
    content: `
      <h1>Agua para bebés y niños pequeños</h1>
      
      <p>¿Los bebés realmente necesitan agua? ¿Cuándo se les puede empezar a dar? ¿Cuánta es segura? Como madre y asesora en alimentación complementaria, estas son algunas de las preguntas más frecuentes que recibo. Aquí encontrarás <strong>todo lo que necesitas saber</strong> para ofrecer agua a tu bebé o niño pequeño con tranquilidad.</p>

      <h2>¿Cuándo pueden empezar los bebés a tomar agua?</h2>

      <h3>Antes de los 6 meses: NO se recomienda</h3>
      <p>Durante los primeros 6 meses de vida:</p>
      <ul>
        <li><strong>La leche materna o fórmula</strong> proporciona toda la hidratación necesaria</li>
        <li><strong>Los riñones del bebé</strong> aún están madurando y no pueden procesar agua extra eficientemente</li>
        <li><strong>El agua puede interferir</strong> con la absorción de nutrientes importantes</li>
        <li><strong>Riesgo de intoxicación por agua</strong>: Puede alterar el equilibrio de electrolitos</li>
      </ul>

      <blockquote>
        <p><strong>Importante:</strong> Incluso en climas calurosos, los bebés menores de 6 meses solo necesitan leche materna o fórmula más frecuentemente, no agua adicional.</p>
      </blockquote>

      <h3>A partir de los 6 meses: Introducción gradual</h3>
      <p>Con el inicio de la <strong>alimentación complementaria</strong>, puedes comenzar a ofrecer agua:</p>
      <ul>
        <li><strong>Pequeñas cantidades</strong> durante las comidas</li>
        <li><strong>En vaso abierto o de aprendizaje</strong>, no en biberón</li>
        <li><strong>Como complemento</strong>, no como sustituto de la leche</li>
        <li><strong>Observando las señales del bebé</strong>: algunos la aceptan inmediatamente, otros tardan más</li>
      </ul>

      <h2>¿Cuánta agua necesitan según la edad?</h2>

      <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #0ea5e9;">
        <h3>Guía de cantidades por edad:</h3>
        <ul>
          <li><strong>6-12 meses:</strong> 60-120ml (2-4 oz) por día</li>
          <li><strong>12-24 meses:</strong> 120-240ml (4-8 oz) por día</li>
          <li><strong>2-3 años:</strong> 240-480ml (8-16 oz) por día</li>
          <li><strong>3-4 años:</strong> 480-720ml (16-24 oz) por día</li>
        </ul>
      </div>

      <h3>Factores que pueden aumentar las necesidades:</h3>
      <ul>
        <li><strong>Clima caluroso</strong> y alta humedad</li>
        <li><strong>Actividad física aumentada</strong></li>
        <li><strong>Enfermedad</strong> (fiebre, vómitos, diarrea)</li>
        <li><strong>Aire acondicionado o calefacción</strong> que reseque el ambiente</li>
      </ul>

      <h2>¿Qué tipo de agua es mejor?</h2>

      <h3>Agua del grifo</h3>
      <p>En la mayoría de lugares con <strong>agua potable segura</strong>:</p>
      <ul>
        <li><strong>Hervir durante 1 minuto</strong> si el bebé es menor de 6 meses (para preparar fórmula)</li>
        <li><strong>Directa del grifo</strong> si es segura y el bebé ya come sólidos</li>
        <li><strong>Filtrada si prefieres</strong>, pero no es estrictamente necesaria</li>
      </ul>

      <h3>Agua embotellada</h3>
      <p>Si optas por agua embotellada:</p>
      <ul>
        <li><strong>Baja en sodio</strong> (menos de 200mg/litro)</li>
        <li><strong>Sin gas o saborizantes añadidos</strong></li>
        <li><strong>No necesariamente más segura</strong> que el agua del grifo potable</li>
        <li><strong>Más costosa</strong> y genera residuos plásticos</li>
      </ul>

      <h3>Tipos de agua a evitar:</h3>
      <ul>
        <li><strong>Agua con gas</strong> (puede causar molestias digestivas)</li>
        <li><strong>Agua saborizada o con endulzantes</strong></li>
        <li><strong>Agua de pozo no tratada</strong> (riesgo de contaminantes)</li>
        <li><strong>Agua muy rica en minerales</strong> (puede sobrecargar los riñones)</li>
      </ul>

      <h2>¿Cómo ofrecer agua correctamente?</h2>

      <h3>Mejores métodos por edad:</h3>

      <h4>6-9 meses:</h4>
      <ul>
        <li><strong>Vaso abierto pequeño</strong> con tu ayuda</li>
        <li><strong>Vaso de aprendizaje con boquilla</strong></li>
        <li><strong>Durante las comidas</strong> principalmente</li>
        <li><strong>Dejar que exploren</strong> aunque derramen</li>
      </ul>

      <h4>9-18 meses:</h4>
      <ul>
        <li><strong>Vaso abierto</strong> con más independencia</li>
        <li><strong>Vaso con pajilla</strong> (desarrolla habilidades orales)</li>
        <li><strong>Entre comidas</strong> si muestran sed</li>
        <li><strong>Siempre supervisado</strong> para evitar atragantamientos</li>
      </ul>

      <h4>18+ meses:</h4>
      <ul>
        <li><strong>Vaso regular</strong> con mayor autonomía</li>
        <li><strong>Botella de agua personal</strong> para salidas</li>
        <li><strong>Establecer rutinas</strong> de hidratación</li>
      </ul>

      <h2>Señales de que tu bebé necesita más líquidos</h2>

      <div style="background-color: #fffbeb; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b;">
        <h3>Observa estas señales:</h3>
        <ul>
          <li><strong>Orina más concentrada</strong> (amarillo oscuro) o menos frecuente</li>
          <li><strong>Labios o boca secos</strong></li>
          <li><strong>Piel que tarda en volver</strong> a su lugar al pellizcarla suavemente</li>
          <li><strong>Irritabilidad inusual</strong> o letargo</li>
          <li><strong>Llanto sin lágrimas</strong> (en bebés mayores de 3 meses)</li>
        </ul>
      </div>

      <h3>Señales de buena hidratación:</h3>
      <ul>
        <li><strong>Orina clara o amarillo pálido</strong></li>
        <li><strong>Pañales mojados regulares</strong> (6-8 por día en bebés)</li>
        <li><strong>Mucosas húmedas</strong> (boca, labios)</li>
        <li><strong>Piel elástica</strong> y buen color</li>
        <li><strong>Humor normal</strong> y energía apropiada</li>
      </ul>

      <h2>Situaciones especiales</h2>

      <h3>Durante enfermedades</h3>
      <p>Cuando tu pequeño está enfermo:</p>
      <ul>
        <li><strong>Ofrecer líquidos más frecuentemente</strong> en pequeñas cantidades</li>
        <li><strong>Continuar con lactancia</strong> si es lactante</li>
        <li><strong>Consultar al pediatra</strong> sobre soluciones de rehidratación</li>
        <li><strong>Evitar jugos azucarados</strong> que pueden empeorar la diarrea</li>
      </ul>

      <h3>En climas calurosos</h3>
      <ul>
        <li><strong>Ofrecer agua más frecuentemente</strong></li>
        <li><strong>Observar señales de calor excesivo</strong></li>
        <li><strong>Mantener en lugares frescos</strong> cuando sea posible</li>
        <li><strong>Vestir con ropa ligera</strong> y transpirable</li>
      </ul>

      <h3>Durante viajes</h3>
      <ul>
        <li><strong>Llevar agua familiar</strong> para evitar cambios bruscos</li>
        <li><strong>Aumentar la oferta</strong> durante vuelos (el aire es más seco)</li>
        <li><strong>Verificar la seguridad</strong> del agua en el destino</li>
      </ul>

      <h2>Errores comunes a evitar</h2>

      <div style="background-color: #fff5f5; padding: 20px; border-radius: 8px; border-left: 4px solid #fc8181;">
        <h3>No hagas esto:</h3>
        <ul>
          <li><strong>Forzar a beber agua</strong> si no la quieren</li>
          <li><strong>Reemplazar la leche con agua</strong> antes del año</li>
          <li><strong>Dar agua en biberón</strong> después de los 6 meses</li>
          <li><strong>Ofrecer jugos como hidratación</strong> (tienen mucha azúcar)</li>
          <li><strong>Dar cantidades excesivas</strong> que puedan causar intoxicación</li>
        </ul>
      </div>

      <h2>Consejos prácticos para el éxito</h2>

      <h3>Estrategias que funcionan:</h3>
      <ul>
        <li><strong>Sé un modelo</strong>: Que te vea bebiendo agua</li>
        <li><strong>Hazlo parte de la rutina</strong>: Agua con las comidas</li>
        <li><strong>Usa vasos atractivos</strong>: Colores o diseños que le gusten</li>
        <li><strong>Ofrece sin presionar</strong>: Que esté disponible siempre</li>
        <li><strong>Celebra pequeños logros</strong>: "¡Qué bien tomas agua!"</li>
      </ul>

      <h3>Ideas creativas:</h3>
      <ul>
        <li><strong>Agua saborizada naturalmente</strong>: Con rodajas de pepino o limón (después del año)</li>
        <li><strong>Hielos de formas divertidas</strong> (supervisado, para mayores de 2 años)</li>
        <li><strong>Juegos con el agua</strong>: "¿Cuántos sorbitos puedes dar?"</li>
        <li><strong>Horarios regulares</strong>: "Hora del agua" después del parque</li>
      </ul>

      <h2>¿Cuándo consultar al pediatra?</h2>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #647863;">
        <h3>Contacta al médico si:</h3>
        <ul>
          <li><strong>Signos de deshidratación severa</strong></li>
          <li><strong>Rechazo total de líquidos</strong> por más de 8 horas</li>
          <li><strong>Vómitos persistentes</strong> que impiden retener líquidos</li>
          <li><strong>Diarrea severa</strong> con signos de deshidratación</li>
          <li><strong>Cambios drásticos en patrones</strong> de orina o comportamiento</li>
        </ul>
      </div>

      <h2>Mensaje final: Confianza y paciencia</h2>

      <p>Recuerda que aprender a beber agua es <strong>otro hito en el desarrollo</strong> de tu pequeño. Cada niño tiene su propio ritmo, y algunos pueden tardar más en aceptar y disfrutar el agua.</p>

      <p>Lo más importante es:</p>
      <ul>
        <li><strong>Ofrecer sin presionar</strong></li>
        <li><strong>Ser constante y paciente</strong></li>
        <li><strong>Observar las señales de tu hijo</strong></li>
        <li><strong>Consultar cuando tengas dudas</strong></li>
      </ul>

      <p>Tu amor y dedicación son los ingredientes más importantes para ayudar a tu pequeño a desarrollar hábitos saludables de hidratación que le durarán toda la vida.</p>
    `,
    excerpt: 'Guía completa sobre cuándo, cómo y cuánta agua dar a tu bebé según su edad, incluyendo tipos de agua seguros y señales de hidratación.',
    category: 'BLW'
  }
};

async function formatProfessionalBlogPosts() {
  try {
    const client = new MongoClient(MONGO_URL);
    await client.connect();
    const db = client.db(DB_NAME);
    const collection = db.collection('blog_posts');
    
    console.log('✨ REFORMATEANDO BLOG CON ESTILO PROFESIONAL LIMPIO');
    console.log('==================================================');
    console.log('🚫 ELIMINANDO TODOS LOS EMOJIS');
    console.log('📝 APLICANDO FORMATO CONSISTENTE COMO EL DE LA SAL');
    console.log('');
    
    let updatedCount = 0;
    let errors = [];
    
    for (const [postId, newData] of Object.entries(professionalArticles)) {
      try {
        console.log(`📄 Reformateando: "${newData.title}"`);
        console.log(`   ID: ${postId}`);
        
        const updateResult = await collection.updateOne(
          { id: postId },
          { 
            $set: {
              title: newData.title,
              content: newData.content,
              excerpt: newData.excerpt,
              category: newData.category,
              updatedAt: new Date()
            }
          }
        );
        
        if (updateResult.matchedCount === 1) {
          console.log(`   ✅ Actualizado con formato profesional limpio`);
          updatedCount++;
        } else {
          console.log(`   ❌ No se encontró el artículo con ID: ${postId}`);
          errors.push(`ID ${postId}: No encontrado`);
        }
        
      } catch (error) {
        console.error(`   ❌ Error actualizando ${postId}:`, error.message);
        errors.push(`ID ${postId}: ${error.message}`);
      }
    }
    
    await client.close();
    
    console.log(`\n🎊 REFORMATEO PROFESIONAL COMPLETADO`);
    console.log(`===================================`);
    console.log(`✅ Artículos actualizados: ${updatedCount}/${Object.keys(professionalArticles).length}`);
    
    if (errors.length > 0) {
      console.log(`❌ Errores encontrados: ${errors.length}`);
      errors.forEach(error => console.log(`   - ${error}`));
    } else {
      console.log('🎉 ¡Todos los artículos reformateados exitosamente!');
      console.log('');
      console.log('✨ NUEVO FORMATO PROFESIONAL:');
      console.log('• SIN emojis en títulos ni contenido');
      console.log('• Títulos H1, H2, H3 limpios y profesionales');  
      console.log('• Párrafos con excelente separación');
      console.log('• Listas con viñetas simples y organizadas');
      console.log('• Texto resaltado con negritas apropiadas');
      console.log('• Bloques informativos con colores suaves');
      console.log('• Estilo consistente igual al artículo de la sal');
      console.log('• Presentación completamente profesional');
    }
    
  } catch (error) {
    console.error('❌ Error general:', error);
  }
}

formatProfessionalBlogPosts();
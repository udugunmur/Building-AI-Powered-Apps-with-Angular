# Parte 3: Construcción de Aplicaciones de IA con Angular y Genkit

## Capítulo 9: Implementación de Búsqueda Vectorial con RAG y Firestore

Si bien los LLMs son extraordinariamente potentes para comprender y generar lenguaje natural, presentan limitaciones inherentes: su conocimiento está confinado al corpus de datos con el que fueron entrenados, lo que los hace susceptibles a "alucinaciones" (generar información falsa pero verosímil) e incapaces de acceder a datos recientes o específicos de un dominio sin un reentrenamiento costoso y prolongado.

Aquí es donde entra en juego la Generación Aumentada por Recuperación (*Retrieval-Augmented Generation* o RAG), una técnica revolucionaria que busca superar estas barreras permitiendo que los LLMs accedan, recuperen e incorporen información externa, actualizada y específica de un dominio en sus respuestas. Esto reduce significativamente las alucinaciones y ancla a la IA en hechos verificables.

Al final de este capítulo, aprenderá a crear y gestionar un sistema RAG con Firebase y Genkit. Este conocimiento es fundamental para los desarrolladores que buscan crear aplicaciones de próxima generación que combinen el poder de razonamiento de la IA con la fiabilidad de los datos propietarios.

Por lo tanto, en este capítulo cubriremos los siguientes temas:

- Comprensión de RAG
- Construcción de una base de conocimiento con Firestore para su aplicación Angular
- Implementación de la búsqueda vectorial con Genkit y Firestore

---

### Sección 1: Comprensión de RAG

La Generación Aumentada por Recuperación (*Retrieval-Augmented Generation* o RAG) es uno de los avances más significativos en el desarrollo práctico de aplicaciones de IA. Para apreciar su poder, primero debemos comprender el desafío fundamental que aborda: la brecha de conocimiento entre lo que los LLMs saben a partir de su entrenamiento y lo que necesita su aplicación específica.

#### El problema de la brecha de conocimiento

Los LLMs como Gemini, GPT o Claude se entrenan con conjuntos de datos masivos que contienen miles de millones de tokens de texto de libros, sitios web, artículos de investigación e innumerables fuentes más. Este entrenamiento les otorga un conocimiento general impresionante y habilidades de razonamiento. Sin embargo, esta fortaleza viene acompañada de varias limitaciones que afectan su uso práctico en aplicaciones del mundo real:

- **Fecha de corte de los datos de entrenamiento (*Training data cutoff date*)**: Cada LLM tiene una fecha de corte de conocimiento específica, el punto en el que terminan sus datos de entrenamiento. Por ejemplo, un modelo entrenado a principios de 2025 no sabe nada sobre eventos, productos o información que haya surgido después. Si su aplicación necesita proporcionar información actual sobre desarrollos recientes de la industria, precios de acciones, noticias o productos recién lanzados, el LLM simplemente no puede acceder a esta información a través de su entrenamiento.
- **Conocimiento específico del dominio (*Domain-specific knowledge*)**: Incluso durante su período de entrenamiento, los LLMs tienen una exposición limitada al conocimiento especializado de un dominio. La documentación interna de su empresa, catálogos de productos, datos de clientes, especificaciones técnicas o terminología específica de la industria pueden no estar bien representados en los datos de entrenamiento del modelo. Esto significa que el LLM podría dar respuestas genéricas o inexactas cuando se le consulte sobre su dominio específico.
- **Desafíos de personalización (*Personalization challenges*)**: Los LLMs no pueden conocer de forma inherente las preferencias individuales de los usuarios, las interacciones históricas, el contenido personalizado o la información específica del contexto exclusiva de su aplicación. Sin acceso a esta información, no pueden proporcionar experiencias verdaderamente personalizadas y adaptadas a usuarios individuales o casos de uso específicos.
- **Riesgo de alucinación (*Risk of hallucination*)**: Cuando los LLMs carecen de acceso a la información, a veces generan información plausible pero incorrecta, conocida como alucinaciones. Esto presenta riesgos significativos en aplicaciones donde la precisión es primordial, como el asesoramiento médico, la información legal, la asesoría financiera o el soporte técnico.

Estas limitaciones significan que confiar únicamente en el conocimiento preexistente de un LLM es insuficiente para la mayoría de las aplicaciones de producción. Aquí es donde RAG se vuelve esencial.

#### RAG resuelve estos problemas

RAG aborda estos desafíos cambiando radicalmente la forma en que interactuamos con los LLMs. En lugar de pedirle al modelo que confíe únicamente en su entrenamiento, proporciona información relevante como contexto que el modelo puede utilizar para generar respuestas.

El enfoque RAG funciona mediante un proceso de tres etapas: indexar, buscar y generar. Veamos cada etapa.

#### Indexar: Construcción de la base de conocimiento

Antes de que su aplicación pueda recuperar información, necesita crear una base de conocimiento en la que se puedan realizar búsquedas. Esto implica ingerir sus documentos, como catálogos de productos, preguntas frecuentes o guías técnicas, y procesarlos en un formato optimizado para la búsqueda semántica.

Para comprender esta etapa, es útil distinguir la búsqueda semántica de la búsqueda tradicional por palabras clave a la que estamos acostumbrados:

- La **búsqueda por palabras clave (*Keyword search*)** se basa en la coincidencia exacta de palabras. Si un usuario busca "automobile troubleshooting", un motor de palabras clave podría pasar por alto un documento relevante titulado "Car Repair Guide" porque las palabras no coinciden exactamente.
- La **búsqueda semántica (*Semantic search*)**, sin embargo, se centra en el significado y la intención. Entiende que "automobile" y "car" son conceptos relacionados. Al convertir texto en representaciones matemáticas llamadas vectores, el sistema puede identificar contenido que coincida con el contexto de la consulta del usuario, incluso si las palabras específicas difieren.

En la fase de indexación, convertimos su texto sin procesar en estos vectores (un proceso llamado "incrustación" o *embedding*) y los almacenamos en Firestore, creando un índice "inteligente" que el LLM puede consultar de manera efectiva.

El proceso de indexación comienza con el **procesamiento de documentos**, donde el contenido de origen se carga y se limpia. Los documentos pueden ser archivos PDF, páginas web, bases de datos, APIs o cualquier otro contenido estructurado o no estructurado. El sistema extrae el contenido textual mientras preserva metadatos importantes, como fuente, autor, fecha o categoría.

A continuación viene la **división de texto en fragmentos (*text chunking*)**, donde los documentos grandes se dividen en fragmentos más pequeños y semánticamente significativos. Esta estrategia de fragmentación es crucial porque determina la granularidad de la recuperación de información: los fragmentos pequeños mejoran la granularidad, mientras que los fragmentos grandes preservan el contexto. En última instancia, es un equilibrio: los fragmentos deben ser lo suficientemente grandes como para contener pensamientos completos y contexto, pero lo suficientemente pequeños como para ser específicos y relevantes, por lo que el tamaño del fragmento debe adaptarse para reducir el ruido y disminuir los costes de inferencia. Un documento bien fragmentado permite la recuperación precisa de la información exacta necesaria para responder a una consulta.

El núcleo del proceso de indexación es la **generación de incrustaciones (*embedding generation*)**. Cada fragmento de texto se convierte en un vector de alta dimensión (normalmente de 768 a 3072 dimensiones, según el modelo) utilizando un modelo de incrustación (*embedding model*). Estos vectores capturan el significado semántico del texto en forma matemática. Los conceptos similares terminan con representaciones vectoriales similares, incluso si utilizan palabras diferentes. Por ejemplo, "customer support", "help desk" y "user assistance" tendrían incrustaciones similares a pesar de la terminología diferente.

Finalmente, estos vectores se almacenan en una **base de datos vectorial** junto con el texto original y los metadatos. Esta base de datos está optimizada para búsquedas de similitud, lo que permite una recuperación rápida de contenido relacionado semánticamente según las matemáticas vectoriales.

#### Buscar: Recuperación de información relevante

Cuando un usuario hace una pregunta o realiza una solicitud, el sistema RAG entra en acción con la fase de recuperación. Primero, la consulta del usuario se convierte en un vector utilizando el mismo modelo de incrustación utilizado durante la indexación. Esto asegura que las consultas y los documentos almacenados existan en el mismo espacio semántico y puedan compararse de manera significativa.

Luego, el sistema realiza una búsqueda de similitud en la base de datos vectorial. Utilizando técnicas matemáticas como la distancia euclidiana o la similitud del coseno, encuentra los vectores (y sus fragmentos de texto asociados) que son más similares al vector de consulta. Esta búsqueda semántica es mucho más potente que la coincidencia tradicional de palabras clave porque comprende el significado y el contexto. Los $k$ fragmentos más relevantes se recuperan y se clasifican en función de sus puntuaciones de similitud. Se pueden recuperar entre 3 y 10 fragmentos, según los requisitos y el tamaño de la ventana de contexto del LLM.

Si desea obtener más información sobre la distancia euclidiana o la similitud del coseno, puede consultar más detalles aquí: [https://www.baeldung.com/cs/euclidean-distance-vs-cosine-similarity](https://www.baeldung.com/cs/euclidean-distance-vs-cosine-similarity). Comprender estas técnicas le ayudará a apreciar cómo los sistemas RAG filtran eficazmente grandes cantidades de datos para recuperar la información más importante.

#### Generar: Generación de respuestas aumentadas

Con la información relevante recuperada, el sistema ahora puede generar una respuesta informada. Los fragmentos recuperados se ensamblan en un contexto coherente que se adjunta al prompt enviado al LLM. Este contexto normalmente incluye el texto original de los fragmentos y posiblemente metadatos, como información de la fuente o marcas de tiempo.

Un prompt cuidadosamente elaborado le indica al LLM cómo utilizar este contexto. El prompt normalmente establece el rol y la experiencia que debe asumir el LLM, proporciona el contexto recuperado como base fáctica, incluye la consulta original del usuario y brinda instrucciones claras sobre cómo formular la respuesta.

Luego, el LLM genera una respuesta basada tanto en su entrenamiento como en el contexto proporcionado. De manera crucial, se le indica al modelo que priorice la información recuperada sobre su conocimiento general, reduciendo las alucinaciones y mejorando la precisión. Esta arquitectura le permite actualizar la base de conocimiento de su aplicación sin tener que volver a entrenar el modelo.

*(Figura 9.1: Generación de respuestas aumentadas)*

#### RAG vs. MCP

RAG y MCP (que cubrimos en el Capítulo 8) son dos enfoques que permiten a los sistemas de IA acceder a información externa, pero cumplen propósitos diferentes.

- **RAG** se enfoca en mejorar la capacidad de una IA para recuperar y utilizar información fáctica de una base de conocimiento existente, generalmente estática. Es adecuado para tareas como responder preguntas, resumir contenido o generar respuestas basadas en un conjunto predefinido de documentos. Al anclar las salidas en fuentes externas, RAG ayuda a reducir las alucinaciones y respalda casos de uso donde la precisión es importante, incluyendo soporte al cliente, investigación legal y documentación técnica.
- Por otro lado, **MCP** está diseñado para interacciones más dinámicas. Permite que los LLMs realicen tareas de varios pasos que implican trabajar con datos en vivo o servicios externos. Usando MCP, una IA puede planificar y ejecutar acciones como llamar a APIs, consultar bases de datos o realizar cálculos, y luego incorporar los resultados en su razonamiento. Esto lo hace más apropiado para escenarios orientados a tareas como programación, automatización de flujos de trabajo, orquestación de herramientas o análisis de datos en tiempo real.

En resumen, RAG respalda la recuperación de conocimiento de fuentes estáticas, mientras que MCP permite interacciones más activas y orientadas a tareas con sistemas cambiantes. Para ilustrar los beneficios de RAG, exploremos un escenario del mundo real donde construiremos una base de conocimiento con Firestore para su aplicación Angular.

---

### Sección 2: Construcción de una Base de Conocimiento con Firestore para su Aplicación Angular

Firestore es una base de datos en la nube NoSQL flexible y escalable proporcionada por Google, diseñada para el desarrollo móvil, web y de servidores. Almacena datos en documentos, que se organizan en colecciones, y ofrece sincronización de datos en tiempo real y sólidas capacidades de consulta.

En los sistemas RAG, Firestore actúa como la base de datos vectorial, almacenando tanto el contenido textual de los fragmentos de documentación como sus correspondientes incrustaciones vectoriales de alta dimensión. Esto permite búsquedas eficientes de similitud vectorial, lo que permite al sistema recuperar rápidamente los fragmentos de documentos semánticamente más relevantes según la consulta en lenguaje natural del usuario. Su escalabilidad garantiza que la base de conocimiento pueda crecer significativamente, y su integración con Genkit simplifica el proceso de indexación, almacenamiento y recuperación de información para el pipeline de RAG.

Para hacer que RAG sea más concreto, pongámoslo en práctica con Genkit. Imagine un sitio web de documentación técnica para un producto de software. En lugar de que los usuarios tengan que navegar por docenas de páginas para encontrar pasos de configuración específicos, pueden hacer preguntas como: *How do I configure my Acme Corporation e-mail signature on tool ZYX?*. El sistema RAG recupera secciones relevantes de guías de instalación, documentación de seguridad y páginas de preguntas frecuentes, y luego sintetiza una respuesta completa con citas a la documentación de origen. El objetivo es permitir que los usuarios hagan preguntas sobre documentación técnica y reciban respuestas concisas y sintetizadas con referencias al contenido original.

#### Rellenar la base de conocimiento

La base de conocimiento del sistema RAG se completará inicialmente leyendo mediante programación un archivo Markdown completo, específicamente `Acme_Corporation_Guidelines.md`. Este archivo contiene todas las pautas, políticas y procedimientos esenciales de la empresa que los empleados puedan necesitar consultar. Al procesar esta fuente única, el sistema ingiere eficientemente la información necesaria para responder a las consultas de los usuarios sobre las operaciones de la empresa:

```markdown
# Acme Corporation: Knowledge Management & Process Source of Truth ## Purpose This document serves as the definitive guide to Acme Corporation's intelligent documentation system. This system functions as the single source of truth for all technical, operational, and administrative processes, leveraging Retrieval-Augmented Generation (RAG) to provide instant, accurate, and cited answers to employee queries. ## The Knowledge Engine The Acme Knowledge Engine transforms static documentation into an interactive expert assistant. Instead of manual search, it uses semantic understanding to retrieve and synthesize information from: - **Technical Manuals** (Installation, Configuration, API Specs) - **Corporate Policy** (HR, IT, Security, Branding) - **Operational Guides** (Troubleshooting, Best Practices) ## Standard Operating Procedures (SOP) ### How to Query the System Employees should query the system using natural language. The engine will parse the intent, locate the authoritative documents, and return a synthesized response with direct citations. ### Use Case 1: Corporate Identity Compliance **Scenario**: A new employee needs to set up their email signature in the ZYX tool. - **Query**: "How do I configure my Acme Corporation e-mail signature on tool ZYX?" - **Result**: A unified guide showing exactly where to click in Tool ZYX and providing the specific HTML code snippet to paste, ensuring valid corporate identity. You can find the documentation here: https://acme.ai/guidelines/email-signature ## Key Principles 1. **Immediacy**: Answers are generated in real-time based on the latest document versions. 2. **Synthesized Intelligence**: Complex answers are constructed by combining disjointed facts (e.g., combining "How to use the tool" with "What rules to follow").
```

Definir este documento es muy importante, ya que es la base en la que se apoya nuestro sistema para responder preguntas específicas fuera de su contexto habitual. Una vez que este archivo se haya definido cuidadosamente, podemos crear el código en nuestra implementación de Express para guardarlo en la base de datos. En la siguiente sección, generaremos un flujo de Genkit para automatizar este proceso. Este código debe residir en el lado Express de nuestra aplicación.

#### Configuración de los sistemas RAG y Firestore

Echemos un vistazo a las configuraciones de RAG y Firebase. El siguiente código cubre las importaciones esenciales, la inicialización del servicio, las estrategias de fragmentación de documentos y la configuración para indexar y recuperar información de Firestore.

Primero, queremos gestionar las importaciones necesarias y configurar los servicios fundamentales:

```typescript
import { defineFirestoreRetriever } from '@genkit-ai/firebase'; import { googleAI } from '@genkit-ai/google-genai'; import { initializeApp } from 'firebase-admin/app'; import { FieldValue, getFirestore } from 'firebase-admin/firestore'; import fs from 'fs'; import { Document, genkit, z } from 'genkit'; import { chunk } from 'llm-chunk'; import { join } from 'path';
```

Las importaciones de paquetes proporcionadas son cruciales para integrar Genkit con Firebase y aprovechar la IA generativa de Google:

- `@genkit-ai/firebase` ofrece utilidades como `defineFirestoreRetriever` para la recuperación de documentos de Firestore, mientras que `@genkit-ai/google-genai` permite el acceso a los modelos de incrustación y generación de texto de Google a través de `googleAI`.
- El SDK de Firebase Admin, inicializado con `firebase-admin/app`, es esencial para las interacciones con Firestore del lado del servidor. Además, `firebase-admin/firestore` proporciona `FieldValue.vector` para las incrustaciones y `getFirestore` para las instancias de bases de datos.
- Los módulos estándar de Node.js `fs` y `path` manejan las operaciones del sistema de archivos, particularmente para leer archivos markdown.
- Las funcionalidades principales de Genkit, incluidas las definiciones de flujos y modelos, son proporcionadas por `genkit`, con `z` (Zod) garantizando la validación de esquemas.
- Finalmente, `llm-chunk` sirve como una utilidad vital para dividir documentos grandes en fragmentos más pequeños, optimizando el procesamiento del sistema RAG.

A continuación, inicialicemos tanto Firebase como Genkit para que estén listos para su uso:

Puede ubicar estas credenciales en su Consola de Firebase en Configuración del proyecto (*Project Settings*), donde se enumeran en la parte inferior de la pestaña General en la sección Sus aplicaciones (*Your apps*). Para conocer los pasos detallados de integración, consulte la documentación oficial de Firebase: [https://firebase.google.com/docs](https://firebase.google.com/docs).

```typescript
const firebaseConfig = { apiKey: process.env.FIREBASE_API_KEY, projectId: process.env.FIREBASE_PROJECT_ID, appId: process.env.FIREBASE_APP_ID, }; const app = initializeApp(firebaseConfig); const firestore = getFirestore(app); const ai = genkit({plugins: [googleAI()],});
```

Aquí, el objeto `firebaseConfig` almacena la configuración de su proyecto de Firebase, generalmente cargada desde variables de entorno para proteger datos confidenciales y permitir configuraciones específicas según el entorno. La función `initializeApp(firebaseConfig)` utiliza esta configuración para inicializar el SDK de Firebase Admin, que es vital para la autenticación y la interacción con los servicios de Firebase.

Luego, `getFirestore(app)` obtiene una referencia a la instancia de base de datos de Firestore, que es esencial para todas las operaciones de base de datos posteriores. Mientras tanto, `genkit({ plugins: [googleAI()] })` inicializa el entorno de ejecución de IA de Genkit. El componente `plugins: [googleAI()]` registra el plugin de Google AI, integrando así los modelos de IA generativa de Google, como Gemini, y los modelos de incrustación en los flujos de Genkit para su uso dentro de la aplicación. Esta integración le permite aprovechar las potentes capacidades de la IA directamente dentro de su flujo de trabajo para gestionar documentos grandes.

También es necesario dividir esos documentos en fragmentos (*chunks*) más pequeños y manejables antes de incrustarlos e indexarlos. Esto mejora la relevancia de la recuperación y se ajusta a las ventanas de contexto de los LLMs. Para facilitar este proceso, utilice la siguiente configuración para dividir documentos en fragmentos:

```typescript
type SplitOptions = { minLength?: number; maxLength?: number; overlap?: number; splitter?: 'sentence' | 'paragraph'; delimiters?: string; }; const chunkingConfig: SplitOptions = { minLength: 1000, maxLength: 2000, splitter: 'sentence', overlap: 100, delimiters: '', };
```

En este código, estamos preparando documentos de texto para su procesamiento. Una estrategia de fragmentación efectiva es crucial, y aquí es donde entra en juego `SplitOptions`, proporcionando un marco sólido para definir cómo se debe descomponer un documento grande en partes más pequeñas y digeribles. Por ejemplo, al establecer `minLength` y `maxLength`, podemos asegurarnos de que cada fragmento esté dentro del rango de tamaño deseado, quizás entre 1.000 y 2.000 caracteres para un manejo óptimo. Para mantener el contexto a través de estas divisiones, se necesita una superposición (`overlap`) definida, lo que permite que los temas fluyan sin problemas de un fragmento al siguiente.

El divisor (`splitter`) también es importante, ya que determina el método fundamental de división, como cortar el texto en los límites naturales de las oraciones para una mejor legibilidad y coherencia. Luego, `chunkingConfig` asegura que el texto segmentado siga siendo significativo y fácil de procesar.

Ahora, añada el objeto de configuración que centraliza los detalles necesarios tanto para indexar documentos en Firestore como para recuperarlos posteriormente:

```typescript
const indexConfig = { collection: 'AcmeCorporationGuidelines', contentField: 'text', vectorField: 'embedding', embedder: googleAI.embedder('text-embedding-004'), embedderOptions: { outputDimensionality: 768 }, };
```

Primero, definimos el esquema de almacenamiento. La propiedad `collection` le indica al sistema que almacene nuestros fragmentos de documentos en la colección `AcmeCorporationGuidelines` en Firestore. Dentro de cada documento, mapeamos las propiedades utilizando `contentField` para contener el texto legible y `vectorField` para almacenar la incrustación generada. Es sobre este `vectorField` donde operará el índice vectorial que definimos anteriormente.

Luego, configuramos la inteligencia detrás de la búsqueda. Usamos la propiedad `embedder` para seleccionar `text-embedding-004`, un modelo potente de Google AI diseñado específicamente para esta tarea. De manera crucial, pasamos `embedderOptions` para establecer la dimensionalidad de salida en 768. Este valor no es arbitrario; debe coincidir estrictamente con la dimensión especificada en su índice vectorial de Firestore. Si estos números no coinciden, la búsqueda vectorial fallará.

Esta configuración establece los parámetros necesarios para almacenar e indexar datos de texto, pero también necesitamos una forma de limpiar la base de datos antes de que comience un nuevo proceso de indexación.

#### Función para eliminar todos los documentos de la colección

La función asíncrona `deleteAllDocumentsInCollection` es una utilidad para vaciar una colección completa de Firestore. Esto es particularmente útil cuando vuelve a indexar su documentación para garantizar que los datos obsoletos o duplicados se eliminen antes de agregar nuevo contenido:

```typescript
async function deleteAllDocumentsInCollection(collectionName: string) { const collectionRef = firestore.collection(collectionName); const snapshot = await collectionRef.get(); const batchSize = 500; const docs = snapshot.docs; for (let i = 0; i < docs.length; i += batchSize) { const batch = firestore.batch(); const chunk = docs.slice(i, i + batchSize); chunk.forEach((doc) => batch.delete(doc.ref)); await batch.commit(); } }
```

Aquí, el método `firestore.collection(collectionName)` proporciona una referencia a la colección de Firestore deseada. Desde allí, `collectionRef.get()` recupera todos los documentos. Para manejar colecciones grandes de manera eficiente, se utiliza un enfoque de procesamiento por lotes (*batch*). Este método itera a través de los documentos en fragmentos, creando y confirmando un nuevo lote de Firestore para cada fragmento, evitando así los límites de velocidad y asegurando una eliminación fluida.

Como mejor práctica, proteja la producción con guardas de entorno e indexación versionada para evitar la pérdida de datos.

Ahora es el momento de generar y persistir estos fragmentos en la base de datos.

#### Función indexToFirestore

La función `indexToFirestore` toma un array de fragmentos de texto, genera incrustaciones para cada uno y luego almacena tanto el texto como su correspondiente incrustación vectorial en Firestore:

```typescript
async function indexToFirestore(textChunks: string[]) { for (const text of textChunks) { const embedding = ( await ai.embed({ embedder: indexConfig.embedder, content: text, options: indexConfig.embedderOptions, }) )[0].embedding; await firestore.collection(indexConfig.collection).add({ [indexConfig.vectorField]: FieldValue.vector(embedding), [indexConfig.contentField]: text, }); } }
```

La función comienza iterando a través del array proporcionado de fragmentos de texto. Para cada fragmento, el primer paso es transformar el texto sin procesar en una representación matemática. Logramos esto llamando a `ai.embed`, pasando el modelo específico y las opciones de dimensionalidad que definimos anteriormente en `indexConfig`. Dado que el generador de incrustaciones devuelve un array de resultados, extraemos la propiedad `embedding` del primer elemento.

Una vez que tenemos el vector, persistimos los datos en Firestore. Apuntamos a la colección especificada en nuestra configuración y agregamos un nuevo documento que contiene dos campos clave: el campo de contenido almacena el texto legible original, mientras que el campo vectorial almacena la incrustación generada.

Es importante tener en cuenta que no almacenamos el array sin procesar directamente; en su lugar, lo envolvemos en `FieldValue.vector()`. Este método especial asegura que los datos estén estrictamente tipados y formateados para el motor de búsqueda vectorial de Firestore, lo que le permite realizar consultas de similitud de manera efectiva más adelante.

En resumen, el script actúa como un bucle de procesamiento que transforma sistemáticamente sus datos. Para cada fragmento de texto, genera una representación matemática correspondiente, la incrustación vectorial, y la persiste de inmediato en Firestore. Al almacenar el contenido original junto a este vector, completamos de manera efectiva el índice que impulsará las capacidades de búsqueda semántica de la aplicación.

Ahora que los fragmentos están almacenados correctamente, es hora de orquestar todo el proceso.

#### Flujo de Genkit indexAcmeCorporationGuidelines

`indexAcmeCorporationGuidelines` es un flujo de Genkit diseñado para automatizar todo el proceso de leer un archivo markdown, fragmentarlo, eliminar datos antiguos, generar incrustaciones y almacenarlas en Firestore.

Firestore podría no ser el primer nombre en el que piense para datos vectoriales, pero recientemente agregó estas capacidades. Al introducir índices vectoriales dedicados, Firestore ahora permite búsquedas fluidas. Esto permite a los desarrolladores integrar la búsqueda semántica y los motores de recomendación directamente en sus flujos de trabajo NoSQL sin necesidad de gestionar una base de datos vectorial independiente y separada.

Aquí está el código del flujo:

```typescript
export const indexAcmeCorporationGuidelines = ai.defineFlow( { name: 'indexAcmeCorporationGuidelines', inputSchema: z.object({ markdownPath: z .string() .describe('Markdown path to index') .default('Acme_Corporation_Guidelines.md'), }), outputSchema: z.object({ success: z.boolean(), error: z.string().optional(), documentsIndexed: z.number().optional(), }), }, async ({ markdownPath }) => { try { const docTxt = await ai.run('read-file', async () => fs.readFileSync(join(process.cwd(), markdownPath), { encoding: 'utf-8', }) ); const chunks = await ai.run('chunk-it', async () => chunk(docTxt, chunkingConfig) ); await ai.run('delete-existing-documents', async () => { await deleteAllDocumentsInCollection(indexConfig.collection); }); const documents = chunks.map((text) => { return Document.fromText(text, { url: 'https://acme.ai/guidelines' }); }); await ai.run('index-to-firestore', async () => { await indexToFirestore(chunks); }); return { success: true, documentsIndexed: documents.length, }; } catch (err) { return { success: false, documentsIndexed: 0, error: err instanceof Error ? err.message : String(err), }; } } );
```

Comenzamos definiendo la interfaz del flujo usando `inputSchema` y `outputSchema`. Al utilizar Zod, tipamos estrictamente las entradas (esperando una ruta de archivo markdown) y las salidas (devolviendo un booleano de éxito y el recuento de documentos indexados). Esta estructura garantiza la seguridad de tipos y facilita la invocación del flujo desde otras partes de la aplicación o la CLI.

Dentro del flujo, la lógica se desglosa en distintos pasos utilizando `ai.run`. Quizás se pregunte por qué envolvemos operaciones estándar como `read-file` o `chunk-it` dentro de esta función. La razón es la observabilidad. Al etiquetar cada paso, Genkit crea una traza estructurada de la ejecución. Si el flujo falla o se ejecuta lentamente, puede inspeccionar la UI de Desarrollador de Genkit (que veremos más adelante en el capítulo) para ver exactamente qué paso causó el problema: si el archivo no se pudo cargar, si la lógica de fragmentación fue ineficiente o si se agotó el tiempo de escritura en la base de datos.

La lógica de ejecución sigue un camino lineal: lee el archivo Markdown sin procesar, lo segmenta en fragmentos manejables según nuestra configuración y borra la colección de Firestore existente para evitar datos duplicados. Finalmente, activa la función `indexToFirestore` que escribimos anteriormente para generar incrustaciones y guardar los datos. Todo el proceso está envuelto en un bloque `try/catch` para garantizar que cualquier fallo (como un archivo faltante o un error de base de datos) dé como resultado un mensaje de error elegante en lugar de un proceso bloqueado.

*(Figura 9.2: Flujo de Genkit)*

Este flujo integral asegura que todas las pautas de la empresa se procesen, indexen y puedan buscarse eficientemente dentro del sistema RAG. Una vez que los datos están en Firestore, el siguiente paso crucial es permitir una recuperación eficiente mediante la búsqueda vectorial.

---

### Sección 3: Implementación de la Búsqueda Vectorial con Genkit y Firestore

La búsqueda vectorial es una técnica potente para encontrar elementos similares en un conjunto de datos. Funciona convirtiendo datos, como texto o imágenes, en representaciones numéricas llamadas vectores o incrustaciones (*embeddings*). Estos vectores capturan el significado semántico de los datos. Cuando realiza una búsqueda vectorial, básicamente está buscando vectores que estén "cerca" de su vector de consulta en un espacio de alta dimensión, lo que indica similitud conceptual.

Antes de poder realizar búsquedas de similitud vectorial en Firestore, debe crear un índice compuesto con configuración vectorial. Para hacer esto, ejecute el siguiente comando para indicarle a Firestore cómo indexar sus campos vectoriales:

```bash
gcloud firestore indexes composite create --project=XXX --collection-group=AcmeCorporationGuideLines --query-scope=COLLECTION --field-config=vector-config='{"dimension":"768","flat": "{}"}',field-path=embedding
```

Desglosemos los elementos de este comando:

- `gcloud firestore indexes composite create`: Es el comando de Google Cloud SDK para crear un índice compuesto de Firestore.
- `--project=XXX`: Especifica el ID del proyecto de Google Cloud donde reside su instancia de Firestore.
- `--collection-group=AcmeCorporationGuideLines`: Indica que el índice se aplica a todas las colecciones llamadas `AcmeCorporationGuideLines` (o una sola colección si solo existe una con ese nombre).
- `--query-scope=COLLECTION`: Define el alcance del índice para colecciones individuales.
- `--field-config=vector-config='{"dimension":"768","flat": "{}"}',field-path=embedding`: Define el campo `embedding` como un campo vectorial.
  - `dimension`: Especifica la dimensionalidad de las incrustaciones vectoriales. En este ejemplo, es 768, que es una dimensionalidad de salida común para los modelos de incrustación. Este índice debe crearse antes de poder ejecutar consultas vectoriales contra su campo de incrustación.

Para utilizar este índice de forma eficaz, debe definir un recuperador (*retriever*) de Firestore dentro de su flujo de trabajo.

#### Definición del recuperador de Firestore

Ahora que nuestros datos están indexados, necesitamos un mecanismo para consultarlos. Genkit agiliza esto con `defineFirestoreRetriever`, una utilidad que abstrae las complejas matemáticas de la comparación vectorial e interactúa directamente con su índice vectorial de Firestore:

```typescript
const firestoreRetriever = defineFirestoreRetriever(ai, { name: 'firestoreRetriever', firestore, collection: indexConfig.collection, contentField: indexConfig.contentField, vectorField: indexConfig.vectorField, embedder: indexConfig.embedder, distanceMeasure: 'COSINE', });
```

La configuración se basa en gran medida en nuestro objeto `indexConfig` definido anteriormente. Reutilizamos el nombre de la colección, los mapeos de campos y, lo más importante, el modelo de incrustación específico. Esta coherencia es obligatoria: el recuperador debe utilizar exactamente el mismo modelo para generar el vector de consulta que se utilizó para generar los vectores de los documentos almacenados. Si los modelos difieren, las representaciones matemáticas serán incompatibles, lo que hará que los resultados de la búsqueda carezcan de sentido.

Después de eso, definimos la lógica de búsqueda utilizando `distanceMeasure: 'COSINE'`. Esto le indica a Firestore que calcule la similitud en función del ángulo entre el vector de consulta y los vectores de los documentos, en lugar de la distancia en línea recta (distancia euclidiana). Para las incrustaciones de texto de alta dimensión, la similitud del coseno es actualmente el estándar de la industria, ya que captura eficazmente la relación semántica independientemente de la magnitud del vector.

Una vez definido el recuperador, es hora de utilizarlo.

#### Flujo de Acme Corporation (Flujo RAG)

El `acmeCorporationFlow` representa el corazón de nuestra aplicación RAG. Orquesta la interacción entre el usuario, nuestra base de datos de Firestore y el modelo Gemini.

Este es el flujo RAG principal que toma una consulta de usuario, recupera documentos relevantes utilizando el `firestoreRetriever` y luego utiliza un LLM para generar una respuesta completa basada únicamente en el contexto recuperado:

```typescript
export const acmeCorporationFlow = ai.defineFlow( { name: 'acmeCorporationFlow', inputSchema: z.object({ query: z.string().max(500) .default( "I'm a Acme Corporation Sales. How can I add e-mail signature on tool ZYX?" ), }), outputSchema: z.object({ answer: z.string() }), }, async ({ query }) => { const docs = await ai.retrieve({ retriever: firestoreRetriever, query: query, options: { k: 3 }, }); const { text } = await ai.generate({ model: googleAI.model('gemini-3.1-pro'), prompt: `You are acting as a helpful Acme Corporation assistant that can answer questions about company guidelines. Use only the context provided to answer the question. Question: ${query}`, docs, }); return { answer: text }; } );
```

El flujo comienza definiendo una interfaz estricta: acepta una cadena de consulta del usuario (limitada a 500 caracteres) y devuelve una sola cadena de respuesta. Dentro de la lógica, el proceso se ejecuta en dos etapas distintas:

1. **Etapa de recuperación (*Retrieval Stage*)**: Llamamos a `ai.retrieve` utilizando el `firestoreRetriever` que configuramos anteriormente. Entre bastidores, esta función convierte la consulta en lenguaje natural del usuario en un vector, la compara con nuestro índice de Firestore y devuelve los resultados más similares. Aquí, configuramos la opción `k: 3`, indicándole al recuperador que obtenga solo los tres fragmentos de documentos más relevantes. Esto garantiza que le proporcionemos al LLM suficiente contexto para responder a la pregunta sin sobrecargarlo con información irrelevante.
2. **Etapa de generación (*Generation Stage*)**: Con los documentos relevantes en la mano, invocamos `ai.generate` y utilizamos el modelo `gemini-3.1-pro`, elegido por su baja latencia y eficiencia en tareas conversacionales.

El prompt aquí es crítico. Le indicamos explícitamente al modelo: "Use only the context provided". Esta restricción es el núcleo del patrón RAG; obliga a la IA a basar su respuesta en nuestros documentos recuperados en lugar de depender de su conocimiento preentrenado, eliminando eficazmente las alucinaciones. Tenga en cuenta que pasamos el array `docs` directamente a la función `generate`; Genkit formatea automáticamente estos fragmentos recuperados y los inyecta en el prompt como contexto, simplificando el código significativamente.

#### UI de Desarrollador de Genkit

La UI de Desarrollador de Genkit (*Genkit Developer UI*) es una interfaz local diseñada para agilizar las pruebas, la depuración y la iteración de aplicaciones de IA. En general, sirve como una herramienta integral para mejorar el ciclo de vida del desarrollo de aplicaciones de IA.

Para ejecutarla, primero deberá instalar las dependencias `genkit-cli` y `tsx`. Una vez instaladas, puede iniciarla ejecutando este comando (reemplazando `src/index.ts` con su archivo de punto de entrada real):

```bash
npx genkit start -- npx tsx src/index.ts
```

Este comando utiliza `tsx` para ejecutar directamente el archivo TypeScript especificado, lo que permite a Genkit cargar y administrar los flujos definidos en él. El comando proporcionará una URL local, normalmente `http://localhost:4000`, donde podrá acceder a la UI de Desarrollador de Genkit.

Podemos ver la UI de Desarrollador de Genkit aquí. Estamos en la sección **Flows**, donde tenemos los flujos que hemos definido:

*(Figura 9.3: Sección de Flows)*

Ejecutemos el flujo para completar la base de datos como en la Figura 9.4:

1. Desde la interfaz de Flows, haga clic en `indexAcmeCorporationGuideLines`.
2. Ahora puede insertar el nombre del archivo (el predeterminado está bien en este caso: `Acme_Corporation_Guidelines.md`).
3. Haga clic en el botón **Run** para ejecutar el flujo:

*(Figura 9.4: Flujo de indexación)*

Después de ejecutar el flujo, consulte el lado derecho de la Figura 9.4 para ver los tiempos de ejecución detallados de Genkit para cada tarea. Luego confirme que la base de datos se haya completado con los nuevos datos vectoriales revisando la consola de Firebase ([https://console.firebase.google.com/](https://console.firebase.google.com/)), como se muestra en la Figura 9.5:

*(Figura 9.5: Base de datos Firestore)*

Puede encontrar más información sobre cómo utilizar Firestore leyendo la documentación oficial: [https://firebase.google.com/docs/firestore](https://firebase.google.com/docs/firestore).

Ahora ejecutemos el flujo principal para consultar el sistema con el prompt del usuario que se muestra en la Figura 9.6:

1. Desde la interfaz de Flows, haga clic en `acmeCorporationFlow`.
2. Ahora puede cambiar la consulta (la predeterminada está bien en este caso: *I'm an Acme Corporation Sales employee. How can I add an email signature to tool ZXY?*).
3. Haga clic en el botón **Run** para ejecutar el flujo.

En la sección Output, puede ver una buena respuesta basada en la información proporcionada por el sistema RAG:

*(Figura 9.6: Flujo de recuperación)*

Excelente trabajo, hemos logrado nuestro objetivo de expandir la base de conocimiento del LLM con una serie de datos privados y específicos de nuestra empresa.

#### Mostrar contenido mejorado con RAG en Angular

Al igual que en los Capítulos 7 y 8, llamamos a la lógica escrita en Genkit sin ningún problema. De hecho, simplemente necesitaremos exponer una API desde nuestro servidor Express para luego poder ejecutar consultas vectoriales en nuestro RAG. La idea es siempre evitar llamar a la lógica del LLM desde nuestro cliente, pasando siempre por el servidor, y con Angular SSR estamos en buenas manos. Esto garantiza que evitemos exponer claves privadas en el cliente, haciéndolas fácilmente legibles para usuarios maliciosos.

Aquí está la implementación del componente Angular, que demuestra cómo realizar condicionalmente una petición HTTP según el valor de una señal:

```typescript
query = signal<string>(''); // Best practice: Enhance the Angular code by leveraging `status` to handle AI latency, loading states, and errors for production-ready user experiences. resource = httpResource(() => this.query().length ? { url: '/api/query-acme-corporation-guidelines', method: 'POST', } : undefined );
```

Este código define una señal `query` que contiene un valor de tipo string, inicializado como una cadena vacía. El `resource` es un `httpResource` que crea dinámicamente una configuración de petición HTTP. Específicamente, si la señal `query` tiene una longitud mayor que cero, construye una petición POST a `/api/query-acme-corporation-guidelines` con un cuerpo que contiene la consulta; de lo contrario, se evalúa como `undefined`, lo que significa que no se realizará ninguna petición HTTP.

Luego, en el servidor, podemos definir esta lógica:

```typescript
import { expressHandler } from '@genkit-ai/express'; import { googleAI } from '@genkit-ai/google-genai'; import { genkit } from 'genkit/beta'; import { z } from 'zod'; const ai = genkit({ plugins: [googleAI()] }); const acmeCorporationFlow = ai.defineFlow({ name: 'acmeCorporationFlow', inputSchema: z.object({query: z.string() }), outputSchema: z.object({ answer: z.string() }), }, async ({ query }) => { // Here the logic we explained before }, ); app.post('/api/query-acme-corporation-guidelines', expressHandler(acmeCorporationFlow));
```

Aquí puede ver que gracias al paquete `expressHandler` de `@genkit-ai/express`, puede envolver la lógica del flujo y exponer fácilmente un endpoint de Express con solo estas líneas de código. Por lo tanto, puede ver que ahora tenemos un flujo E2E. Desde Angular, puede llamar al servidor Express, que ejecutará el flujo que definimos.

---

### Sección 4: Resumen

Este capítulo proporcionó una comprensión integral de la Generación Aumentada por Recuperación (*Retrieval-Augmented Generation* o RAG), destacando su papel fundamental en la superación de las brechas de conocimiento inherentes y las tendencias a la alucinación de los LLMs. Profundizamos en la implementación práctica de RAG en nuestro código Express, demostrando cómo construir una base de conocimiento sólida utilizando Firestore como base de datos vectorial dentro de una aplicación Angular. A través de los flujos de Genkit, aprendió a ingerir, fragmentar, incrustar e indexar documentación propietaria mediante programación, transformando el contenido estático en un recurso inteligente y consultable.

Esta base debería capacitarlo para crear aplicaciones de IA que no solo sean potentes, sino que también estén fundamentadas en datos confiables, actualizados y contextualmente relevantes.

Aprovechando estos principios, el próximo capítulo explorará técnicas avanzadas para optimizar la gestión y el almacenamiento de datos dentro de sus proyectos de Firebase, asegurando la escalabilidad, la eficiencia y la solidez para sus crecientes aplicaciones impulsadas por IA.

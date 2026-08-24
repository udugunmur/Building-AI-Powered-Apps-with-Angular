# Parte 1: Primeros Principios de la IA

## Capítulo 3: Trabajo con Prompts

Si el modelo Gemini es el motor, entonces los prompts y las configuraciones son el volante y la transmisión. Hasta este punto, hemos tratado la API como una caja negra mágica: entra texto y sale una respuesta. Sin embargo, para construir aplicaciones de nivel profesional, debemos ir más allá de las consultas simples y comprender la mecánica de cómo el modelo interpreta, recupera y genera información.

Comenzaremos refinando su estrategia de entrada, explorando cómo las estructuras Markdown y HTML influyen en la comprensión del modelo, y cómo los prompts multimodales pueden acortar la distancia entre el texto y los datos visuales. Pero un buen prompt es solo la mitad de la batalla. Nos sumergiremos profundamente en los parámetros de configuración que definen la "personalidad" del modelo.

Finalmente, abordaremos las limitaciones inherentes a los LLMs, específicamente el fenómeno de "Perdido en el medio" (*Lost in the Middle*), y cómo las instrucciones del sistema pueden actuar como una barrera de protección (*guardrail*) para mantener sus aplicaciones enfocadas y precisas.

En este capítulo, cubriremos los siguientes temas:

- Introducción al diseño de prompts
- Exploración de herramientas y configuraciones de prompts

---

### Sección 1: Introducción al Diseño de Prompts

El **diseño de prompts (prompt design)** es el proceso de crear prompts, o solicitudes en lenguaje natural, que obtengan respuestas precisas y de alta calidad de un modelo de lenguaje.

Ya introdujimos el concepto de ingeniería de prompts en el [Capítulo 1](https://subscription.packtpub.com/book/web-development/9781806383498/2), pero le recomendamos encarecidamente que consulte la documentación de Gemini y otros recursos, que pueden ayudarle a aumentar la calidad de sus prompts y que suelen ofrecer buenos consejos. Recomendamos especialmente este libro gratuito de Lee Boonstra, desarrolladora en Google: [https://www.gptaiflow.com/assets/files/2025-01-18-pdf-1-TechAI-Goolge-whitepaper_Prompt%20Engineering_v4-af36dcc7a49bb7269a58b1c9b89a8ae1.pdf](https://www.gptaiflow.com/assets/files/2025-01-18-pdf-1-TechAI-Goolge-whitepaper_Prompt%20Engineering_v4-af36dcc7a49bb7269a58b1c9b89a8ae1.pdf).

La forma en que redacta los prompts influye en la respuesta que recibirá del LLM, por lo que es esencial practicar y experimentar al escribirlos. Por ejemplo, en el siguiente fragmento, podemos preguntar: *¿Qué es Angular y qué puedes hacer con él?*:

```typescript
import 'dotenv/config'; import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [ "What is Angular and what can you do with it?" ] }) console.log(response.text) console.log(response.usageMetadata) } main();
```

Aquí, consideremos cómo las palabras clave específicas influyen en la estructura de una respuesta. Por ejemplo, en el prompt anterior, pedimos una explicación sin proporcionar más detalles sobre la solicitud. Esto hace que el modelo genere una respuesta extensa, habitualmente formateada en Markdown:

*(Figura 3.1: Salida del LLM en formato Markdown)*

Para realizar esta petición, consumimos 2058 tokens, como muestra la propiedad `usageMetadata`:

```json
{ promptTokenCount: 12, candidatesTokenCount: 1054, totalTokenCount: 2058, promptTokensDetails: [ { modality: 'TEXT', tokenCount: 12 } ], thoughtsTokenCount: 992 }
```

Si queremos una respuesta más alineada con nuestras expectativas y si deseamos ahorrar presupuesto, podemos proporcionar instrucciones específicas al LLM para que genere respuestas más cortas y precisas:

```typescript
const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [ "Answer both questions in max 50 words each:\n1. What is Angular?\n2. What can you do with it?" ] })
```

Aquí puede ver la respuesta completa:

```text
Here are the answers: 1. **What is Angular?** Angular is an open-source, TypeScript-based front-end web application framework maintained by Google. It's used for building dynamic, single-page applications (SPAs) with a structured approach. It provides comprehensive tools for data binding, routing, and dependency injection, making it suitable for developing complex and scalable web solutions efficiently. 2. **What can you do with it?** You can build robust and scalable single-page applications (SPAs) such as dashboards, e-commerce sites, and social media platforms. It's ideal for large enterprise applications, progressive web apps (PWAs), and even mobile apps using frameworks like Ionic. Angular allows creating interactive user interfaces and rich client-side experiences for various web projects.
```

Esta vez, el consumo de tokens es significativamente menor, solo 507 en lugar de 2058:

```json
{ promptTokenCount: 28, candidatesTokenCount: 153, totalTokenCount: 507, promptTokensDetails: [ { modality: 'TEXT', tokenCount: 28 } ], thoughtsTokenCount: 326 }
```

Los prompts que estamos redactando en este capítulo son muy breves, útiles para fines de demostración. Sin embargo, proporcionar prompts más detallados a menudo producirá resultados mejores, más confiables y más predecibles.

#### Múltiples prompts

En el ejemplo anterior, enviamos un único prompt, donde las instrucciones y ambas preguntas están claramente combinadas, de la siguiente manera:

```typescript
contents: [ "Answer both in max 50 words each:\n1. What is Angular?\n2. What can you do with it?" ]
```

En este caso, el modelo ve todo como una solicitud coherente. Esto hace que sea más probable que devuelva dos respuestas bien separadas, cada una respetando el límite de 50 palabras.

Sin embargo, también podemos reelaborar el prompt utilizando el array `contents` para pedir al LLM que nos proporcione diferentes respuestas, como aquí:

```typescript
contents: [ "What is Angular?", "What can you do with it?", "Answer both in max 50 words each" ]
```

Por defecto, Gemini interpreta cada cadena como un turno de conversación independiente, como múltiples mensajes de usuario. La instrucción `Answer both in max 50 words each` viene después de las preguntas, por lo que el modelo podría:

- Fusionar todo en un solo párrafo.
- O ignorar el límite para una de las respuestas.

Es menos estricto porque las instrucciones no están vinculadas directamente a las preguntas.

Aquí está el ejemplo completo:

```typescript
const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [ "What is Angular?", "What can you do with it?", "Answer both in max 50 words each" ] })
```

En este caso, la respuesta sigue estando en línea con las preguntas, pero recordemos que no tendremos la garantía de que la respuesta esté estructurada de esta manera:

```text
**What is Angular?** Angular is a powerful, open-source framework, maintained by Google, for building dynamic single-page applications (SPAs) using TypeScript. It provides a comprehensive set of tools and a structured, component-based architecture for developing scalable and high-performance web applications, simplifying complex front-end development tasks significantly. **What can you do with it?** You can build robust and complex web applications, including enterprise-grade single-page applications (SPAs), interactive dashboards, e-commerce platforms, and progressive web apps (PWAs). With frameworks like Ionic, it also extends to creating cross-platform mobile applications, enabling a unified development approach for various digital experiences.
```

Por tanto, en este ejemplo, el resultado no varía mucho entre los dos enfoques, pero en general:

- **Un solo prompt**: es conciso, estructurado y más confiable.
- **Múltiples prompts**: sigue siendo un método útil; sin embargo, colocar las preguntas antes de las instrucciones puede provocar problemas de formato. Por el contrario, cuando las instrucciones se proporcionan al final, el enfoque del modelo en las consultas iniciales puede producirse a expensas de seguir las reglas de salida de manera consistente.

#### Sintaxis de Markdown vs HTML

Como habrá notado, los LLMs generan con frecuencia texto en formato Markdown. Algunos frameworks modernos, como Next.js, Astro o Qwik, son capaces de procesar y renderizar contenido Markdown directamente, ya sea en tiempo de compilación o durante el renderizado del lado del servidor.

Por el contrario, cuando se trabaja con frameworks del lado del cliente como Angular o React, este enfoque es menos directo. Dado que estos frameworks no proporcionan soporte integrado para el renderizado de Markdown, la solución más práctica es recurrir a una biblioteca del lado del cliente, como `markdown-it` o `marked`, para convertir Markdown a HTML dinámicamente dentro de la aplicación.

Sin embargo, incluso si escribimos código que se ejecuta en el servidor, es posible que necesitemos formatear el resultado de Markdown en HTML. Hay infinidad de bibliotecas de npm para convertir código Markdown en HTML, y utilizaremos `markdown-it`:

En primer lugar, instale la biblioteca `markdown-it` y sus definiciones de tipos:

```bash
npm install markdown-it @types/markdown-it
```

Ahora importe `markdown-it` e inicialícelo:

```typescript
// 1. import the library import MarkdownIt from "markdown-it"; // 2. create an instance const md = new MarkdownIt();
```

A continuación, podemos convertir la respuesta de Gemini a HTML:

```typescript
const md = new MarkdownIt(); const html = md.render(text); console.log( html );
```

Aunque convertir Markdown a HTML es necesario para una buena interfaz de usuario, introduce un riesgo de seguridad significativo: **Cross-Site Scripting (XSS)**. Aunque el contenido sea generado por una IA, debe tratarlo como una entrada de usuario no confiable.

Un prompt malicioso (o un modelo que "alucina") podría potencialmente generar etiquetas `<script>` o atributos maliciosos que se ejecutarían en el navegador de su usuario si se renderizan sin la validación adecuada.

Cuando traslademos estos ejemplos a Angular, nunca utilice `[innerHTML]` sin precaución. Utilice siempre el `DomSanitizer` integrado de Angular para asegurarse de que el HTML sea seguro. Para una máxima seguridad, considere utilizar una biblioteca de sanitización adicional como DOMPurify durante el proceso de conversión en el servidor o cliente.

Abordaremos este tema más adelante en el libro, especialmente en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16), donde analizamos la seguridad.

Aquí tiene un ejemplo completo que toma una respuesta de Gemini, detecta si contiene Markdown y la renderiza como HTML:

```typescript
import 'dotenv/config'; import { GoogleGenAI } from "@google/genai"; import MarkdownIt from "markdown-it"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: 'what is an apple?' }); const text = response.text || ''; const md = new MarkdownIt(); const html = md.render(text); console.log( html ); } main();
```

Como puede ver, el resultado ahora está formateado en HTML:

*(Figura 3.2: Salida del LLM en formato HTML)*

#### Prompts multimodales

Durante décadas, nuestras interacciones digitales con la inteligencia artificial estuvieron limitadas en gran medida al mundo del texto. Escribíamos preguntas y las máquinas escribían respuestas. Pero la comunicación humana rara vez es tan unidimensional. Vivimos en un mundo rico y visual, donde una imagen verdaderamente vale más que mil palabras. ¿Y si nuestras aplicaciones de IA pudieran participar en ese mundo, comprendiendo no solo nuestras palabras, sino también nuestras imágenes?

Bienvenido a la frontera de la IA multimodal.

El término **multimodal** significa simplemente tener más de un modo, o tipo, de entrada. Una IA multimodal, como Gemini de Google, puede procesar y razonar sobre diferentes tipos de información —como texto, imágenes, audio y vídeo— todo a la vez. Esta capacidad nos traslada más allá de los simples chatbots basados en texto hacia un nuevo ámbito de aplicaciones que pueden ver, interpretar y describir el mundo de una manera que resulta mucho más intuitiva y potente.

Ahora vamos a escribir un programa JavaScript simple que realiza una tarea multimodal clásica: tomará una imagen de nuestro ordenador, la enviará a la API de Gemini junto con un prompt de texto y le pedirá al modelo que describa lo que ve. Este proceso, que implica subir un archivo y luego crear una solicitud combinada de texto e imagen, es una habilidad fundamental para construir la próxima generación de aplicaciones inteligentes.

Por lo tanto, antes de que la IA pueda "ver" la imagen, primero debe subirla utilizando la API File integrada del SDK. Para hacer esto, `ai.files.upload()` es el método que gestiona este proceso:

En primer lugar, cree una carpeta `/assets` en la raíz del proyecto y añada una imagen, como `image.png`.

A continuación, utilizamos el método `ai.files.upload()`, proporcionando la ruta local al archivo de imagen, en este caso, `assets/image.png`. La palabra clave `await` pausa la ejecución del script hasta que se complete la carga del archivo:

```typescript
const image = await ai.files.upload({ file: "assets/image.png", });
```

Aquí puede ver la imagen que utilizamos como prompt:

*(Figura 3.3: La imagen utilizada en el prompt (fuente: Gemini))*

El método devuelve un objeto `image` que contiene metadatos sobre el archivo cargado, incluido su identificador uniforme de recursos (URI) único y su tipo MIME (por ejemplo, `image/png`). Este URI actúa como una referencia del lado del servidor al archivo.

Ahora necesitamos crear el prompt multimodal. Este es el núcleo del script, donde enviamos la solicitud al modelo Gemini:

```typescript
contents: [ createUserContent([ "Describe this picture in a single sentence.", createPartFromUri(image.uri!, image.mimeType!) ]), ]
```

Como puede ver, la propiedad `contents` utiliza el método `createUserContent([...])`. Este es un método auxiliar utilizado para combinar nuestro texto e imagen en un único prompt estructurado. El array que se le pasa contiene dos partes:

- Una cadena de texto simple: `Describe this picture in a single sentence.`
- La información de la imagen: La operación `createPartFromUri(image.uri!, image.mimeType!)` toma el URI y el tipo MIME del archivo cargado previamente y lo empaqueta correctamente para la API. Esto es más eficiente que enviar los datos sin procesar de la imagen con cada petición.

Finalmente, tras esperar la respuesta del modelo, accedemos al texto generado llamando a `response.text` y lo imprimimos en la consola. Esto mostrará la descripción de una sola frase de la imagen generada por el modelo. Aquí está el código fuente completo:

```typescript
import 'dotenv/config'; import { createPartFromUri, createUserContent, GoogleGenAI } from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const image = await ai.files.upload({ file: "assets/image.png", }); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [ createUserContent([ "Describe this picture in a single sentence.", createPartFromUri(image.uri!, image.mimeType!) ]), ] }) console.log(response.text) } main();
```

La salida generada representa la descripción de la imagen que ha subido: `Two software developers actively collaborate on code displayed across multiple monitors in a modern office, with one pointing to a screen.`

Si bien las secciones anteriores se centraron en escribir prompts eficaces, los resultados de alta calidad de la IA son a menudo el fruto de potentes configuraciones y herramientas subyacentes. Ahora cambiaremos nuestro enfoque desde la consulta inicial del usuario hacia el uso estratégico de herramientas de fundamentación (como la Búsqueda de Google), entradas contextuales específicas (como `urlContext`), instrucciones del sistema, temperatura y otras configuraciones para dotar al modelo de un marco operativo superior, garantizando precisión, veracidad de los hechos y experiencia en el dominio.

---

### Sección 2: Exploración de Herramientas y Configuraciones de Prompts

Los modelos de IA, a pesar de todo su poder, tienen una limitación fundamental: su conocimiento no es infinito ni está en tiempo real. Están entrenados con una instantánea masiva pero estática de Internet, lo que significa que no conocen los eventos que ocurrieron ayer y ciertamente no pueden ver el contenido de un artículo nuevo o una página de producto específica que esté consultando. Aquí es donde proporcionar `urlContext` cambia las reglas del juego.

#### urlContext

Piense en `urlContext` como proporcionarle a un brillante investigador un conjunto específico de artículos e informes para un proyecto. En lugar de depender únicamente de su conocimiento general preexistente, el modelo puede leer el contenido en tiempo real de las páginas web que proporcione y utilizar esa información fresca y específica para responder a sus preguntas.

Este proceso, a menudo denominado **fundamentación (grounding)**, hace que las respuestas de la IA sean drásticamente más precisas, relevantes y oportunas. Al darle al modelo acceso directo al material de origen, puede ir mucho más allá de las simples preguntas y respuestas. Esta característica transforma la IA en una potente herramienta de análisis, síntesis y creación.

Estos son algunos ejemplos de casos de uso donde `urlContext` puede ser útil:

- **Convertirse en asistente de investigación**: Delegar tareas complejas de investigación que requieran analizar información de múltiples fuentes activas. En lugar de abrir manualmente una docena de pestañas, puede pedirle al modelo que haga el trabajo.
  - *Ejemplo*:
    ```text
    Here are the URLs for three different digital cameras [PROVIDE URLS]. Please create a comparison table showing their price, sensor size, maximum video resolution, and battery life.
    ```
- **Sintetizar y crear nuevo contenido**: Actuar como creador de contenido, entrelazando información de varias fuentes en una sola pieza coherente. Esto es perfecto para generar resúmenes, informes o artículos basados en información específica y actualizada.
  - *Ejemplo*:
    ```text
    Use the information from these three news articles [PROVIDE URLS] to write a 500-word blog post summarizing the recent product launch. Please include a quote from each source.
    ```
- **Comparar y contrastar documentos**: Analizar múltiples documentos para identificar rápidamente diferencias clave, rastrear cambios o detectar tendencias. Esto resulta invaluable para el análisis de negocios, la investigación académica o la revisión legal.
  - *Ejemplo*:
    ```text
    Please review our company's Q2 and Q3 financial cURLs [PROVIDE URLS]. What were the main drivers of revenue growth in Q3 compared to Q2?
    ```
- **Dominar la documentación técnica**: Apuntar el modelo a un repositorio de GitHub, documentación de API o una guía técnica para obtener explicaciones o instrucciones personalizadas. Puede desenredar código complejo y proporcionar una guía clara paso a paso basada en los documentos oficiales.
  - *Ejemplo*:
    ```text
    Based on the README.md file [PROVIDE URL] in this GitHub repository and this documentation page, generate a bash script to install the project and run its tests.
    ```

#### Sin contexto de URL

Entonces, ¿qué sucede si, por ejemplo, le pedimos al LLM que nos dé la lista de temporadas del programa de televisión Rick y Morty?

```typescript
const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: [ `List all Rick and Morty seasons with released dates from https://en.wikipedia.org/wiki/Rick_and_Morty`, ], })
```

En el momento en que se escribió este libro, la octava temporada había sido anunciada con una fecha de lanzamiento "TBA" (por anunciar), lo que elevaba el total de temporadas conocidas a ocho. Sin embargo, el modelo devolvió con seguridad una lista con solo siete temporadas, omitiendo por completo la última:

```text
* **Season 1:** January 13, 2014 (main series premiere) * **Season 2:** July 26, 2015 * **Season 3:** July 30, 2017 (main season premiere, after the surprise April 1st premiere of "The Rickshank Rickdemption") * **Season 4:** November 10, 2019 * **Season 5:** June 20, 2021 * **Season 6:** September 4, 2022 * **Season 7:** October 15, 2023 * **Season 8:** TBA
```

La respuesta revela la diferencia entre hablarle a un modelo sobre una fuente y darle realmente acceso a la fuente.

Cuando incluye una URL como parte de una cadena de texto simple, el modelo no visita esa página web. Trata a `https://en.wikipedia.org/...` como cualquier otro fragmento de texto. Entiende que hace referencia a Wikipedia, pero no tiene la capacidad —ni el permiso, en este contexto— de navegar por esa URL activa.

En su lugar, el modelo responde basándose en su conocimiento interno preentrenado (su "base de conocimiento"). Piense en ello como un estudiante brillante que leyó y memorizó todo Internet, pero solo hasta un determinado momento en el tiempo (su "fecha de corte de conocimiento").

En nuestro ejemplo de Rick y Morty, los datos de entrenamiento del modelo probablemente se finalizaron antes de que la octava temporada fuera anunciada ampliamente. Por lo tanto, en la "memoria" del modelo sobre Internet y Wikipedia, solo existen siete temporadas. Responde en base a este conocimiento congelado en el tiempo, por lo que su respuesta está desactualizada.

#### Usando contexto de URL

Para obtener datos reales y actualizados de la página, no podemos simplemente mencionar la URL. Necesitamos utilizar las herramientas dedicadas que permiten al modelo obtener y procesar activamente información de la web. Esto es precisamente donde `urlContext` acude en nuestra ayuda.

El nuevo bloque `config` es la clave para desbloquear la capacidad del modelo para navegar por la web:

```typescript
const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [ `List all Rick and Morty season with released dates from https://en.wikipedia.org/wiki/Rick_and_Morty`, ], config: { tools: [{urlContext: {}}], }, })
```

Este objeto de configuración es una instrucción directa para la API de Gemini. Esto es lo que hace:

- `tools`: Un array donde puede habilitar capacidades especiales para el modelo más allá de la simple generación de texto.
- `[{urlContext: {}}]`: Al incluir este objeto, activa explícitamente la herramienta `urlContext`. Esto actúa como un pase de autorización; le está diciendo al modelo: "Está autorizado a identificar URLs dentro del prompt del usuario, obtener su contenido de Internet en tiempo real y utilizar ese contenido para fundamentar su respuesta".

Con esta herramienta habilitada, el proceso del modelo es ahora completamente diferente:

1. Recibe el prompt: "List all Rick and Morty seasons..."
2. Identifica la URL: [https://en.wikipedia.org/wiki/Rick_and_Morty](https://en.wikipedia.org/wiki/Rick_and_Morty).
3. Comprueba sus herramientas disponibles y confirma que `urlContext` está habilitado.
4. Realiza una obtención en tiempo real del contenido de la página web.
5. Genera su respuesta basándose en esta información recién recuperada, ignorando su conocimiento interno más antiguo.

Aquí está el script final:

```typescript
import 'dotenv/config'; import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [ "List all Rick and Morty season with released dates from https://en.wikipedia.org/wiki/Rick_and_Morty", ], config: { tools: [{urlContext: {}}], }, }) console.log(response.text) console.log(response.usageMetadata) } main();
```

Debido a que el modelo lee la página activa de Wikipedia, el texto que devuelve será preciso en el momento en que ejecute el código. Ahora listará correctamente las ocho temporadas conocidas, incluida la más reciente, resolviendo el problema de la fecha de corte de conocimiento:

```text
* **Season 1:** First released on December 2, 2013, and last released on April 14, 2014. * **Season 2:** First released on July 26, 2015, and last released on October 4, 2015. * **Season 3:** First released on April 1, 2017, and last released on October 1, 2017. * **Season 4:** First released on November 10, 2019, and last released on May 31, 2020. * **Season 5:** First released on June 20, 2021, and last released on September 5, 2021. * **Season 6:** First released on September 4, 2022, and last released on December 11, 2022. * **Season 7:** First released on October 15, 2023, and last released on December 17, 2023. * **Season 8:** First released on May 25, 2025, and last released on July 27, 2025.
```

#### Consumo de tokens

Como establecimos en el [Capítulo 2](https://subscription.packtpub.com/book/web-development/9781806383498/3), comprender el uso de tokens es esencial para gestionar tanto el coste como la latencia. Ahora, comparemos los dos enfoques para ver cómo afectan a nuestro presupuesto de tokens.

El objeto `usageMetadata` proporciona la confirmación de que la herramienta fue ejecutada. Esta es una parte crucial de la respuesta cuando se utilizan herramientas, ya que contiene campos específicos, `toolUsePromptTokenCount` y `toolUsePromptTokensDetails`, que muestran exactamente cuántos tokens son procesados por la herramienta.

Aquí puede ver el consumo de tokens de una petición al LLM que no utiliza `urlContext`:

```json
{ promptTokenCount: 27, candidatesTokenCount: 192, totalTokenCount: 1379, promptTokensDetails: [ { modality: 'TEXT', tokenCount: 27 } ], thoughtsTokenCount: 1160 }
```

En comparación, el consumo de tokens de la misma petición que utiliza `urlContext` es significativamente mayor, debido a que Gemini tuvo que analizar todo el contenido de la URL proporcionada:

```json
{ promptTokenCount: 27, candidatesTokenCount: 327, totalTokenCount: 22838, promptTokensDetails: [ { modality: 'TEXT', tokenCount: 27 } ], toolUsePromptTokenCount: 22438, toolUsePromptTokensDetails: [{ modality: 'TEXT', tokenCount: 22438 }], thoughtsTokenCount: 46 }
```

El uso de `urlContext` proporciona una fundamentación potente y específica, pero conlleva un coste arquitectónico significativo: consume muchos más tokens y tiempo que una herramienta de búsqueda general.

A diferencia de una consulta de búsqueda estándar, que solo introduce pequeños fragmentos relevantes en el prompt, el uso de `urlContext` obliga al modelo a ingerir y procesar todo el contenido de texto de la URL especificada. Esto incrementa drásticamente el recuento total de tokens de entrada y, por extensión, la latencia de su respuesta.

Si su frontend en Angular depende de un backend que utiliza sistemáticamente `urlContext`, debe tener en cuenta los siguientes impactos ocultos:

- **Latencia y UX**: La ingesta de URLs grandes puede añadir varios segundos al tiempo de respuesta. Para una UI fluida en Angular, implemente un estado "Pensando..." o un esqueleto de carga (*loading skeleton*) específicamente para estas peticiones.
- **Gestión de cuotas**: Los recuentos elevados de tokens por petición consumirán rápidamente su cuota de tokens por minuto (TPM), provocando potencialmente errores 429 (Too Many Requests) para otros usuarios.
- **Presupuesto y escalabilidad**: Dado que se le factura por token, una sola URL "pesada" puede costar tanto como docenas de consultas simples. Debido a que `urlContext` es una herramienta "pesada", nunca debería ser el método de fundamentación predeterminado para un chatbot de propósito general. En su lugar, debe tratarse como una herramienta de precisión dirigida. Para implementarla eficazmente en un entorno de producción, siga estos tres pilares:
  1. Utilice únicamente URLs y recursos en los que confíe.
  2. No incluya recursos con PDFs o contenido excesivamente grande que pueda ralentizar significativamente la experiencia del usuario.
  3. Si la URL está protegida por un muro de pago (*paywall*), devuelve un 404 o es demasiado grande, recurra suavemente a una búsqueda estándar o devuelva un código de error específico que podamos gestionar fácilmente.

#### Búsqueda de Google

Aunque anteriormente utilizamos la herramienta `urlContext` para darle al modelo una instrucción específica y dirigida de "Ir a esta fuente exacta...", lograr una precisión factual amplia y actual requiere un enfoque diferente.

La función de **fundamentación con la Búsqueda de Google (Grounding with Google Search)** está diseñada para superar las limitaciones temporales generales de los datos estáticos de entrenamiento del LLM.

Esta capacidad conecta el modelo Gemini directamente con la web activa, dotando efectivamente al modelo de una capacidad de investigación en tiempo real necesaria antes de que intente formular una respuesta. Cuando está habilitada, el modelo puede consultar dinámicamente la Búsqueda de Google para encontrar información actual y relevante. Esto incrementa drásticamente la precisión factual al basar la respuesta en datos reales y verificables, y permite que sus aplicaciones aborden con confianza preguntas sobre eventos recientes y noticias de última hora.

Quizás lo más importante para generar confianza sea que la fundamentación permite al modelo proporcionar citas, señalando al usuario directamente las páginas web que utilizó como fuentes. Esta transparencia es invaluable, ya que transforma el modelo de una "caja negra" a un asistente de investigación verificable.

En el ejemplo anterior, utilizamos la herramienta `urlContext` para darle al modelo una instrucción específica y dirigida: "Ve a esta URL exacta y utiliza su contenido". Ahora, cambiamos el mismo ejemplo a la herramienta `googleSearch`. Aunque el prompt sigue siendo el mismo, el comportamiento subyacente y la estrategia del modelo serán fundamentalmente diferentes:

```typescript
import 'dotenv/config'; import { GoogleGenAI } from '@google/genai'; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [ `List all Rick and Morty season with released dates` ], config: { tools: [{googleSearch: {}}], }, }) console.log(response.text) console.log(response.usageMetadata) } main();
```

La herramienta `googleSearch` es mucho más amplia que `urlContext`, capacitando al modelo para actuar más como un verdadero investigador. Cuando habilita `googleSearch`, le está diciendo al modelo: "Utiliza Google para encontrar la mejor información para responder a este prompt".

El modelo ya no está atado a la única URL de su texto. Es probable que realice su propia consulta de búsqueda (por ejemplo, "Rick and Morty seasons release dates") y puede consultar múltiples fuentes, incluidas, entre otras, la página de Wikipedia, para encontrar la respuesta más completa y actualizada.

Con `googleSearch` habilitado, el modelo interpreta su prompt de forma diferente:

- Ve el objetivo principal como "List all Rick and Morty seasons with release dates."
- Trata la URL de Wikipedia como una sugerencia fuerte o un punto de partida, no como una orden estricta.
- Decide de forma autónoma los mejores términos de búsqueda a utilizar.
- Revisa los mejores resultados de su búsqueda en Google y sintetiza la información de las fuentes más confiables que encuentra.
- La respuesta final se basa en una síntesis de la información que recopila, no solo en la lectura directa de una página.

El resultado es muy similar al obtenido con `urlContext`:

```text
* **Season 1:** December 2, 2013 – April 14, 2014 * **Season 2:** July 26, 2015 – October 4, 2015 * **Season 3:** April 1, 2017 – October 1, 2017 * **Season 4:** November 10, 2019 – May 31, 2020 * **Season 5:** June 20, 2021 – September 5, 2021 * **Season 6:** September 4, 2022 – December 11, 2022 * **Season 7:** October 15, 2023 * **Season 8:** May 25, 2025
```

El `usageMetadata` reflejará este proceso diferente de dos maneras:

- `toolUsePromptTokenCount`: identifica la cantidad de tokens consumidos por la herramienta.
- `toolUsePromptTokensDetails`: útil para obtener más detalles sobre el consumo de tokens de la herramienta:

```json
{ promptTokenCount: 27, candidatesTokenCount: 236, totalTokenCount: 496, promptTokensDetails: [ { modality: 'TEXT', tokenCount: 27 } ], toolUsePromptTokenCount: 98, toolUsePromptTokensDetails: [ { modality: 'TEXT', tokenCount: 98 } ], thoughtsTokenCount: 135 }
```

Sin embargo, el consumo de tokens es significativamente menor en comparación con el uso de `urlContext`, principalmente porque la fundamentación con la Búsqueda de Google aprovecha fragmentos de texto y resúmenes altamente relevantes y preprocesados de sus resultados, eliminando la necesidad de que el modelo ingiera y procese todo el contenido de texto de un sitio web especificado.

#### Comprensión de los metadatos de fundamentación

Cuando habilita la herramienta `googleSearch` en su configuración, el objeto de respuesta incluye una propiedad especializada llamada `groundingMetadata`:

```typescript
console.log(response.candidates?.[0]?.groundingMetadata);
```

Este objeto es la "carpeta de pruebas" de la respuesta del modelo. Contiene los datos sin procesar utilizados para anclar la respuesta en la realidad, lo que le permite rastrear exactamente de dónde procede la información:

```json
{ "searchEntryPoint": { "renderedContent": "/* A long string containing pre-rendered HTML/CSS for the Google Search UI */" }, "groundingChunks": [ { "web": { "title": "wikipedia.org","uri": "https://vertexaisearch.cloud.google.com/..." } }, { "web": { "title": "rickandmorty.com","uri": "https://vertexaisearch.cloud.google.com/..." } } ], "groundingSupports": [ { "segment": { "startIndex": 0, "endIndex": 85, "text": "Season 1: December 2, 2013..." }, "groundingChunkIndices": [0, 1, 2, 3] } ], "webSearchQueries": [ "Rick and Morty episodes ", "Rick and Morty all seasons release dates", "..." ] }
```

Como se aprecia en la salida de nuestro script, `groundingMetadata` se compone de varios elementos clave:

- `searchEntryPoint`: Esta es una característica única y muy útil del SDK de Gemini. Proporciona un fragmento HTML/CSS prerrenderizado, un componente de UI de "Sugerencia de Búsqueda de Google" que puede inyectar directamente en su aplicación Angular para proporcionar a los usuarios un enlace visual a los resultados de búsqueda.
- `groundingChunks`: Representan las fuentes o "fragmentos" específicos de información recuperados de la web. Cada fragmento incluye un título y un URI (enlace), proporcionando una ruta directa al material original.
- `webSearchQueries`: Son los términos de búsqueda específicos que el modelo generó y ejecutó para encontrar la información.
- `groundingSupports`: Vincula segmentos específicos de la respuesta de texto del modelo con los `groundingChunks` correspondientes. Esto le permite resaltar exactamente qué frase estuvo respaldada por qué sitio web.

En lugar de simplemente mostrar texto, ahora puede construir "Interfaces de Confianza" donde cada afirmación realizada por la IA va acompañada de una cita en la que se puede hacer clic o el punto de entrada oficial de la Búsqueda de Google, lo que incrementa significativamente la confianza del usuario en su aplicación:

```typescript
const groundingChunksList = response.candidates?.[0]?.groundingMetadata?.groundingChunks; for (const groundingChunk of groundingChunksList || []) { console.log(groundingChunk.web?.title); // i.e. wikipedia.org console.log(groundingChunk.web?.uri); // http://www... }
```

Al acceder al array `groundingChunks` dentro de los metadatos, el código itera a través de cada pieza de evidencia que el modelo recuperó durante su ejecución de la Búsqueda de Google. Para cada fragmento identificado, el script extrae `web.title` y `web.uri`, proporcionando el nombre exacto y el enlace directo al material de origen.

En una aplicación Angular de producción, esta lógica es esencial para generar transparencia, ya que le permite transformar metadatos sin procesar en una sección de "Referencias" interactiva que capacita a los usuarios para verificar la información por sí mismos.

#### Sin herramientas vs urlContext vs Búsqueda de Google

Cuando envía una solicitud como *List all the Rick and Morty seasons with released dates from [DATE]* a un modelo sin herramientas activas, el modelo no puede visitar esa URL en tiempo real y no dispone de un navegador integrado para navegar por Internet. Su conocimiento se basa enteramente en la enorme cantidad de datos con los que ha sido entrenado. Este conocimiento es como una gigantesca "fotografía" de Internet, libros y otros textos tomada hasta una fecha determinada (su fecha de corte de conocimiento).

Como desarrolladores, sabemos que elegir la herramienta adecuada para una tarea es crucial tanto para el rendimiento como para la precisión. En el contexto de la IA, seleccionar el mecanismo de fundamentación correcto impacta directamente en la calidad, la fiabilidad de los datos recuperados y los costes.

Para demostrar claramente las diferencias arquitectónicas y la fidelidad de datos resultante de los enfoques de fundamentación disponibles, recorreremos tres escenarios distintos utilizando una única consulta coherente. Al examinar el comportamiento del modelo cuando se ejecuta sin ninguna herramienta, luego con la herramienta altamente específica `urlContext` y después con la herramienta más amplia `googleSearch`, estableceremos una comprensión práctica de cuándo utilizar cada configuración para obtener resultados óptimos y eficiencia de tokens.

##### Escenario 1: Sin herramientas (el modelo solo)

Cuando la solicitud se envía sin herramientas activas, el modelo trata la URL estrictamente como una cadena de texto en lugar de un enlace accionable. El flujo de procesamiento se desarrolla de la siguiente manera:

1. El modelo lee la URL en su prompt pero no la visita.
2. En su lugar, busca en su "memoria" interna (datos de entrenamiento) para ver si ha encontrado información relacionada con esa página web en el pasado.
3. Si esa página formaba parte de su conjunto de entrenamiento, devolverá los valores que "recuerda" de ese momento.
4. Básicamente, le está dando una respuesta basada en una versión archivada y desactualizada de la página, no en la actual.

##### Escenario 2: Con contexto de URL

Cuando activa una herramienta como `urlContext`, le está otorgando al modelo una capacidad adicional, un superpoder que no tiene de forma nativa. La herramienta `urlContext` actúa como un navegador externo que el modelo puede decidir utilizar. El proceso se convierte en:

1. La plantilla recibe su solicitud y ve la URL.
2. Reconoce que para responder correctamente necesita información actualizada de esa página específica.
3. En lugar de utilizar su memoria interna, "llama" a la herramienta `urlContext`.
4. La herramienta, que a diferencia del modelo puede acceder a Internet, visita la página en ese preciso momento, descarga el contenido HTML y extrae el texto.
5. Este texto fresco y actualizado se devuelve al modelo como contexto.
6. Finalmente, el modelo formula la respuesta basándose en esta información actual y precisa.

##### Escenario 3: Con Búsqueda de Google

Cuando envía la misma solicitud pero con la herramienta `googleSearch` activa, ocurre algo diferente en comparación con los otros dos escenarios. El modelo sigue sin visitar la URL directamente, pero hace algo más inteligente que depender solo de su memoria: utiliza Google. El proceso es el siguiente:

1. La plantilla recibe su solicitud.
2. Comprende que debe encontrar información sobre precios específicos de una página.
3. En lugar de visitar la página, formula una consulta de búsqueda para Google, como *List Rick and Morty seasons and their release dates*.
4. La herramienta `googleSearch` realiza esta búsqueda y devuelve una lista de resultados al modelo, compuesta por título, enlaces y un breve fragmento de texto (descripción).
5. Estos fragmentos se basan en la versión de la página guardada en la caché de Google, no en la página activa. El modelo analiza estos textos breves e intenta extraer información de ellos.

Por lo tanto, queda claro por qué `urlContext` consume más tokens, ya que tendrá que descargar el contenido de toda la página y procesarlo.

#### Salida estructurada

Como se discutió en el [Capítulo 2](https://subscription.packtpub.com/book/web-development/9781806383498/3), Markdown es como una carta formateada, organizada para que la lea un ser humano, con encabezados, listas y texto en negrita. Sin embargo, al construir una aplicación web, Markdown suele ser insuficiente. Para integrar la IA directamente en nuestros componentes de interfaz de usuario, necesitamos un formato que nuestra aplicación pueda entender, manipular e iterar. Aquí es donde JSON se vuelve esencial.

En un entorno Angular, disponer de datos predecibles es crucial. Ya sea que esté rellenando una tabla de datos, renderizando un gráfico o actualizando un almacén de estado, no puede depender del "relleno conversacional" de un LLM. Al obligar a Gemini a devolver un objeto JSON estructurado, tratamos el modelo como una API con seguridad de tipos (*type-safe*), asegurando que la lógica de nuestra aplicación no se rompa debido a formatos inesperados.

Para lograrlo, informamos a Gemini de nuestros requisitos configurando `responseMimeType` y definiendo un `responseSchema`. Esto elimina la necesidad de análisis y validación manuales, proporcionando un objeto JSON "seguro" listo para su uso inmediato.

En la propiedad `config`, primero se establece el formato de salida:

```typescript
responseMimeType: "application/json",
```

Ahora debe importar `Type` desde el SDK de Gemini en la parte superior del archivo:

```typescript
import { GoogleGenAI, Type } from '@google/genai';
```

Con esta importación disponible, puede definir el esquema de sus datos. Este esquema le dice al modelo exactamente cómo anidar arrays y objetos, asegurando que el JSON final sea perfectamente compatible con sus interfaces de Angular:

```typescript
config: { responseMimeType: "application/json", responseSchema: { type: Type.ARRAY, // 1. Response must be an array items: { type: Type.OBJECT, // 2. Componsed by Object properties: { title: { // 3. With a "title" property type: Type.STRING, // 4. of string type }, dates: { type: Type.ARRAY, // 5. and another "dates" property items: { type: Type.STRING, // 6. whose items are of the string type }, }, }, }, }, }
```

Por tanto, lo que debemos hacer es simplemente añadir este esquema al script que hemos estado utilizando hasta ahora para enviar un prompt al LLM, añadiendo las propiedades `responseMimeType` y `responseSchema` a la propiedad `config`. Aquí está el resultado:

```json
[ {"date":["December 2, 2013","April 14, 2014"],"title":"Season 1"}, {"date":["July 26, 2015","October 4, 2015"],"title":"Season 2"}, {"date":["April 1, 2017","October 1, 2017"],"title":"Season 3"}, {"date":["November 10, 2019","May 31, 2020"],"title":"Season 4"}, {"date":["June 20, 2021","September 5, 2021"],"title":"Season 5"}, {"date":["September 4, 2022","December 11, 2022"],"title":"Season 6"}, {"date":["October 15, 2023","December 17, 2023"],"title":"Season 7"} ]
```

A continuación, cuando necesitemos utilizar la respuesta de Gemini en Angular, React o cualquier otra aplicación TypeScript, debemos definir un tipo personalizado que refleje el esquema del resultado. Esto nos permite convertir la respuesta de la IA en un objeto tipado, proporcionándonos compatibilidad total con IntelliSense y seguridad en tiempo de compilación en todos nuestros componentes frontend:

```typescript
export interface AIEventResponse { title: string; dates: string[]; }
```

Al añadir estas propiedades al objeto `config`, pasa de "chatear" con un modelo a "consultar" una fuente de datos estructurada.

#### Temperatura

En el [Capítulo 1](https://subscription.packtpub.com/book/web-development/9781806383498/2), introdujimos los conceptos de temperatura, Top-K y Top-P. El parámetro de temperatura es uno de los más importantes para controlar la "creatividad" del modelo. Piense en él como un termostato para la imaginación:

- **Valores bajos (p. ej., 0.1, 0.2)**: El modelo elige las palabras más probables, lo que significa que la respuesta será más predecible, consistente y "segura". Excelente para tareas fácticas, resúmenes o extracción de datos.
- **Valores altos (p. ej., 0.9, 1.0)**: El modelo asume más riesgos, lo que significa que la respuesta será más sorprendente, creativa y a veces inesperada o aleatoria. Excelente para lluvias de ideas, escritura creativa o generación de variedad.

Para mostrar la diferencia, utilizaremos una pregunta que requiere cierta creatividad.

##### Caso A: temperatura 0.1 (baja creatividad)

Con una temperatura baja cercana a 0, le indicamos al modelo que seleccione siempre el siguiente token estadísticamente más probable, lo que da como resultado una salida altamente predecible, segura y convencional. Por tanto, si le pedimos al LLM que invente nombres de marcas de café y escriba eslóganes, esperamos nombres muy comunes, casi triviales, que vayan directos al grano y se alineen estrechamente con los patrones establecidos:

```typescript
import 'dotenv/config'; import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: "Invent 3 names for a new coffee brand and write a short slogan for each.", config: { temperature: 0.1, } }); console.log(response.text); } main();
```

Ese resultado ilustra perfectamente el efecto de un ajuste de temperatura bajo. Como utilizamos una temperatura de 0.1, la salida generada es altamente restringida y predecible, demostrando una fuerte adhesión a las convenciones de nomenclatura habituales dentro de la industria del café:

```text
Here are 3 names for a new coffee brand, each with a short slogan: 1. **Brand Name: Morning Bloom** * **Slogan:** Cultivate Your Morning. 2. **Brand Name: Terra Nova Coffee** * **Slogan:** Discover Your Next Favorite Brew. 3. **Brand Name: Ember & Bean** * **Slogan:** Crafted Warmth, Every Cup.
```

El modelo priorizó la seguridad y la familiaridad sobre la novedad.

##### Caso B: temperatura 0.9 (alta creatividad)

Ahora, utilizando el prompt anterior, cambiemos la temperatura a 0.9; con una temperatura más alta, espere nombres más evocadores, únicos e imaginativos. El modelo será más atrevido:

```typescript
config: { temperature: 0.9, }
```

Aquí está la salida:

```text
Here are 3 names for a new coffee brand, each with a short slogan: 1. **Brand Name:** **Golden Hour Coffee** * **Slogan:** "Savor Your Golden Moment." 2. **Brand Name:** **Brewpoint** * **Slogan:** "Your Daily Coffee Destination." 3. **Brand Name:** **Altitude Brews** * **Slogan:** "Elevating Your Everyday Cup."
```

Para resumir, la siguiente tabla muestra las diferencias principales entre las configuraciones de temperatura baja y alta, describiendo el caso de uso adecuado para cada ajuste en sus aplicaciones:

| Característica | Respuesta A (Baja Temp) | Respuesta B (Alta Temp) |
| :--- | :--- | :--- |
| **Estilo de los nombres** | Descriptivo, literal, común | Evocador, abstracto, único |
| **Originalidad** | Baja: las respuestas suelen ser similares entre sí | Alta: cada generación puede producir resultados muy diferentes |
| **Predecibilidad** | Muy alta: ideal si desea una respuesta consistente | Muy baja: perfecta para lluvias de ideas y sorpresas |
| **Caso de uso ideal** | Clasificación de productos, generación de descripciones estándar, respuesta a preguntas fácticas | Escritura de poesía, ideas de marketing, creación de diálogos de personajes, arte |

*(Tabla: Temperatura baja vs. alta)*

#### Top-P y Top-K

Mientras que la temperatura modula la probabilidad de que el modelo elija palabras de menor probabilidad (aplanando o agudizando efectivamente la curva de probabilidad), Top-P y Top-K actúan como guardianes de esas elecciones. Le ayudan a refinar aún más la creatividad y la aleatoriedad de la respuesta del modelo truncando la cola larga de tokens poco probables. En lugar de elegir siempre la palabra más probable, el modelo selecciona de un grupo limitado de opciones posibles.

El SDK de Gen AI proporciona dos funciones para establecer estos valores, `topK` y `topP`, que están disponibles en la propiedad `config`:

```typescript
config: { temperature: 0.9, topK: 40, topP: 0.95, }
```

`topK` restringe al modelo para que solo considere los K tokens (palabras o subpalabras) de mayor probabilidad para el siguiente token individual. El modelo calcula las palabras más adecuadas para continuar la oración, las ordena de mayor a menor probabilidad y restringe la selección final únicamente a estos K candidatos principales.

El valor asignado a K controla directamente el tamaño de este conjunto restringido de vocabulario, influyendo en la salida del modelo de las siguientes maneras:

- **Valor bajo (p. ej., `topK: 1`)**: Hace que la respuesta sea muy predecible y menos creativa porque el modelo se ve obligado a elegir siempre la opción más obvia.
- **Valor alto (p. ej., `topK: 40`)**: Incrementa la creatividad y la variedad porque el modelo dispone de un conjunto más amplio de buenas opciones entre las que elegir aleatoriamente.

`topP` (también conocido como *muestreo de núcleo* o *nucleus sampling*) es un método más dinámico para definir el grupo de selección que `topK`. En lugar de limitar la elección a un número fijo de tokens, este enfoque selecciona un grupo de tokens cuya probabilidad acumulada alcanza un valor de umbral P definido (por ejemplo, 0.95 o 95%). Este enfoque basado en probabilidades es adaptativo:

- Si el modelo está muy seguro acerca de la siguiente palabra (por ejemplo, después de "La capital de Italia es..."), el token "Roma" podría tener una probabilidad del 98%. En este caso, el grupo de selección contendrá solo ese token.
- Si el modelo no está seguro (por ejemplo, al principio de una historia creativa), incluirá muchas más palabras en el grupo para alcanzar el umbral del 95%, permitiendo así una mayor creatividad.

En resumen, Top-K filtra los candidatos por un recuento fijo, mientras que Top-P los filtra por probabilidad acumulada. Al ajustar estos parámetros, esencialmente ajusta el ancho del embudo de vocabulario del modelo, equilibrando el determinismo rígido con la variedad creativa.

#### Instrucciones del sistema

La **instrucción del sistema (system instruction)** otorga al modelo de IA un rol persistente, una personalidad y un conjunto de reglas a seguir a lo largo de una conversación, asegurando respuestas consistentes y estructuradas sin tener que repetir sus instrucciones en cada prompt individual. Es la diferencia entre darle a un actor sus notas de personaje una vez antes de una obra de teatro frente a decirle cómo actuar antes de cada una de sus frases.

Estos son algunos ejemplos en los que se beneficia del uso de instrucciones del sistema:

- **Definir un personaje o rol**: Puede ordenar al modelo que adopte un personaje específico. Esto moldea su tono, vocabulario y la perspectiva desde la que responde.
  - *Ejemplo*: `You are a helpful and enthusiastic pirate who explains web development concepts. Always start your response with 'Ahoy, matey!' and include pirate slang.`
- **Imponer un formato de salida específico**: Este es uno de los usos más potentes, como se muestra en su código. Si su aplicación necesita analizar la salida del modelo, puede imponer una estructura estricta como JSON, XML o encabezados específicos de Markdown. Esto hace que la salida del modelo sea fiable y predecible.
  - *Ejemplo*: `Structure each answer with three mandatory sections using Markdown: 'Method', 'Code', and 'Explanation'.`
- **Establecer reglas y restricciones**: Puede proporcionar un conjunto de reglas generales que el modelo no debe infringir. Esto resulta útil para la seguridad, las guías de estilo o para definir el alcance de su conocimiento.
  - *Ejemplo*: `You are a helpful assistant for a family‑friendly website. Do not use profanity, avoid complex technical jargon, and never answer questions about violent topics.`
- **Proporcionar contexto persistente**: Al establecer las instrucciones a nivel del sistema, no tiene que desperdiciar tokens ni añadir complejidad repitiendo sus reglas en cada prompt del usuario. El modelo recuerda sus "notas del director" durante toda la sesión.
  - *Ejemplo*: `All explanations must be limited to three sentences and maintain a concise, technical style.`

Para integrar las instrucciones del sistema, añadamos la propiedad `systemInstruction` en el objeto `config`, utilizando el mismo script empleado hasta ahora, pero cambiando el prompt y añadiendo las instrucciones del sistema:

```typescript
import 'dotenv/config'; import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: "How can i define a variable in python?", config: { systemInstruction: `You're a Python programming Assistant. Provide concise answers. Structure each answer with three mandatory sections using Markdown: '**Method**', '**Code**', and '**Explanation**'. Be brief and get straight to the point. `, }, }) console.log(response.text) console.log(response.usageMetadata) }
```

Aquí está el resultado:

```text
**Method** Assign a value to a name using the assignment operator (`=`). Python infers the variable's type based on the assigned value. **Code** ~~~python variable_name = "Hello" another_variable = 123 ~~~ **Explanation** `variable_name` is assigned the string value `"Hello"`, and `another_variable` is assigned the integer value `123`. This process creates and initializes the variables.
```

La ventaja principal de utilizar `systemInstruction` es que establece un contexto y reglas persistentes que el modelo conserva a lo largo de toda la conversación. En un chat (que utiliza el servicio de chat del SDK y que exploraremos más adelante en el libro), la instrucción del sistema se envía una vez al principio. Esto evita tener que anteponer a cada prompt de usuario el personaje, el tono y las reglas de formato. Esto no solo ahorra tokens, ya que las reglas no se repiten en cada mensaje del usuario, sino que también simplifica significativamente la lógica en el lado de la aplicación.

Además, utilizar instrucciones del sistema significa:

- El formato es predecible y siempre el mismo (Método, Código, Explicación).
- El formato es más rápido de leer y entender, por lo que el usuario sabe exactamente qué esperar y dónde encontrar la información.
- El formato es más fácil de analizar e integrar en su aplicación.
- El formato va directo al grano, eliminando todo el "ruido".

#### Con estado vs sin estado

Para comprender plenamente dónde ofrece mayor valor `systemInstruction`, debemos distinguir entre las dos formas principales en que interactuamos con el modelo. De hecho, la persistencia de sus instrucciones y el coste de repetirlas dependen enteramente de si su aplicación tiene estado (*stateful*) o no tiene estado (*stateless*):

- **Conversación con estado (chat o multi-turno)**: El modelo "recuerda" el historial de la conversación. La instrucción del sistema se establece una vez al inicio y persiste a lo largo de la sesión. Aquí, el valor radica en la eficiencia; define el personaje y las reglas una vez, ahorrando el coste y la repetición de volver a declararlos en cada turno.
- **Petición sin estado (turno único)**: Cada llamada a la API es independiente; el modelo se reinicia después de cada respuesta. Aquí, el valor radica en la estructura. Aunque debe enviar la instrucción con cada llamada, `systemInstruction` separa claramente sus reglas (formato, esquemas JSON, roles) del prompt del usuario.

Si bien `systemInstruction` es particularmente potente en sesiones de chat con estado, donde actúa como una "estrella polar" permanente para el personaje y el rol del modelo, sigue siendo una mejor práctica para peticiones sin estado también.

En un entorno de chat, garantiza que la IA nunca se salga del personaje ni olvide sus reglas de comportamiento, independientemente de cuánto crezca la conversación. Incluso en una llamada única (y sin estado) a `generateContent`, `systemInstruction` proporciona un inmenso valor al separar claramente las instrucciones del modelo (las reglas, roles y restricciones de formato) de la solicitud del usuario (el prompt en sí). Esto hace que el prompt sea más limpio, menos ambiguo y mejora significativamente la adherencia del modelo a restricciones complejas, como la aplicación del esquema JSON que analizamos anteriormente.

#### La IA y la ventana de contexto

Comprender la **ventana de contexto (context window)** es primordial para cualquier desarrollador que trabaje con IA, aunque sigue siendo un concepto frecuentemente malentendido. No es simplemente un componente de una interacción de IA; por el contrario, abarca la totalidad del diálogo continuo entre un usuario y un modelo de IA.

Específicamente, comprende tanto los tokens de entrada como los de salida intercambiados durante una conversación. Los tokens de entrada pueden incluir un prompt del sistema que establece el personaje o las directrices de la IA, junto con el mensaje o consulta directa del usuario. La salida es la respuesta del LLM, como se muestra en la siguiente ilustración:

*(Figura 3.4: Chat simple)*

A medida que avanza una conversación y se intercambian más mensajes, el número acumulado de tokens dentro de esta ventana de contexto se expande de forma natural. Sin embargo, este crecimiento no puede continuar indefinidamente.

Cada modelo de IA está diseñado con un límite finito y codificado de forma rígida para el número de tokens que puede procesar o "ver" en un momento dado.

Imagine una conversación extensa desarrollándose; finalmente, se alcanzará este límite de tokens. Intentar consultar al LLM con una conversación que supere este umbral normalmente resultará en un mensaje de error de la API, deteniendo la interacción. Los desarrolladores pueden incluso encontrarse con este límite durante la generación de la respuesta de una IA:

*(Figura 3.5: Límite de contexto)*

Un mensaje podría comenzar dentro de la ventana permitida, pero a medida que la IA continúa generando resultados, podría superar el límite a mitad de frase, dando lugar a una respuesta incompleta o errónea. El modelo en sí, aunque sofisticado, no está inherentemente equipado para autorregularse o eludir las limitaciones de su propia ventana de contexto, lo que convierte estos problemas en un desafío tangible para los desarrolladores. Por lo tanto, gestionar esta memoria finita se convierte en una responsabilidad central del desarrollador, que requiere la implementación estratégica de técnicas como el resumen, la poda (*pruning*) y el almacenamiento vectorial externo para mantener un diálogo coherente a largo plazo, que veremos en breve.

#### El problema de "Perdido en el medio"

Más allá de estos límites estrictos, un problema más sutil pero significativo asociado con ventanas de contexto más grandes es el fenómeno conocido como **perdido en el medio (lost in the middle)**. La siguiente ilustración visualiza una conversación muy larga como una serie de círculos (turnos), donde cada círculo representa un mensaje individual:

*(Figura 3.6: Problema de perdido en el medio)*

Mientras que los mensajes al principio del historial de conversación y los del final tienden a tener una fuerte influencia en la salida de la IA, la información contenida en las secciones intermedias a menudo recibe menos atención por parte del LLM. Esta es una característica de comportamiento bien documentada de muchos modelos de IA y se vuelve cada vez más pronunciada a medida que la ventana de contexto se expande.

En consecuencia, al evaluar un modelo de IA, los desarrolladores deben actuar con cautela y evitar la suposición simplista de que un límite de ventana de contexto enorme es inherentemente superior. Si bien una capacidad impresionante puede parecer ventajosa para dar cabida a diálogos extensos, tales modelos siguen siendo susceptibles a los problemas de "perdido en el medio".

Además, una ventana de contexto más grande a veces puede dificultar la capacidad del modelo para recuperar piezas específicas de información de manera efectiva desde su propio contexto.

Esto significa que, incluso si un modelo admite teóricamente una ventana de contexto enorme, la experiencia práctica a menudo demuestra que utilizar menos tokens dentro de ese contexto genera generalmente resultados más precisos y fiables. Por lo tanto, un enfoque consciente de la gestión del contexto, priorizando la concisión y la relevancia, casi siempre conduce a un mejor rendimiento y a una experiencia de usuario más robusta.

En última instancia, necesitamos formas prácticas de gestionar la memoria a corto plazo limitada de la IA (la ventana de contexto) dentro de nuestras aplicaciones. Dado que el modelo Gemini no puede gestionar esto por sí solo, nosotros, como desarrolladores, debemos intervenir. Estas son las estrategias principales:

- **Poda (Pruning)**: Esto es como tomar notas en una reunión larga. Cuando el historial de chat se vuelve demasiado extenso, le pide a Gemini que resuma las partes más antiguas.
  - *Ejemplo*: `Summarize the first 10 messages into one sentence.` Luego reemplaza esos 10 mensajes largos en su historial con ese único resumen corto.
- **Ventana fija (Fixed Window)**: Esta es la forma más sencilla de mantener el coste y la longitud predecibles: solo conserva el historial reciente.
  - *Ejemplo*: Decide que su chat solo recordará los últimos 15 intercambios. Cuando llega el mensaje 16, se elimina el primero. Su aplicación debe descartar el mensaje más antiguo antes de enviar la petición a la API.
- **Almacenamiento Vectorial (RAG - Vector Storage)**: Esta es la solución avanzada para un recuerdo perfecto a lo largo de períodos muy prolongados. La **Generación Aumentada por Recuperación (Retrieval-Augmented Generation o RAG)** es un patrón arquitectónico que optimiza la salida de un LLM haciendo referencia a una base de conocimiento autorizada fuera de sus datos de entrenamiento antes de generar una respuesta. Para implementar esto, nos basamos en el Almacenamiento Vectorial. En lugar de almacenar texto como cadenas simples, convertimos sus datos en **embeddings**, listas de números de punto flotante (vectores) que representan el significado semántico del texto.
  - *Ejemplo*: Convierte cada mensaje en un código matemático (un vector) y lo almacena en una base de datos especial. Cuando el usuario hace una nueva pregunta, su aplicación consulta la base de datos para encontrar los códigos pasados más relevantes y solo envía esos fragmentos específicos de alta prioridad de vuelta a Gemini.

---

### Sección 3: Resumen

En este capítulo, comenzamos refinando nuestra entrada, dominando el formato Markdown y HTML para estructurar eficazmente nuestros prompts y desbloqueando el conjunto de herramientas avanzadas de Gemini. A continuación, aprendimos a fundamentar el modelo con datos en tiempo real mediante `urlContext` y `googleSearch`. De manera crucial, analizamos el consumo de tokens de estas herramientas, lo que nos proporcionó la perspectiva necesaria para equilibrar el rendimiento con el coste.

También obtuvimos un control preciso sobre la salida de la IA. Aprendimos a aplicar esquemas JSON estrictos para un análisis fiable de los datos y ajustamos la creatividad del modelo mediante la temperatura, Top-P y Top-K.

Por último, definimos las funciones de las instrucciones del sistema tanto en interacciones con estado (chat) como sin estado, y abordamos el fenómeno de "Perdido en el medio", comprendiendo cómo gestionar las ventanas de contexto para lograr la máxima precisión de recuperación.

Con esta potente base del lado del servidor establecida, estamos listos para dar el siguiente paso. En el próximo capítulo, daremos vida a estos conceptos integrándolos en una aplicación dinámica de Angular. Dejaremos atrás los simples registros de consola para construir una interfaz de usuario completamente interactiva, abordando casos de uso del mundo real que aprovechan todo el poder de Gemini dentro de un framework frontend moderno.

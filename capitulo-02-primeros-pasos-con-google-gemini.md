# Parte 1: Primeros Principios de la IA

## Capítulo 2: Primeros Pasos con Google Gemini

El mundo del desarrollo de software se está reconfigurando por el rápido auge de la IA generativa. Entre los muchos frameworks y bibliotecas que están surgiendo, la familia de modelos Gemini de Google ha allanado el camino, creando una plataforma potente y accesible diseñada desde cero para ser nativamente multimodal. En este contexto, la **multimodalidad** significa que el modelo no se limita al texto, sino que puede procesar y razonar simultáneamente a través de diversos tipos de datos, incluidos imágenes, vídeo, audio y código, dentro de una interfaz única y unificada. Este enfoque permite un razonamiento avanzado, ergonomía para el desarrollador y una integración fluida con las tecnologías web modernas.

Antes de que podamos comenzar a construir aplicaciones impulsadas por IA, necesitamos cubrir una base básica pero esencial para garantizar una experiencia fluida. Una de las primeras cosas que debemos hacer es comprender qué es la API de Gemini, por qué es tan potente y cómo obtener las credenciales necesarias a través de Google AI Studio. También realizaremos un breve recorrido por las características principales de Gemini para apreciar cómo ha evolucionado más allá de los modelos simples basados en texto.

Otro tema introductorio importante, y a veces desafiante, es la configuración del entorno de desarrollo. Hacerlo bien al principio de un proyecto puede reducir la fricción a medida que crece nuestra aplicación. Por lo tanto, una parte de este capítulo está dedicada a configurar un proyecto Node.js e integrar el SDK oficial de Google GenAI. Esta herramienta abstrae gran parte del código repetitivo (*boilerplate*) de bajo nivel, permitiéndole concentrarse en la innovación en lugar de en los detalles de implementación. Utilizaremos esta configuración para realizar nuestras primeras llamadas a la API desde cero, familiarizarnos con la anatomía de una petición de Gemini y dar un vistazo preliminar a la construcción de ejemplos prácticos del mundo real.

Para resumir, estos son los temas principales que exploraremos en este capítulo:

- Qué es Google Gemini
- Exploración de la API de Gemini y el SDK de GenAI
- Rendimiento y consumo

---

### Sección 1: Requisitos Técnicos

Antes de profundizar, primero debemos asegurarnos de que nuestro banco de trabajo digital esté debidamente equipado. Como cualquier oficio, el desarrollo de software se basa en un conjunto básico de herramientas. Por favor, asegúrese de tener instaladas las siguientes antes de continuar:

- **Node.js LTS (v.24 o superior)**: [https://nodejs.org](https://nodejs.org/)
- **Git**: [https://git-scm.com](https://git-scm.com/)
- Un editor de texto o IDE, tal como:
  - **Google AntiGravity**: [https://antigravity.google](https://antigravity.google/)
  - **Visual Studio Code**: [https://code.visualstudio.com](https://code.visualstudio.com/)
  - **WebStorm**: [https://www.jetbrains.com/webstorm/](https://www.jetbrains.com/webstorm/)
- Una cuenta de Google

El código fuente de los ejemplos a lo largo del libro está alojado en varios repositorios, a los que se puede acceder directamente en el sitio web oficial del libro: [https://www.building-ai.app/](https://www.building-ai.app/). Este sitio sirve como centro neurálgico donde los lectores pueden descargar los paquetes de código completos y actualizados y acceder a recursos adicionales para apoyar su proceso de aprendizaje.

---

### Sección 2: Qué es Google Gemini

Google Gemini es una familia de modelos nativamente multimodales, diseñados para comprender, operar y combinar diferentes tipos de información sin fisuras. Su punto fuerte radica en su capacidad para procesar texto, imágenes, audio y vídeo con la misma fluidez que lo haría un ser humano. Esto abre un amplio abanico de posibilidades más allá de la simple generación de texto.

Puede proporcionar una imagen y pedir a Gemini que la describa, que escriba código basado en un diagrama visual, o incluso que analice el contenido de un vídeo o genere archivos multimedia desde cero. La API destaca por su razonamiento sofisticado y su capacidad para resolver problemas, lo que la convierte en una poderosa herramienta para tareas complejas que requieren una comprensión profunda.

A continuación, se muestra un resumen de las características más interesantes de Gemini:

- **Nativamente multimodal**: Comprende texto, imágenes, audio y vídeo de forma fluida.
- **Razonamiento avanzado**: Resuelve problemas complejos de matemáticas, ciencia y lógica.
- **Ventana de contexto masiva**: Procesa y analiza miles de páginas a la vez.
- **Generación de código superior**: Escribe, depura y explica código en múltiples lenguajes.
- **Generación creativa de imágenes y vídeos**: Crea y edita imágenes y vídeos realistas y de alta calidad a partir de texto.
- **Análisis profundo de documentos**: Extrae información valiosa de grandes archivos PDF, documentos y conjuntos de datos.
- **Integración fluida con Google**: Funciona dentro de Gmail, Docs y otras aplicaciones de Google.
- **Capacidades agénticas**: Puede realizar tareas y automatizar flujos de trabajo por usted.
- **Fluidez conversacional**: Mantiene un diálogo natural, matizado y útil.
- **Herramientas de fundamentación (Grounding tools)**: Permite a Gemini obtener e incorporar información en tiempo real desde la web en sus respuestas. Para aplicaciones interactivas, la API también admite streaming, que entrega las respuestas de forma incremental a medida que se generan, creando una experiencia de usuario más dinámica y reactiva.

Además, Gemini ofrece funcionalidades avanzadas como la llamada a funciones (*function calling*) para la integración con herramientas externas, Protocolos de Contexto Modernos (Modern Context Protocols o MCPs) e Interfaces de Programación de Aplicaciones (APIs), así como instrucciones del sistema para guiar el tono, la personalidad y el formato de salida del modelo con un alto grado de control.

#### Modelos de Gemini

No todas las tareas de IA generativa son iguales. Una aplicación que necesita resumir instantáneamente el correo electrónico de un usuario no requiere el mismo poder de razonamiento profundo que una diseñada para analizar un informe financiero de 1.000 páginas. Reconociendo esto, Google ofrece una familia de modelos Gemini, no una solución única para todos los casos.

Como desarrollador, una de sus primeras y más críticas decisiones es elegir el modelo adecuado para su tarea. Esta elección siempre implica un compromiso a nivel "macro" entre tres factores clave:

- **Coste**: El impacto financiero de ejecutar el modelo, medido habitualmente en precio por cada 1.000 o 1 millón de tokens de entrada/salida.
- **Velocidad (Latencia)**: La capacidad de respuesta de la aplicación, específicamente la rapidez con la que el modelo devuelve el primer token y su rendimiento general de generación.
- **Capacidad (Razonamiento)**: La capacidad del modelo para gestionar lógica compleja, grandes ventanas de contexto y el seguimiento de instrucciones matizadas sin provocar alucinaciones.

Los modelos principales con los que trabajará en este libro, Gemini Pro y Gemini Flash, representan los dos extremos de este espectro de compensación:

- **Gemini Pro (`gemini‑3‑pro‑preview`)**: Este es el modelo de alta capacidad y propósito general. Piense en él como la herramienta de "trabajo pesado". Elige Pro cuando la calidad y la precisión de la respuesta son primordiales. Sobresale en el razonamiento sofisticado, la resolución de problemas complejos de varios pasos, la programación avanzada y la generación de contenido profundo y matizado. Este poder superior tiene como contrapartida una mayor latencia (es más lento) y un precio más alto por token.
- **Gemini Flash (`gemini‑3‑flash‑preview`)**: Este modelo es el especialista en velocidad y eficiencia. Está altamente optimizado para ofrecer una baja latencia y un coste significativamente menor, lo que lo convierte en la opción ideal para aplicaciones de alta frecuencia y "conversacionales" donde una respuesta casi instantánea es esencial para una buena experiencia de usuario. Sobresale en tareas como respuestas de chatbot en tiempo real, resúmenes rápidos, extracción de datos o clasificación de entradas de usuario a gran escala. Comprender este compromiso fundamental es la clave para construir aplicaciones que no solo sean inteligentes, sino también escalables, rentables y que ofrezcan una excelente experiencia de usuario. A lo largo de este libro, utilizaremos con frecuencia ambos modelos. La forma más eficaz de comprender sus diferencias es mediante la experimentación práctica con cada uno de ellos. Sin embargo, para sus fases iniciales de desarrollo y pruebas, recomendamos utilizar Gemini Flash por defecto. Su menor latencia y rentabilidad lo convierten en el entorno de pruebas ideal para iterar rápidamente sin la sobrecarga del modelo Pro, más intensivo en recursos.

Además de estos modelos de razonamiento básicos, Google ofrece un conjunto de motores especializados diseñados específicamente para la generación de contenidos multimedia de alta fidelidad, entre los que destacan:

- **Gemini Pro Image Preview (`gemini‑3‑pro‑image‑preview`)**: Conocido internamente como Nano Banana Pro, este modelo de vanguardia está diseñado para la generación y edición de imágenes de nivel profesional.
- **Veo (`veo‑3.1‑generate‑preview`)**: Este es el principal modelo de vídeo generativo de Google, capaz de producir vídeo cinemático de alta calidad en 1080p a partir de prompts de texto, imagen o vídeo.

Aprovecharemos cada uno de estos modelos para desbloquear todo su potencial, utilizando ejemplos del mundo real, casos de uso prácticos y una amplia gama de técnicas de ingeniería de prompts.

Es hora de empezar a construir, y comenzaremos nuestro viaje generando una clave de API, el primer paso esencial para desbloquear todo el poder de estos modelos.

#### Configuración de una clave de API a través de Google AI Studio

Antes de poder escribir una sola línea de código para interactuar con la API de Gemini, necesita una credencial crucial: una clave de API. La clave de API actúa como su identificador único, autenticando sus peticiones y vinculándolas a su cuenta. La forma más sencilla de obtener una es a través de Google AI Studio, una plataforma basada en web diseñada para la creación de prototipos y el desarrollo con los modelos generativos de Google.

Para comenzar, simplemente navegue al sitio web de Google AI Studio e inicie sesión con su cuenta de Google. Si es la primera vez que accede, es posible que se le solicite que acepte los términos del servicio.

Una vez dentro, el proceso es increíblemente sencillo. Busque una opción etiquetada como **Get API key** o **Create API key**, que suele mostrarse de forma destacada en el panel principal:

*(Figura 2.1: Página de inicio de Google AI Studio)*

Una vez seleccionada, una ventana emergente le dará la opción de asignar un nombre personalizado a la clave y asignarla a un proyecto. Si no tiene proyectos existentes, puede crear uno sobre la marcha:

*(Figura 2.2: Creación de una nueva clave en Google AI Studio)*

Si el proceso ha tenido éxito, verá su clave en la lista:

*(Figura 2.3: Página de claves de API)*

Con la creación de la clave de API, estamos listos para construir nuestras primeras aplicaciones agénticas utilizando los modelos Gemini; nuestro primer paso es inicializar un proyecto Node.js, la base donde daremos vida a estos potentes LLMs.

#### Configuración de un proyecto Node.js y uso de la API de Gemini

Aunque el objetivo principal de este libro es cómo crear aplicaciones impulsadas por IA en Angular, comenzaremos explorando las APIs de Gemini a través de ejemplos aislados en Node.js. Este enfoque tiene un doble propósito:

- **Creación rápida de prototipos**: Node.js proporciona un entorno optimizado para probar la lógica y experimentar con los prompts del modelo sin la sobrecarga de un framework frontend.
- **Mejores prácticas de seguridad**: En los próximos capítulos, integraremos estas funciones en Angular. Sin embargo, es fundamental comprender que exponer las claves de API en el lado del cliente supone un grave riesgo de seguridad. Al comenzar con Node.js, establecemos una base segura donde Node actúa como un proxy backend, protegiendo nuestras credenciales mientras sirve datos a nuestra aplicación Angular.

Por tanto, la forma más rápida de validar su integración con Gemini es ejecutar un script en un entorno local de Node:

> Recuerde que asumimos que tiene instalada la última versión LTS de Node.js (Long-Term Support) superior a la 24. Visite el sitio [https://nodejs.org/](https://nodejs.org/) para obtener más información.

En primer lugar, cree una carpeta en la que insertar el nuevo proyecto:

```bash
$ mkdir gemini-node && cd gemini-node
```

A continuación, utilice el comando `init` para inicializar un nuevo proyecto Node.js:

```bash
$ npm init -y
```

Normalmente, ejecutar `npm init` le guiará a través de una serie de preguntas (como el nombre del proyecto, la versión, el autor, etc.) para configurar su archivo `package.json`. La opción `-y` omite todas estas preguntas y rellena automáticamente el archivo con los valores predeterminados:

*(Figura 2.4: Preguntas del terminal)*

Antes de escribir nuestra primera línea de código, debemos configurar nuestro entorno para que sea compatible con la sintaxis moderna. Históricamente, Node.js utilizaba CommonJS (`require`), pero la industria ha migrado hacia los módulos ES (`import` / `export`), que es el mismo estándar utilizado por Angular. Por lo tanto, navegue hasta su archivo `package.json` y asegúrese de que la propiedad `"type": "module"` esté definida, ajustándola si su versión específica de Node.js no la configuró o ha inicializado un valor predeterminado diferente, por ejemplo, `commonjs`.

Además, para mantener nuestro espacio de trabajo limpio y centrado exclusivamente en el aprendizaje, podemos eliminar las propiedades repetitivas generadas por `npm init` que no son estrictamente necesarias para nuestros ejemplos. El archivo `package.json` solo debe contener las siguientes propiedades:

```json
{ "name": "gemini-node", "version": "1.0.0", "type": "module" }
```

Al eliminar los metadatos (como las descripciones de palabras clave, autor y licencia), obtenemos un `package.json` mínimo. Esta configuración ajustada incluye solo lo esencial para identificar el proyecto y habilitar las características modernas de JavaScript.

A continuación, cree un nuevo archivo `index.ts` en la carpeta `/src`. Después, insertaremos una función de ejemplo simple para comprobar que el proyecto funciona correctamente. Este es el archivo en el que escribiremos muchos de los ejemplos de este capítulo. Por lo tanto, la estructura del proyecto debería tener este aspecto:

*(Figura 2.5: Estructura de carpetas actual)*

Habrá observado que hemos nombrado nuestro archivo de entrada `index.ts` en lugar de `index.js`. Esta es una elección deliberada, ya que utilizaremos TypeScript para cada ejemplo de este libro.

En el pasado, ejecutar TypeScript en un entorno Node.js requería un complejo paso de "transpilación" o bibliotecas externas como `ts-node`. Afortunadamente, las versiones modernas de Node.js ahora ofrecen soporte nativo y listo para usar con TypeScript. Esto significa que podemos disfrutar de las ventajas de la seguridad de tipos y un mejor autocompletado en el IDE sin el quebradero de cabeza de los archivos de configuración adicionales (como `tsconfig.json`) para nuestros experimentos iniciales.

Al utilizar TypeScript desde el principio, garantizamos que nuestra lógica de backend sea coherente con el código Angular que escribiremos más adelante en el libro.

Si bien el soporte nativo de Node para archivos `.ts` es revolucionario para la creación rápida de prototipos y el desarrollo local, funciona principalmente "eliminando" (*stripping*) los tipos en tiempo de ejecución. Para aplicaciones a escala de producción, el estándar de la industria sigue siendo utilizar el compilador de TypeScript (`tsc`) para compilar archivos JavaScript optimizados (`.js`) y mapas de fuentes (*source maps*).

A lo largo de este capítulo, aprovecharemos el enfoque nativo para mantener nuestro enfoque en la API de Gemini.

Ya estamos listos para ejecutar nuestro primer script de TypeScript. Vamos a crear e invocar una función simple `hello()` en el archivo `index.ts`:

```typescript
const hello = (name: string) => { console.log(`Hello, ${name}!`) }; hello("Gemini");
```

Aquí está la estructura final del proyecto y el contenido del archivo `index.ts`:

*(Figura 2.6: Estructura del proyecto y archivo index.ts)*

A continuación, abra el terminal en la raíz de su proyecto y ejecute el siguiente comando:

```bash
$ node src/index.ts
```

Esto ejecuta el código TypeScript sobre la marcha sin necesidad de compilarlo manualmente en JavaScript primero (un atajo común utilizado durante el desarrollo):

*(Figura 2.7: Función Hello Gemini)*

Ahora que tenemos el proyecto configurado, estamos listos para explorar las APIs de Gemini. Reconociendo que los desarrolladores trabajan en un panorama tecnológico diverso, Google ha proporcionado múltiples vías para aprovechar su potencia.

Para quienes necesitan compatibilidad universal o trabajan en entornos menos comunes, una API REST completa ofrece una conexión directa e independiente del lenguaje con los modelos. Este enfoque proporciona un control granular sobre cada llamada de red, permitiendo una personalización total.

Sin embargo, para una experiencia de desarrollo más ágil e idiomática, está disponible un potente conjunto de Kits de Desarrollo de Software (SDKs) oficiales. Tanto si su equipo está desarrollando con Python, creando experiencias web con JavaScript, diseñando sistemas de alto rendimiento en Go, o incluso automatizando flujos de trabajo dentro del ecosistema de Google Workspace con Apps Script, existe un SDK diseñado a medida para hacer que la interacción con la API de Gemini resulte natural y eficiente.

---

### Sección 3: Exploración de la API de Gemini y el SDK de GenAI

Antes de explorar la comodidad del SDK oficial, es esencial comprender el método más directo de comunicarse con los modelos de Google: la **API REST**. Este enfoque, aunque más detallado (*verbose*), ofrece el máximo control sobre cada aspecto de la petición.

Aquí, recorreremos el proceso paso a paso de construir manualmente una carga útil JSON (*payload*), enviarla a un endpoint específico y navegar por la compleja estructura de respuesta para extraer el texto generado. En concreto, enviaremos una pregunta al modelo de IA Gemini de Google utilizando la API REST y luego imprimiremos la respuesta que reciba. Comprender este proceso proporciona una base sólida de lo que ocurre "bajo el capó", haciendo que la simplicidad que ofrece el SDK, que cubriremos a continuación, resulte aún más evidente.

#### Construcción y envío de una petición web

Para comunicarnos con la API de Gemini, necesitamos construir y enviar una petición web estándar. Este proceso implica tres partes principales, que construiremos paso a paso:

- **El Endpoint de la API (la URL)**: Esta es la dirección web específica a la que enviamos nuestra petición. Le dice a Google qué modelo queremos utilizar y qué queremos que haga.
- **El Cuerpo de la Petición (el Payload)**: Este es un objeto JSON que contiene nuestro prompt real y cualquier otra instrucción para el modelo.
- **La llamada Fetch**: Este es el código JavaScript que ensambla la URL, el cuerpo y nuestra clave secreta de API, envía la petición al servidor y espera la respuesta.

#### Endpoint de la API

En primer lugar, cree una constante para definir el endpoint de API específico para el modelo Gemini 3 Pro Preview:

```typescript
export const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';
```

Esto es lo que hace esa URL:

- La URL es el endpoint específico de la API para el servicio de lenguaje generativo de Google.
- El `v1beta` indica que es una versión beta (de pruebas) de la API, lo que significa que esta versión puede cambiar en el futuro.
- A continuación, la URL apunta al modelo `gemini‑3‑flash‑preview` (por supuesto, es posible cambiar el modelo según las necesidades).
- La parte `:generateContent` especifica la acción solicitada, indicando al modelo que procese un prompt y cree una respuesta.

#### Cuerpo de la petición

Ahora que hemos definido la URL, debemos preparar los datos reales que enviamos al modelo. Esto se denomina el **cuerpo de la petición (request body)**. Para la API de Gemini, estos datos deben ser un objeto JSON con una estructura específica que la API espera, de la siguiente manera:

```typescript
const body = { contents: [ { parts: [ { text: 'what is an apple?' } ] } ], };
```

Esto es lo que hace el código:

- `contents`: Este es un array que contiene la conversación o el prompt.
- `parts`: Este array desglosa el prompt en diferentes partes (como texto, imagen, etc.).
- `text:'what is an apple?'`: Esta es la pregunta real que le está haciendo a la IA.

Las propiedades `contents` y `parts` son las características clave que permiten entradas multimodales. De hecho, un solo prompt puede estar compuesto por múltiples partes, como texto e imágenes. Por ejemplo, podría tener una parte con texto y otra parte con una imagen de un coche. Hablaremos de los prompts multimodales más adelante en el próximo capítulo.

#### Obtención de datos

Con la estructura de nuestro proyecto lista y el endpoint definido, estamos preparados para invocar la API REST de Gemini. Ejecutaremos nuestra primera petición pasando el cuerpo JSON y autenticando la llamada a través de las cabeceras de la petición de la siguiente manera:

```typescript
const response = await fetch(url, { method: 'POST', headers: { 'x-goog-api-key': 'REPLACE_YOUR_GEMINI_API_KEY', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const data = await response.json(); console.log(data)
```

En estas líneas, estamos estableciendo un diálogo directo con los servidores de Google. En lugar de depender de pesadas bibliotecas externas, utilizamos la interfaz nativa `fetch` para gestionar todo el ciclo de vida de la comunicación:

- **Autenticación y formato**: A través de las cabeceras, presentamos nuestro "pasaporte" (la clave de API) e informamos al servidor de que estamos enviando datos en formato JSON, asegurando que nuestra petición esté autorizada y se entienda.
- **Empaquetado del prompt**: Mediante el método `POST` y el `body`, traducimos nuestras instrucciones de JavaScript en una cadena que el servidor pueda procesar, enviando eficazmente nuestro prompt a Gemini para su procesamiento.
- **Desempaquetado de la respuesta**: Una vez que el modelo finaliza su razonamiento, esperamos a que regresen los datos y convertimos ese flujo sin procesar de nuevo en un objeto JavaScript utilizable, listo para ser mostrado en nuestra consola.

En el ejemplo anterior, la clave de API se pasa directamente en la cabecera `x‑goog‑api‑key`. Aunque este marcador de posición nos permite probar la petición rápidamente, nunca debe codificar su clave de API real directamente en sus archivos de código fuente.

Codificar credenciales directamente conduce a filtraciones accidentales al confirmar código en el control de versiones (como GitHub). En su lugar, utilice siempre variables de entorno para gestionar datos confidenciales.

En un entorno Node.js, debe almacenar su clave en un archivo `.env` y acceder a ella mediante `process.env.GEMINI_API_KEY`. En las siguientes secciones, exploraremos cómo utilizar la biblioteca `dotenv` para automatizar este proceso y mantener seguras sus credenciales.

A continuación, para ejecutar el script, ejecute el siguiente comando en su terminal:

```bash
$ node src/index.ts
```

De ahora en adelante, este será nuestro método estándar para probar y verificar los scripts que desarrollemos a lo largo del libro.

Tras ejecutar el comando, vemos que la respuesta del servidor llega como una cadena JSON y se guarda en una constante `data` que imprimimos mediante `console.log`.

Aunque Google ofrece un generoso nivel gratuito para la API de Gemini, es posible que encuentre un error de facturación si las preferencias de su cuenta no están configuradas. En algunas regiones, Google requiere una cuenta de facturación vinculada, incluida una tarjeta de crédito o débito válida para su verificación, a fin de activar la API. Si recibe un error como "402 Payment Required" o "Billing not enabled", vuelva a consultar la configuración de Google AI Studio para asegurarse de que su proyecto dispone de los permisos necesarios.

La respuesta será un objeto similar al siguiente:

```json
"candidates": [ { "content": { "parts": [ { "text": "[LLM answer often in text or markdown syntax]" } ], "role": "model" }, "finishReason": "STOP", "index": 0 } ], "usageMetadata": { "promptTokenCount": 5, "candidatesTokenCount": 411, "totalTokenCount": 1381, "promptTokensDetails": [ { "modality": "TEXT", "tokenCount": 5 } ], "thoughtsTokenCount": 965 }, "modelVersion": "gemini-3-pro-preview", "responseId": "T0geabPTO--MvdIP1LOEkQ9"
```

La respuesta contiene:

- `candidates`: las respuestas generadas por Gemini.
- `usageMetadata`: estadísticas, como el consumo de tokens en la entrada y en la salida.
- Otra información sobre la petición, como `modelVersion` y `responseId`.

El objeto devuelto por la API es complejo y contiene una gran cantidad de datos además de la respuesta directa. Sin embargo, la información que más nos interesa se encuentra en la propiedad `candidates`, que nos proporciona una o más respuestas relacionadas con nuestro prompt.

Podemos leer la respuesta generada por el LLM utilizando la siguiente sintaxis:

```typescript
const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''; console.log('Generated text:', text);
```

Antes de analizar el contenido del objeto dado, veamos la sintaxis utilizada:

- `data?.candidates?.[0]?.content?.parts?.[0]?.text`: Una forma segura de acceder a una propiedad anidada.
- `?.` (operador de encadenamiento opcional): Evita un error si alguna parte de la ruta no existe. Busca el texto dentro de la primera parte del contenido de la primera respuesta candidata.
- `|| ''`: Si la ruta no conduce a una respuesta de texto (es decir, es `undefined`), recurre por defecto a una cadena vacía `''` para evitar errores.

Ahora, desglosemos la estructura del objeto devuelto por la API de Gemini:

- `candidates`: La API de Gemini puede, en teoría, proporcionar más de una posible respuesta o compleción para un solo prompt. Cada una de estas posibles respuestas se denomina **candidato**. Todos los candidatos están contenidos en una lista (un array).
- `content`: Cada objeto candidato tiene una propiedad `content`, que representa el contenido real de la respuesta generada por el modelo.
- `parts`: El contenido puede ser complejo y multimodal (conteniendo texto, imágenes, llamadas a funciones, etc.), por lo que se estructura como una lista de partes. Para una respuesta simple de solo texto, suele haber solo una parte.
- `text`: El valor de la clave es la cadena de texto real que estábamos buscando, es decir, la respuesta de la IA.

Combinando nuestra configuración de endpoint, el cuerpo de la petición y las cabeceras de autenticación, el script completo para obtener datos de Gemini es el siguiente:

```typescript
export const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent'; const body = { contents: [{ parts: [ { text: 'what is an apple?' } ] }], }; const response = await fetch(url, { method: 'POST', headers: { 'x-goog-api-key': 'YOUR_GEMINI_API_KEY', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const data = await response.json(); const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''; console.log('Generated text:', text);
```

El `console.log` nos muestra la respuesta del LLM, que es un texto en Markdown con la información que solicitamos (tenga en cuenta que su resultado puede diferir de los ejemplos según la versión del modelo Gemini, la configuración de aleatoriedad y las actualizaciones del SDK):

```text
An apple is a common, edible fruit produced by an apple tree (Malus domestica). Here's a breakdown of its key characteristics: Type: It's a pome fruit, meaning its flesh surrounds a core containing seeds. Appearance: Shape: Typically round or slightly oval. Skin: Smooth and can be various colors, most commonly red, green, or yellow, or a ...
```

Es importante recordar que los LLMs son no deterministas por naturaleza. Esto significa que la salida no siempre será idéntica; la redacción y la profundidad pueden variar según la versión específica del modelo, la configuración actual de la API o incluso la naturaleza probabilística del propio proceso de generación.

Utilizar la API REST le ofrece un control total sobre los parámetros que enviamos a Gemini, pero es muy detallado e incómodo de usar. Por esta razón, en la siguiente sección, utilizaremos el SDK de Google GenAI, que nos facilitará mucho la vida.

#### SDK de Google Gen AI

El **SDK de Google Gen AI para TypeScript** es una biblioteca especializada que simplifica las interacciones con los modelos de IA generativa de Google, como Gemini, desde su código JavaScript. Puede utilizarlo en lugar de la API REST básica principalmente por comodidad y simplicidad.

El SDK de Google Gen AI actúa como un práctico contenedor (*wrapper*), gestionando las complejas peticiones HTTP de bajo nivel por usted, de modo que pueda concentrarse en crear las funciones de su aplicación. El SDK abstrae el código repetitivo necesario para las llamadas a la API. En lugar de construir URLs manualmente, configurar cabeceras, convertir cuerpos JSON en cadenas y analizar respuestas JSON, interactúa con funciones intuitivas de alto nivel.

El primer paso es instalar la biblioteca. Abra el terminal en la raíz del proyecto e instale el paquete `@google/genai`:

```bash
$ npm i @google/genai
```

Ahora podemos reescribir un fragmento de código para hacer lo mismo que hicimos en el ejemplo anterior:

```typescript
import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: 'YOUR_GEMINI_API_KEY' }); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: 'what is an apple?' }) console.log(response.text) } main();
```

Queda claro de inmediato lo mucho más cómodo y sencillo que es en comparación con el ejemplo que utiliza la API REST. En cambio, aquí, podemos resumir el script en cuatro pasos:

1. Importamos `GoogleGenAI` y creamos una nueva instancia de cliente `ai`, pasando nuestra clave de API en su configuración. Este único objeto `ai` gestionará todas nuestras peticiones a la API:
   ```typescript
   import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: 'YOUR_GEMINI_API_KEY' }); // ... }
   ```
2. Llamamos a la función `ai.models.generateContent`:
   ```typescript
   const response = await ai.models.generateContent({ // options here... })
   ```
3. En lugar de construir un objeto complejo como `{ contents: [{ parts: [{ text: '...' }] }] }`, el SDK es lo suficientemente inteligente como para aceptar una cadena simple, formateando automáticamente la carga útil JSON correcta entre bastidores:
   ```typescript
   const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: 'what is an apple?' })
   ```
4. El objeto de respuesta que recibimos también se simplifica. Podemos acceder directamente a `response.text` para obtener la respuesta, ya que el SDK ya ha analizado el JSON complejo del servidor:
   ```typescript
   console.log(response.text)
   ```

Gemini devolverá el texto en formato Markdown con la respuesta a la pregunta formulada:

*(Figura 2.8: Salida del LLM en formato Markdown)*

#### Uso de variables de entorno

En el ejemplo anterior, insertamos la clave de API directamente en el objeto de configuración de la instancia de `GoogleGenAI`, de la siguiente manera:

```typescript
const ai = new GoogleGenAI({ apiKey: 'YOUR_GEMINI_API_KEY' });
```

Sin embargo, es una buena práctica no insertar la clave de API directamente en su código, sino utilizar variables de entorno en su lugar. Una forma muy común de gestionarlas en NodeJS es a través del paquete `dotenv`, que puede instalar utilizando el siguiente comando:

```bash
$ npm install dotenv
```

A continuación, cree un archivo `.env` en la raíz del proyecto e introduzca la clave con la siguiente sintaxis:

```text
GEMINI_API_KEY=YOUR_KEY
```

Ahora puede importar `dotenv` en el archivo `index.ts` y sustituir la clave de API codificada de forma rígida por la obtenida de las variables de entorno:

```typescript
import 'dotenv/config'; import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: 'what is an apple?' }) console.log(response.text) } main();
```

En el script anterior, simplemente importamos el paquete `dotenv/config` y utilizamos la clave de API a través de la variable de entorno.

#### Contenido en streaming

Hasta ahora, los ejemplos que hemos creado solo generan la respuesta al final del proceso. Esto significa que tenemos que esperar a que se genere toda la respuesta para poder adquirirla y utilizarla.

Sin embargo, habrá notado que interfaces populares como ChatGPT o la aplicación web de Gemini no esperan a que se genere toda la respuesta antes de mostrarla. En su lugar, entregan el contenido pieza a pieza (un proceso conocido como **streaming**).

Este enfoque mejora significativamente la experiencia del usuario al reducir la latencia percibida. En lugar de quedarse mirando un indicador de carga durante varios segundos mientras el modelo completa un párrafo largo, el usuario recibe retroalimentación visual inmediata. Esta sensación de "tiempo real" mantiene al usuario interesado y le permite empezar a leer las primeras frases mientras el resto de la respuesta se sigue procesando en segundo plano.

Para lograr el mismo resultado, podemos transmitir datos de forma incremental mediante `generateContentStream` a medida que se van generando para lograr interacciones más fluidas:

```typescript
import 'dotenv/config'; import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContentStream({ model: 'gemini-3-flash-preview', contents: 'what is an apple?' }) for await (const chunk of response) { console.log(chunk.text); } } main();
```

El `for await` nos permite ver la respuesta pieza por pieza (denominadas fragmentos o **chunks**):

```text
Chunk 1: An **apple** is a widely cultivated, edible fruit produced by an apple tree (*Malus domestica*).\n\n
Chunk 2: Here are its key characteristics:
Chunk 3: It's a pome fruit, meaning the edible fleshy part is derived from the receptacle of the flower.
Chunk 4. ...
Chunk 5. ...
```

Este enfoque basado en fragmentos resuelve nuestro obstáculo inmediato de experiencia de usuario: el usuario ya no siente que la aplicación se ha congelado mientras piensa.

Sin embargo, mejorar la percepción de la velocidad es solo la mitad de la batalla. También debemos entender el coste de esa velocidad. Ahora que nuestros datos fluyen de forma eficiente, debemos examinar las métricas subyacentes que impulsan la sostenibilidad de nuestra aplicación.

En la siguiente sección, nos sumergiremos en el rendimiento y el consumo, analizando el uso de tokens, optimizando la selección de modelos y asegurando que nuestras funciones de IA sigan siendo rentables a gran escala.

---

### Sección 4: Rendimiento y Consumo

Hacer su primera llamada a la API con éxito es un gran comienzo, pero construir una aplicación escalable y del mundo real requiere una comprensión más profunda de dos factores críticos: **rendimiento** y **coste**. Una respuesta de IA que tarda minutos en generarse puede arruinar la experiencia del usuario, mientras que las peticiones ineficientes pueden agotar rápidamente el presupuesto de su proyecto.

Esta sección está dedicada a supervisar y optimizar estas interacciones con la API, proporcionándole las habilidades prácticas para analizar tanto la latencia (duración) como el coste (tokens) de sus peticiones. Por lo tanto, es esencial comprender parámetros como el tiempo necesario para completar una petición y el consumo de tokens para cada una de ellas.

#### Duración de la petición

A medida que experimente con diferentes prompts, notará que los tiempos de respuesta no son constantes. Para supervisar con precisión cuánto tarda una llamada, podemos utilizar `console.time()` antes de invocar la API y `console.timeEnd()` después de que llegue la respuesta.

En el siguiente ejemplo, cambiamos nuestra consulta de una definición simple ("¿Qué es una manzana?") a un tema técnico más complejo ("¿Qué es Angular?"). Es probable que note que esta petición tarda significativamente más tiempo en completarse. Esto se debe a que la latencia del LLM está estrechamente ligada a la complejidad del razonamiento requerido y al volumen de tokens que el modelo debe generar para proporcionar una respuesta exhaustiva.

```typescript
import 'dotenv/config'; import {GoogleGenAI} from "@google/genai"; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); console.time("Gemini request"); const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: "What is Angular?", }) console.log(response.text) console.timeEnd("Gemini request"); } main();
```

Además de la respuesta del LLM, mostraremos el tiempo total de la petición:

```text
... Gemini request: 9.537s
```

Técnicamente, la duración de una petición no es una métrica directamente facturable: se le cobran los tokens, no los segundos. Sin embargo, existe una fuerte correlación entre el tiempo y el coste:

- **Experiencia de usuario**: Un tiempo de espera prolongado penaliza al usuario independientemente del coste.
- **Implicación de costes**: Una duración prolongada suele indicar que el LLM está generando un gran volumen de texto o realizando pasos de razonamiento complejos. Dado que tanto las operaciones de entrada como las de salida consumen tokens, un tiempo de generación más largo suele ser síntoma de una petición más pesada y cara.

En nuestros ejemplos, utilizamos `console.time()` y `console.timeEnd()` para medir rápidamente cuánto tarda en responder la API de Gemini. Esta es una excelente manera de ver la "brecha de latencia" entre Gemini Pro y Gemini Flash durante el desarrollo local.

Sin embargo, para aplicaciones de nivel de producción, la sincronización simple por consola no es suficiente. Así es como los equipos profesionales supervisan el rendimiento:

- **Registro estructurado (Structured Logging)**: En lugar de simplemente imprimir en la consola, utilice un registrador (como Pino o Winston) para capturar la duración como un punto de datos.
- **Herramientas de monitorización del rendimiento de aplicaciones (APM)**: Utilice herramientas de APM como New Relic, Datadog o Google Cloud Monitoring para crear paneles que rastreen la latencia media a lo largo de miles de peticiones.
- **Correlación de tokens**: Correlacione el tiempo de la petición con el consumo de tokens en producción. ¡Una respuesta de 2 segundos para 10 tokens es muy diferente de una respuesta de 2 segundos para 2.000 tokens!

Utilice `console.time` para una comprobación rápida durante la programación, pero confíe en métricas y paneles estructurados una vez que su aplicación entre en producción.

#### Metadatos de uso

Hemos visto que la duración de una petición no repercute directamente en sus costes. En su lugar, Gemini (como la mayoría de los LLMs modernos) utiliza un modelo de precios basado en el consumo. Su coste total viene determinado por el **recuento total de tokens (Total Token Count)**, que es la suma de tres categorías específicas:

- **Tokens de entrada (Input Tokens)**: La longitud y complejidad del prompt y del contexto que envía al modelo.
- **Tokens de salida (Output Tokens)**: La longitud de la respuesta generada por el modelo.
- **Tokens de razonamiento (Reasoning Tokens)**: En modelos específicos de alto razonamiento, estos son los tokens "internos" que el modelo utiliza para "pensar" en un problema antes de proporcionar la respuesta final.

Así pues, el coste de un LLM se basa en los tokens y, por consiguiente, es esencial ser consciente de cuántos estamos consumiendo y cómo optimizarlos, por ejemplo, eligiendo la estrategia adecuada para un escenario específico.

Afortunadamente, las respuestas de Gemini devuelven un objeto `usageMetadata` con toda la información que necesitamos mediante `console.log(response.usageMetadata)`. Aquí puede ver el objeto `usageMetadata` devuelto por la petición anterior:

```json
{ promptTokenCount: 5, candidatesTokenCount: 1045, totalTokenCount: 2246, promptTokensDetails: [ { modality: 'TEXT', tokenCount: 5 } ], thoughtsTokenCount: 1196 }
```

El objeto `usageMetadata` es crucial para comprender cuánto está utilizando la API de Gemini, lo que se relaciona directamente con la facturación y el rendimiento. Vamos a desglosarlo:

- `promptTokenCount`: El número de tokens que componían su entrada.
- `candidatesTokenCount`: El número de tokens en la respuesta generada final que el modelo nos envió de vuelta.
- `thoughtsTokenCount`: El número de tokens que el modelo utilizó para el razonamiento interno o su proceso de "pensamiento" antes de generar la respuesta final.
- `totalTokenCount`: Este es el número final y más importante para la facturación. Es la suma de todos los tokens procesados durante la llamada a la API.
- `promptTokensDetails`: Proporciona un desglose más detallado de los tokens del prompt. Dado que Gemini es un modelo multimodal (puede aceptar texto, imágenes, etc.), este campo muestra cuántos tokens proceden de cada tipo de entrada. En este caso, confirma que los 5 tokens de su prompt eran de la modalidad `TEXT`. Si hubiera enviado una imagen, vería otra entrada en este array para la modalidad de imagen.

#### Nivel de pensamiento (Thinking level)

En la subsección anterior, hemos visto la propiedad `thoughtsTokenCount` que representa el tiempo empleado por el LLM para el proceso de razonamiento. En el contexto de la IA y los LLMs, el razonamiento se refiere a la capacidad del modelo para realizar tareas complejas que parecen requerir lógica y comprensión. No se trata de una conciencia de tipo humano; más bien, es la capacidad del modelo para procesar información, identificar patrones, conectar conceptos y seguir una secuencia de pasos para llegar a una respuesta relevante o correcta.

Comprender que el razonamiento es un proceso computacional nos permite tratarlo como un recurso configurable. En lugar de dejar que el modelo decida cuánto esfuerzo dedicar a un problema, podemos influir explícitamente en su profundidad cognitiva.

Aquí es donde entra en juego el parámetro `thinkingLevel`. Introducida con Gemini 3, esta configuración orienta al modelo sobre el volumen de "tokens de pensamiento" que debe asignar antes de entregar una respuesta final.

Piense en este parámetro como una forma de equilibrar la velocidad y la profundidad. Actualmente puede elegir entre dos modos distintos:

- **LOW**: Optimiza para obtener respuestas más rápidas limitando los pasos de razonamiento.
- **HIGH**: Prioriza la profundidad lógica, permitiendo al modelo "rumiar" durante más tiempo sobre el problema.

¿Pero cómo determinar qué nivel es el adecuado para su funcionalidad específica? La elección depende generalmente de la naturaleza de la tarea y de la tolerancia del usuario a la latencia:

| Complejidad | Caso de uso de ejemplo |
| :--- | :--- |
| **Baja (Low)** | Resúmenes, traducciones de idiomas, análisis de sentimiento |
| | Preguntas y respuestas simples, interfaces de chat en tiempo real, bots de preguntas frecuentes |
| | Tareas de clasificación simples (p. ej., "¿Es urgente este ticket de soporte?") |
| **Alta (High)** | Lógica de múltiples pasos |
| | Programación y depuración |
| | Tareas de demostraciones matemáticas |
| | Generación de informes extensos estructurados |

*(Figura 2.9: Complejidad de la tarea y caso de uso)*

Para modificar la propiedad `thinkingLevel`, basta con utilizar la propiedad `thinkingConfig.thinkingLevel` disponible en el objeto `config` del método `generateContent`, como se muestra en el siguiente ejemplo:

```typescript
import { GoogleGenAI, ThinkingLevel } from '@google/genai'; async function main() { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const response = await ai.models.generateContent({ model: 'gemini-3-pro-preview', contents: "What is Angular?", config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW, // or .HIGH }, } }) console.log(response.usageMetadata) console.log(response.text) } main();
```

Cuando la propiedad `thinkingLevel` se establece en `LOW`, el consumo de tokens se minimiza. Esta eficiencia se refleja en el objeto `usageMetadata`, que reporta un `thoughtsTokenCount` mínimo:

```json
{ promptTokenCount: 5, candidatesTokenCount: 815, totalTokenCount: 933, promptTokensDetails: [ { modality: 'TEXT', tokenCount: 5 } ], thoughtsTokenCount: 113 }
```

Por el contrario, establecer `thinkingLevel` en `HIGH` mejora las capacidades de razonamiento del modelo, lo que resulta en un uso de tokens significativamente mayor:

```json
{ // ... thoughtsTokenCount: 1084 }
```

Seleccionar el `thinkingLevel` adecuado obliga a establecer un compromiso estratégico entre la eficiencia de los recursos y la profundidad cognitiva. Al establecerlo por defecto en `LOW`, se optimiza la latencia y el coste operativo, mientras que elevar el ajuste a `HIGH` desbloquea el razonamiento avanzado necesario para la resolución de problemas complejos. Los desarrolladores deben supervisar activamente el `thoughtsTokenCount` dentro de `usageMetadata` para asegurarse de que su configuración se ajusta tanto a su presupuesto como a las exigencias técnicas específicas del caso de uso.

---

### Sección 5: Resumen

En este capítulo, hemos sentado todas las bases para interactuar con la API de Google Gemini. Hemos pasado de la configuración inicial —obteniendo una clave de API de Google AI Studio y configurando un proyecto Node.js— a realizar nuestras primeras llamadas a la API, contrastando la API REST de bajo nivel con la experiencia de desarrollo optimizada del SDK oficial de Google GenAI.

También exploramos las preocupaciones prácticas y del mundo real sobre el rendimiento y cómo decidir adecuadamente el `thinkingLevel`.

Con esta base establecida, estamos listos para dar el siguiente paso: trabajar con prompts.

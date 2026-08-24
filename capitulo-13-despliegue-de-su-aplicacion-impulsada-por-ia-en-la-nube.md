# Parte 4: Del Prototipo a la Producción

## Capítulo 13: Despliegue de su Aplicación Impulsada por IA en la Nube

Durante años, desplegar una aplicación Angular fue un proceso sencillo y casi trivial. Al ser una aplicación de una sola página (*Single-Page Application* o SPA) estándar, todo su proyecto era esencialmente una colección de archivos estáticos: HTML, CSS y JavaScript. Bastaba con tomar estos archivos y colocarlos en un servicio de alojamiento, incluso en los más simples y económicos, y el único trabajo del servidor era entregar los archivos y apartarse.

Sin embargo, a medida que avanzamos hacia la era del renderizado del lado del servidor (*Server-Side Rendering* o SSR) y las integraciones seguras de IA, las reglas del juego han cambiado. A diferencia de una SPA tradicional, una aplicación Angular SSR es una entidad "viva" que requiere un entorno de ejecución de Node.js para ejecutar código en el servidor cada vez que llega una petición. Este cambio de un modelo de entrega estática a un modelo de ejecución dinámica introduce una capa de backend en su estrategia de despliegue. Ya no se trata solo de alojar archivos, sino de administrar un proceso en ejecución que pre-renderiza páginas, gestiona proxies de API seguros y maneja credenciales confidenciales como sus claves de API de Gemini lejos de las miradas indiscretas de las DevTools del lado del cliente.

En este capítulo, cerraremos la brecha entre su entorno de desarrollo local y el escenario global. Exploraremos cómo empaquetar su aplicación, gestionar variables de entorno en la nube y seleccionar la infraestructura adecuada para garantizar que su panel de control impulsado por IA sea escalable, seguro y ultrarrápido.

Este capítulo se centrará en:

- Creación de un proyecto Angular SSR
- Configuración del proyecto para el despliegue
- Subida de su código a GitHub
- Despliegue en Vercel

---

### Sección 1: Creación de un Proyecto Angular SSR

Para demostrar el ciclo de vida completo de un despliegue, construiremos una nueva aplicación Angular SSR desde cero. Si bien hemos utilizado configuraciones similares en capítulos anteriores, comenzar desde cero garantiza que podamos rastrear cada detalle de configuración, desde el commit inicial hasta la URL de producción final en Vercel.

En este proyecto, implementaremos una arquitectura profesional de "Proxy del Lado del Servidor" (*Server-Side Proxy*):

- **El Cliente**: Un formulario simple de Angular para capturar los prompts de los usuarios (la interfaz "Ask Gemini").
- **El Backend**: En lugar de utilizar el SDK de Gemini en el navegador, lo integraremos directamente en el motor Express que impulsa nuestra aplicación SSR.
- **Seguridad**: Utilizaremos variables de entorno del lado del servidor para mantener ocultas nuestras claves de API.
- **Control de versiones**: Versionaremos el proyecto con Git.
- **Despliegue**: Automatizaremos el despliegue mediante Vercel.

¡Comencemos!

#### Inicialización del proyecto

Primero, generemos nuestro nuevo espacio de trabajo. Abra su terminal y ejecute el siguiente comando para crear un proyecto Angular optimizado basado en componentes *standalone*:

```bash
npx -p @angular/cli@latest ng new angular-ssr-demo -t -s -S
```

Durante el proceso de configuración, se encontrará con una pregunta crucial: *Do you want to enable Server‑Side Rendering (SSR) and Static Site Generation (SSG/Prerendering)?*. Como este es un capítulo centrado en SSR, debe seleccionar **Yes**.

*(Figura 13.1: Angular CLI)*

Al habilitar SSR, Angular instala el paquete `@angular/ssr` y genera automáticamente un archivo `server.ts`. Este archivo utiliza Express.js para servir su aplicación y, lo que es más importante, nos proporciona el entorno del lado del servidor que necesitamos para ejecutar de forma segura nuestra lógica de IA.

Comenzar con un proyecto completamente nuevo nos permite centrarnos estrictamente en los requisitos de despliegue sin el "ruido" del código experimental anterior.

#### Construcción del proxy de servidor seguro

Ahora que nuestro proyecto Angular SSR está inicializado, necesitamos implementar la lógica de backend. En lugar de comunicarnos con Gemini directamente desde el navegador, utilizaremos el servidor Express.js (incluido en nuestro archivo `server.ts`) como un intermediario seguro.

Nuestro objetivo es la creación de un Proxy de Servidor dentro de nuestro nuevo proyecto para manejar todas las peticiones a Gemini sin exponer ni un solo byte de nuestra clave de API al navegador del cliente.

Primero, instale el SDK de Gemini dentro de su proyecto:

```bash
npm i @google/genai
```

Ahora abra el archivo `server.ts`. Este archivo es el punto de entrada para su aplicación del lado del servidor. Definiremos un nuevo endpoint POST, `/api/ask`, que recibirá el prompt del usuario, se comunicará con los servidores de Google utilizando una clave de API oculta y devolverá la respuesta a nuestro frontend de Angular.

Para hacer esto, modifique su `server.ts` agregando la siguiente lógica:

```typescript
import { GoogleGenAI } from '@google/genai'; import express from 'express'; const app = express(); app.use(express.json({ limit: '10mb' })); const ai = new GoogleGenAI({ apiKey: process.env['GEMINI_API_KEY'] }); app.post('/api/ask', async (req, res) => { // Extract the prompt from the request body const { prompt } = req.body; if (!prompt) { return res.status(400).json({ error: 'Prompt is required' }); } try { const result = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: [{ role: 'user', parts: [{ text: prompt }] }], }); res.json({ text: result.text }); } catch (error: any) { // Server-side logging for developer observability console.error(`[AI_ERROR] ${new Date().toISOString()}:`, { message: error.message, stack: error.stack, // Truncate prompt in logs to respect user privacy prompt: prompt.substring(0, 100) }); // Secure client-side response to avoid leaking internal details res.status(500).json({ error: 'Service is temporarily unavailable. Please try again later' }); } });
```

El SDK de Google AI actualiza con frecuencia sus identificadores de modelo. Si bien este ejemplo utiliza `gemini-3-flash-preview`, los modelos de IA a menudo pasan de una versión "preview" a una versión "stable". Si descubre que el sufijo `-preview` ya no es válido en el momento de leer esto, generalmente puede usar el nombre base del modelo (por ejemplo, `gemini-3-flash`) o consultar la documentación de Google AI para conocer el identificador estable más actual.

Al mover esta lógica a `server.ts` y usar `process.env['GEMINI_API_KEY']`, obtenemos esencialmente tres ventajas:

- **Credenciales invisibles**: La clave de API es ahora estrictamente un secreto del lado del servidor. Nunca viaja al navegador del usuario, lo que hace imposible "robarla" a través de la pestaña Red.
- **Agnóstico al entorno**: Una vez que despleguemos en Vercel o en otro servicio en la nube, proporcionaremos la clave de API creada a través de la consola de la nube o Google AI Studio, tal como vimos en el Capítulo 2, usando `process.env['GEMINI_API_KEY']`. Esto nos permitirá obtener este valor directamente de las variables de entorno del servidor.
- **Elusión de CORS**: Dado que el servidor realiza la petición a Google, evitamos problemas complejos de intercambio de recursos de origen cruzado (*Cross-Origin Resource Sharing* o CORS) que a menudo afectan a las implementaciones de IA del lado del cliente.

En el script anterior, también manejamos los errores implementando un registro estructurado:

- El usuario se mantiene dentro de una experiencia controlada y corporativa incluso durante los fallos.
- El desarrollador puede verificar los registros del servidor para identificar si el error fue un 429 (Límite de velocidad) o un 400 (Filtro de seguridad), lo que permite soluciones específicas.

Con nuestro proxy de backend listo en `server.ts`, es casi el momento de crear la interfaz de usuario. Pero antes de hacerlo, debemos habilitar el `HttpClient` en la configuración global de la aplicación. Abra `app.config.ts` y agregue `provideHttpClient(withFetch())` en el array de proveedores:

```typescript
// ... other imports here ... import { provideHttpClient, withFetch } from '@angular/common/http'; export const appConfig: ApplicationConfig = { providers: [ // ... provideHttpClient(withFetch()), ], };
```

El uso de `withFetch()` es una mejor práctica para las aplicaciones Angular SSR modernas, ya que utiliza la API nativa de Fetch, que es más eficiente tanto para entornos de navegador como de servidor.

#### Conexión del componente con el proxy

Pasemos ahora a la interfaz de usuario "Ask Gemini". Para centrarnos por completo en el proceso de despliegue, mantendremos la interfaz de usuario intencionalmente minimalista. Nuestro objetivo aquí no es crear un producto pulido, sino verificar que nuestra comunicación de extremo a extremo, desde el navegador hasta nuestro proxy SSR y finalmente a Gemini, esté funcionando correctamente.

Aquí implementaremos una entrada de texto básica para escribir un prompt y un botón *Ask* para activar la petición. Una vez que el LLM procese la consulta, el resultado se mostrará directamente en la pantalla.

En su archivo `app.ts`, podemos crear la interfaz de la siguiente manera:

```typescript
import { Component, inject, signal } from '@angular/core'; import { HttpClient } from '@angular/common/http'; @Component({ selector: 'app-root', template: ` <div> <input #promptInput placeholder="Ask Gemini..." /> <button (click)="ask(promptInput.value)">Ask</button> </div> @if (geminiResponse()) { <p>Gemini says: {{ geminiResponse() }}</p> } `, }) export class App { http = inject(HttpClient); geminiResponse = signal(''); ask(prompt: string) { if (!prompt) return; this.http .post<{ text: string }>(`/api/ask`, { prompt }) .subscribe((res) => this.geminiResponse.set(res.text)); } }
```

Es importante notar que el método `ask` no usa el SDK de Gemini directamente; usa el servicio `HttpClient` que apunta a nuestro endpoint local usando la ruta relativa: `/api/ask`.

Esta configuración también completa nuestra arquitectura que prioriza la seguridad:

1. El usuario escribe un prompt en el componente de Angular.
2. El componente envía ese prompt a su propio servidor (`/api/ask`).
3. El servidor (`server.ts`) toma la petición, agrega la clave secreta `GEMINI_API_KEY` de las variables de entorno y se comunica con Google.
4. Google envía la respuesta de IA de vuelta a su servidor.
5. El servidor envía la respuesta de vuelta a su componente de Angular.

En ningún momento durante este recorrido el navegador del usuario "ve" su clave de API.

Con eso, ahora está ejecutando una aplicación de IA con proxy de nivel profesional. Aquí está el resultado:

*(Figura 13.2: Vista previa de la aplicación)*

Si bien Gemini normalmente devuelve respuestas en formato Markdown, omitiremos el formato complejo en esta demostración. Dado que ya hemos cubierto el renderizado de Markdown en capítulos anteriores, nos quedaremos con texto sin procesar aquí para mantener esta guía de despliegue lo más limpia y enfocada posible.

---

### Sección 2: Configuración del Proyecto para el Despliegue

Antes de sumergirnos en la configuración técnica, vale la pena señalar por qué hemos elegido Vercel para esta guía de despliegue. Si bien el panorama de la nube es vasto, Vercel ([vercel.com](https://vercel.com/)) se ha convertido en una fuerza dominante en la industria, principalmente debido a su simplicidad y experiencia centrada en el desarrollador. Se destaca por abstraer la infraestructura compleja que normalmente se requiere para ejecutar entornos de Node.js, lo que le permite pasar de una carpeta local a una URL global en minutos.

Por supuesto, Vercel es solo una de las muchas opciones. Otros proveedores importantes como AWS (Amplify/App Runner), Google Cloud Run, Azure o Netlify ofrecen un alojamiento sólido para aplicaciones Angular SSR. Sin embargo, cada una de estas plataformas tiene su propio conjunto de complejidades, obstáculos de configuración y modelos de precios en evolución. Debido a que el ecosistema de la nube cambia muy rápidamente, siempre es mejor consultar la documentación oficial más reciente del proveedor que elija, ya que los comandos de despliegue y las interfaces del panel de control pueden cambiar con el tiempo.

#### Exploración de la carpeta build

Para desplegar una aplicación Angular SSR en Vercel, necesitamos cerrar la brecha entre la salida de compilación de Angular y las funciones sin servidor (*Serverless Functions*) de Vercel. Dado que Vercel no sabe de forma nativa cómo ejecutar el motor de Angular SSR, debemos proporcionar un pequeño punto de entrada y un archivo de configuración para orquestar el enrutamiento.

El término "serverless" es un poco engañoso porque los servidores siguen estando muy involucrados. En una arquitectura sin servidor, simplemente está transfiriendo la carga de la administración del servidor, como el escalado, la aplicación de parches y el aprovisionamiento, a un proveedor como Vercel, Google, Azure, Amazon o cualquier otro proveedor que ofrezca soluciones en la nube.

Piense en una función sin servidor como una "función bajo demanda". En lugar de un servidor que funciona las 24 horas del día, los 7 días de la semana y permanece inactivo mientras espera tráfico, su código permanece inactivo hasta que una petición específica lo activa.

Cuando un usuario accede a su endpoint de API, el proveedor de la nube activa instantáneamente un pequeño contenedor, ejecuta su lógica, devuelve la respuesta y luego apaga todo. Esta naturaleza "sin estado" (*stateless*) la hace increíblemente eficiente para las aplicaciones Angular SSR porque solo paga por los milisegundos exactos en que se ejecuta su código, y la infraestructura escala automáticamente para manejar un usuario o un millón de usuarios sin ninguna configuración manual por su parte.

Vercel no ejecuta nuestro código fuente TypeScript directamente, sino que requiere una compilación de producción especializada que separe los recursos estáticos del navegador de la lógica del lado del servidor que se ejecutará dentro de esos contenedores "bajo demanda".

Para generar estos recursos y explorar rápidamente lo que realmente sucede detrás de escena durante el proceso de orquestación, ejecute el siguiente comando en su terminal:

```bash
npm run build
```

Una vez que se complete el proceso, inspeccione su carpeta `dist/`:

*(Figura 13.3: La carpeta "dist" y server.mjs)*

Notará un archivo llamado `server.mjs` ubicado en `dist/angular-ssr-demo/server/`. Este archivo es la versión compilada de nuestro servidor Express. Contiene la lógica para renderizar nuestros componentes de Angular en el servidor y, de manera crucial, nuestro endpoint proxy `/api/ask`.

Dado que Vercel trata los archivos en un directorio `api/` como funciones sin servidor independientes, necesitamos crear un "puente" que le indique a Vercel que entregue cada petición entrante al motor de Angular SSR.

Para hacer esto, cree una carpeta llamada `api` en la raíz de su proyecto y agregue un archivo `index.js` dentro de ella:

```javascript
export default async (req, res) => { const { reqHandler } = await import( '../dist/angular-ssr-demo/server/server.mjs' ); return reqHandler(req, res); };
```

En un entorno local estándar, su servidor Node.js permanece "vivo" y escucha las peticiones. En Vercel, la infraestructura funciona de manera diferente. Cuando un usuario visita su URL, Vercel busca en la carpeta `/api`, encuentra este `index.js` y ejecuta la función exportada.

La línea `await import(...)` es la parte más crítica. Carga dinámicamente el paquete compilado del lado del servidor que Angular generó durante el proceso de compilación (`server.mjs`). Una vez cargado ese paquete, `reqHandler` toma la petición entrante sin procesar de Vercel, la pasa a través del motor Angular SSR para renderizar el HTML (o manejar una ruta de API) y envía la respuesta terminada de vuelta al usuario.

#### Configuración de vercel.json

Ahora necesitamos crear un archivo `vercel.json`. Este archivo de configuración le indica a Vercel cómo manejar el enrutamiento y qué archivos deben incluirse en el despliegue sin servidor. Cree el archivo en la raíz de su proyecto y agregue el siguiente código:

```json
{ "version": 2, "public": true, "name": "angular-ssr-demo", "rewrites": [ { "source": "/(.*)", "destination": "/api" } ], "functions": { "api/index.js": { "includeFiles": "dist/angular-ssr-demo/**" } } }
```

Analicemos las dos propiedades principales aquí:

- `rewrites`: Esto le indica a Vercel que cada petición de URL (`/(.*)`) debe enviarse a nuestra función `/api`. Esto le permite a Angular manejar el enrutamiento para diferentes páginas (como `/home` o `/about`) y nuestro endpoint personalizado `/api/ask`.
- `functions`: Por defecto, las funciones de Vercel están aisladas. La propiedad `includeFiles` asegura que cuando Vercel empaquete nuestra función `api/index.js`, también suba toda la carpeta `dist`. Sin esto, el servidor no podría encontrar el archivo `server.mjs` ni las plantillas HTML estáticas.

Aquí está la estructura del proyecto al final de estas operaciones:

*(Figura 13.4: Estructura del proyecto)*

Al definir el puente en la carpeta `api` y orquestar el tráfico a través de `vercel.json`, hemos transformado eficazmente una compilación estándar de Angular en una aplicación nativa de la nube lista para su despliegue global. Esta configuración garantiza que cada petición, ya sea para una ruta de UI o un prompt de IA, sea manejada por una ejecución escalable y sin servidor de nuestro motor Angular SSR.

---

### Sección 3: Subida de su Código a GitHub

Antes de que podamos finalizar el despliegue, debemos establecer un enlace persistente entre nuestro entorno de desarrollo y la nube. Esto requiere mover nuestro proyecto desde un entorno de pruebas local a un repositorio remoto de Git. Al alojar su código en una plataforma como GitHub, crea más que una simple copia de seguridad; establece una "fuente de verdad" centralizada que sirve como base para su canal de producción.

Esta configuración es esencial porque permite el despliegue continuo (*Continuous Deployment*). En lugar de cargar archivos manualmente cada vez que realiza un cambio, configura Vercel para que "observe" su repositorio. En el momento en que envía un nuevo commit a GitHub, Vercel detecta la actualización, descarga el código más reciente e inicia automáticamente una nueva compilación y despliegue.

Por lo tanto, vaya a [github.com](https://github.com/) y cree un nuevo repositorio. Asígnele un nombre, pero puede dejar todas las demás configuraciones en sus valores predeterminados:

*(Figura 13.5: Creación del repositorio)*

Una vez que haga clic en **Create repository**, GitHub le presentará una página con una "guía rápida" diseñada para ayudarle a conectar su máquina local con el almacenamiento en la nube que acaba de crear:

*(Figura 13.6: Resumen del repositorio en GitHub)*

Esta página ofrece fragmentos de línea de comandos para dos escenarios: iniciar un proyecto completamente nuevo o, en nuestro caso, enviar una carpeta local existente. Pero lo más importante es la URL del repositorio. GitHub proporciona una dirección única (disponible a través de HTTPS o SSH) que identifica su proyecto específico. Puede ver la URL en el comando en la parte inferior de la Figura 13.6, así como aquí:

```bash
git remote add origin git@github.com:[USERNAME]/[_NAME].git
```

En la parte derecha de este comando, puede ver el destino específico para su código local en los servidores de GitHub, especificando una URL de repositorio única. Necesitamos guardar esta dirección porque la usaremos en el siguiente paso.

Una vez que se haya creado su repositorio remoto, debe ejecutar una serie de comandos para sincronizar su entorno de desarrollo local con GitHub. Esta secuencia transforma su código local en un proyecto versionado y alojado en la nube, listo para que Vercel lo consuma. Por lo tanto, abra su terminal en el directorio raíz de su proyecto y ejecute lo siguiente:

```bash
git add . git commit -m "initial commit" git remote add origin git@github.com:[USERNAME]/[PROJECT].git git push -u origin main
```

Analicemos los comandos:

- `git add .`: Esto prepara (*stage*) todos sus archivos actuales, indicándole a Git que aliste cada cambio en el directorio para la próxima instantánea. Preparar o poner en *stage* significa colocar sus cambios en una "sala de espera". Le permite revisar y seleccionar a mano exactamente qué modificaciones desea incluir en su próximo guardado (*commit*), en lugar de simplemente guardar todo a la vez.
- `git commit -m "initial commit"`: Esto crea una versión permanente de su código con una etiqueta descriptiva. Actúa como un "punto de guardado" en la historia de su proyecto.
- `git remote add origin`: Este es un paso de configuración crítico que se realiza una sola vez. Le indica a su Git local que el alias `"origin"` se refiere a la URL específica de su repositorio de GitHub.
- `git push -u origin main`: Este comando final sube su código confirmado a GitHub. El indicador `-u` establece una "relación de seguimiento", por lo que en el futuro, simplemente puede escribir `git push` sin especificar el destino.

Con su código ahora alojado en GitHub, hemos completado la fase de control de versiones de nuestro viaje de despliegue. Vercel ya está listo para descargar este código, ejecutar el proceso de compilación que configuramos en el paso anterior y alojar su aplicación impulsada por IA.

---

### Sección 4: Despliegue en Vercel

Para ayudar a que nuestra aplicación esté disponible en vivo, ahora necesitamos configurar una cuenta de Vercel ([vercel.com](https://vercel.com/)). Vercel ofrece un plan gratuito/hobby robusto que es ideal para desarrolladores, lo que le permite desplegar aplicaciones directamente desde sus repositorios de Git sin coste alguno. Si bien este plan incluye ciertos límites de uso (como ancho de banda y tiempo de ejecución), proporciona potencia más que suficiente para demostraciones, prototipos y proyectos personales pequeños.

#### Creación de su proyecto

Una vez que se haya registrado, haya iniciado sesión y haya accedido a su panel de control, el proceso de despliegue es muy intuitivo. En la pantalla que se muestra en la Figura 13.7, busque el botón **Add New**, que sirve como punto de entrada para nuevos despliegues en la nube:

*(Figura 13.7: Panel de Vercel y el botón Add New)*

Al hacer clic en el botón **Add New**, se muestra un menú desplegable con varias opciones. Para conectar su repositorio de GitHub recién creado, seleccione **Project**. Esto le llevará a la pantalla que se muestra en la Figura 13.8, donde puede importar su código directamente desde GitHub, lo que permite a Vercel encargarse del trabajo pesado de compilar y alojar su aplicación Angular SSR:

*(Figura 13.8: Añadir su cuenta de GitHub)*

Cuando utilice Vercel por primera vez, deberá establecer una conexión segura con su cuenta de GitHub. Vercel le solicitará autorización para acceder a sus repositorios; este permiso le permite detectar automáticamente su código y configurar la automatización de "despliegue tras push" (*push-to-deploy*).

Una vez autorizado, verá una lista con capacidad de búsqueda de todos sus repositorios de Git:

*(Figura 13.9: Importar proyecto desde GitHub)*

Simplemente busque el proyecto que acabamos de crear, `angular-ssr-demo`, y haga clic en **Import**. Esta acción vincula las dos plataformas, lo que garantiza que cada vez que envíe un nuevo commit a GitHub, Vercel reconstruirá y actualizará automáticamente su aplicación en vivo.

Una vez que haya seleccionado su repositorio, Vercel presentará la pantalla de Nuevo Proyecto (*New Project*):

*(Figura 13.10: Pantalla de configuración de New Project)*

Aquí es donde la magia de la plataforma Vercel realmente brilla. Vercel está diseñado para reconocer frameworks (*framework-aware*). Tan pronto como importa el repositorio, escanea su `package.json` y la estructura del proyecto. Detecta automáticamente que está utilizando Angular y preconfigura los comandos de compilación y los directorios de salida en consecuencia. No necesita decirle manualmente a Vercel cómo compilar una aplicación Angular SSR; ya lo sabe.

#### Configuración de las variables de entorno

¿Recuerda cómo usamos `process.env['GEMINI_API_KEY']` en nuestro archivo `server.ts`? Ahora necesitamos proporcionar ese valor al servidor de producción. En la página New Project (que puede ver en la Figura 13.10 y ampliada en la Figura 13.11), busque la sección **Environment Variables** y configure estos valores:

- **Key**: Introduzca `GEMINI_API_KEY`
- **Value**: Pegue su clave de API secreta real de Google AI Studio

*(Figura 13.11: Panel de Environment Variables)*

Al hacer esto, ha completado el bucle de seguridad. Su código hace referencia a la variable, pero la clave real vive solo en el entorno seguro de la nube, nunca en su código fuente ni en el navegador del usuario.

Ahora haga clic en el botón **Deploy**. Vercel iniciará el proceso de compilación, instalará sus dependencias, ejecutará la compilación de Angular SSR y aprovisionará una URL en vivo para su aplicación.

#### Confirmación final y lanzamiento

Una vez que se complete el proceso de despliegue, será recibido por la pantalla *Congratulations!*. Esta es la confirmación final de que su aplicación Angular SSR ya está en vivo y ejecutándose en la nube:

*(Figura 13.12: Pantalla de felicitaciones)*

En esta pantalla, puede hacer clic en la imagen para obtener una vista previa en vivo de su proyecto, en nuestro caso, la interfaz minimalista "Ask Gemini" que construimos anteriormente. Al hacer clic en la imagen, Vercel abrirá su aplicación en una nueva pestaña utilizando una URL de producción temporal (que normalmente termina en `.vercel.app`):

*(Figura 13.13: Vista previa de la aplicación en Vercel)*

Ahora puede probar el flujo de extremo a extremo: introduzca un prompt, haga clic en *Ask* y observe cómo su proxy del lado del servidor se comunica de forma segura con Gemini para devolver una respuesta.

Si bien Vercel proporciona una URL `.vercel.app` funcional de forma gratuita, no está limitado a ella. También puede seleccionar un dominio personalizado para vincular un dominio profesional (por ejemplo, `www.your-ai-app.com`) a su proyecto. Vercel incluso maneja la generación de certificados SSL automáticamente, asegurando que su sitio personalizado sea seguro (HTTPS) desde el momento en que se activa.

---

### Sección 5: Resumen

En este capítulo, cubrimos el flujo de trabajo completo para construir un proyecto full-stack de Angular, desde versionarlo en GitHub hasta desplegarlo en Vercel. Más allá de eso, hemos implementado con éxito el Despliegue Continuo. Esto automatiza toda su canalización: cada vez que envía un cambio a GitHub, se activa una nueva compilación y sus actualizaciones se publican instantáneamente, sin necesidad de intervención manual.

#### ¡Está listo para crear sus increíbles aplicaciones de IA!

¡Felicitaciones! Ha llegado al final de este viaje. Lo que comenzó como una inmersión en los fundamentos del SDK de Gemini ha evolucionado hasta convertirse en un dominio integral de la construcción de aplicaciones impulsadas por IA listas para producción.

A lo largo de este libro, ha construido la base técnica necesaria para:

- **Orquestar flujos de trabajo multimodales**: Ha ido más allá de simples prompts de texto para manejar imágenes y una generación de vídeo compleja y duradera con Gemini Veo.
- **Arquitecturar sistemas seguros**: Aprendió a proteger credenciales confidenciales trasladando la lógica del cliente a entornos seguros de renderizado del lado del servidor (SSR).
- **Construir interfaces reactivas**: Aprovechando las señales de Angular y la API de Recursos (*Resource API*), ha creado interfaces de usuario que manejan flujos de datos asíncronos de IA con elegancia y rendimiento.

Si bien nos hemos centrado específicamente en Angular y el SDK de Gemini, es importante darse cuenta de que los aprendizajes más valiosos de estos capítulos son independientes del framework. Ya sea que trabaje en React, Vue o Svelte, o incluso si decide integrar otros proveedores como OpenAI o Anthropic, la lógica central sigue siendo la misma. Ahora posee el "Plano de IA": un conjunto de principios de ingeniería que le permiten integrar la IA generativa en cualquier ecosistema web moderno de manera segura y eficaz.

El campo de la IA generativa cambia a diario. Surgirán nuevos modelos, las APIs de las bibliotecas cambiarán y las plataformas de despliegue evolucionarán. Sin embargo, ya no es solo un espectador; ahora es un desarrollador equipado con las herramientas para construir la próxima generación de software inteligente.

#### Control de versiones y cambios importantes

La Inteligencia Artificial no es el único campo que se mueve a una velocidad vertiginosa; el ecosistema de JavaScript es igualmente implacable en su evolución. En el momento en que esté leyendo esto, es posible que se hayan lanzado versiones más nuevas de Angular o del SDK de Gemini para JavaScript. Si bien los conceptos centrales y los patrones arquitectónicos discutidos en este libro siguen siendo válidos, a veces pueden ocurrir cambios sutiles en la sintaxis o la configuración entre versiones principales.

Si encuentra problemas con las versiones "latest" y desea alinear su entorno exactamente con la base de código del libro, puede usar los siguientes comandos para instalar versiones específicas de las herramientas y bibliotecas.

#### Creación de un proyecto con una versión específica de Angular CLI

En lugar de utilizar la etiqueta predeterminada `@latest`, puede invocar una versión específica de la CLI utilizando `npx`. Esto asegura que la estructura del proyecto y las dependencias iniciales coincidan con una versión específica:

```bash
# npx -p @angular/cli@VERSION ng new PROJECT_NAME npx -p @angular/cli@21.1.0 ng new angular-gemini-app
```

#### Instalación de bibliotecas en versiones específicas

Si tiene un proyecto existente y necesita instalar la versión exacta del SDK de Gemini utilizada en estos capítulos, agregue el símbolo `@` seguido del número de versión al comando de instalación:

```bash
# Syntax: npm install PACKAGE_NAME@VERSION npm install @google/genai@1.40.0
```

Al fijar sus dependencias de esta manera, crea una "cápsula del tiempo" para su entorno de desarrollo, asegurando que el código permanezca estable y funcional independientemente de futuras actualizaciones en el ecosistema.

#### Versiones de bibliotecas utilizadas en este libro

Para garantizar que pueda seguir los ejemplos exactamente como están escritos, aquí están las versiones principales utilizadas en el desarrollo de este proyecto:

- **NodeJS**: `24.0.0`
- **Angular**: `^21.1.0`
- **Angular SSR (@angular/ssr)**: `^21.1.3`
- **Google Generative AI SDK (@google/genai)**: `^1.40.0`
- **Genkit (genkit)**: `1.27.0`
- **Genkit CLI (genkit-cli)**: `1.27.0`
- **Tailwind (tailwindcss)**: `^4.1.12`
- **Zod (zod)**: `^3.23.8`

#### El futuro del desarrollo

La próxima frontera del desarrollo web consiste en crear aplicaciones que piensen, se adapten y actúen. Las aplicaciones agénticas (*Agentic applications*) representan un cambio fundamental en lo que es el software: en lugar de ejecutar una lógica fija en respuesta a la entrada del usuario, perciben el contexto, toman decisiones y persiguen objetivos de forma autónoma.

Angular, con su arquitectura robusta y su fuerte separación de responsabilidades, está demostrando ser una base convincente para esta nueva generación de aplicaciones inteligentes.

Pero hay más. La **Interfaz de Usuario Generativa (*Generative UI*)** es una de las ideas más transformadoras que surgen de este espacio. En lugar de renderizar interfaces estáticas prediseñadas, las futuras aplicaciones de Angular generarán sus propios componentes dinámicamente, ensamblando diseños, formularios e interacciones en tiempo real en función de la intención del usuario, los datos y el contexto.

La interfaz en sí se convierte en una salida viva de inteligencia, moldeada por la conversación entre el usuario y la aplicación en lugar de estar codificada de forma fija por un desarrollador semanas antes del despliegue.

Al mismo tiempo, el ecosistema de frameworks de IA está evolucionando a un ritmo que refleja los primeros días de la web. Genkit, Agent Development Kit (ADK), LangChain, Vercel AI SDK y una creciente ola de herramientas emergentes están redefiniendo cómo los desarrolladores conectan modelos, memoria, herramientas y agentes.

Lo que hoy parece vanguardista será fundamental mañana, y los desarrolladores de Angular que entiendan cómo integrar estas capas (conectando el razonamiento de la IA al estado reactivo, transmitiendo respuestas en streaming al árbol de componentes y coordinando las acciones de los agentes con los servicios de Angular) estarán a la vanguardia de esta transformación.

Las aplicaciones que crearemos en los próximos años se sentirán menos como software y más como colaboradores. Se anticiparán a las necesidades, orquestarán flujos de trabajo complejos a través de APIs y modelos, y mostrarán la información correcta en el momento adecuado, sin que se les indique explícitamente.

Como desarrollador de Angular, se encuentra en una posición única para dar forma a este futuro. Las habilidades que ha adquirido a lo largo de este libro no se están volviendo obsoletas; se están convirtiendo en la columna vertebral de las aplicaciones más inteligentes que la web jamás haya visto.

Entonces, ¿a qué está esperando? Es hora de ponerse manos a la obra.

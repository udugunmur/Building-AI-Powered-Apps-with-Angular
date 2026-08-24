# Parte 2: Integración de la IA en Angular

## Capítulo 6: Producción y Gestión de Vídeos con Modelos Veo

Hasta hace poco, la generación de vídeo se consideraba el "jefe final" de la IA generativa debido a los inmensos requisitos computacionales y la complejidad de mantener la coherencia temporal: asegurar que un objeto en el fotograma uno no se transforme en algo diferente en el fotograma 60.

Los modelos Veo de Google representan un gran salto adelante en este ámbito. Veo está diseñado para comprender no solo un prompt individual, sino también la física del movimiento, la iluminación y el estilo cinematográfico. Cuando se integra en una pila web moderna, permite a los desarrolladores tratar el vídeo como un tipo de datos dinámico: algo que se puede solicitar, generar y servir a través de llamadas estándar a la API.

El flujo de trabajo no se limita únicamente al texto; también puede proporcionar imágenes de referencia para que sirvan como base visual para sus vídeos. En muchas implementaciones avanzadas, estos fotogramas iniciales son generados por modelos como Nano Banana. Esto abre la puerta a que los desarrolladores creen suites creativas integrales y fluidas donde un solo prompt del usuario desencadena un pipeline en cascada: primero generando una imagen de alta calidad y luego animándola en un vídeo cinematográfico, todo a través de una arquitectura de API unificada.

En este capítulo, cubriremos los siguientes temas:

- Generación de vídeos con Veo
- Creación de un panel de vídeo
- Implementación de la generación de imagen a vídeo
- Creación de un gestor de vídeos

---

### Sección 1: Generación de Vídeos con Veo

La familia de modelos Veo está diseñada para la síntesis de vídeo de alta fidelidad, traduciendo prompts de texto e imagen en salidas cinematográficas de nivel profesional. Desde la perspectiva del desarrollo, generar vídeo con Veo sigue un patrón similar al de la generación de texto e imágenes. La distinción principal radica en la invocación del método `generateVideos`.

En el momento de escribir este texto, el modelo `veo-3.1-generate-preview` sirve como el endpoint principal para estas operaciones. El siguiente fragmento demuestra cómo inicializar una tarea de generación de vídeo:

```typescript
let operation = await ai.models.generateVideos({ model: "veo-3.1-generate-preview", prompt: '...', });
```

Si bien el código para activar una generación es sencillo, la infraestructura requerida para gestionar estas tareas es significativamente más compleja que la necesaria para llamadas estándar a la API o de texto.

En las siguientes secciones, exploraremos varios casos de uso, incluida la gestión de procesos largos para la generación de vídeo, la seguridad y diversas optimizaciones.

Al igual que todos los modelos de la API de Gemini, Veo está sujeto a límites de velocidad (*rate limits*) aplicados en múltiples dimensiones, principalmente peticiones por minuto (RPM) y peticiones por día (RPD). Estos límites varían según su nivel de facturación y si está utilizando un modelo estable o en vista previa. Los modelos de vista previa como `veo-3.1-generate-preview` tienen límites de velocidad más restrictivos que las versiones estables, lo cual vale la pena tener en cuenta durante el desarrollo.

Los límites de velocidad se aplican por proyecto y no por clave de API, y las cuotas diarias se restablecen a la medianoche, hora del Pacífico. Debido a que estas cifras cambian a medida que Google ajusta sus niveles de precios y capacidad de infraestructura, siempre debe consultar la página oficial de límites de velocidad en la documentación de la API de Gemini para obtener las cifras más actualizadas y monitorear su uso directamente en Google AI Studio. Cuando se supera un límite, la API devuelve un error HTTP 429, por lo que cualquier aplicación en producción debe implementar una lógica de reintento con retroceso exponencial (*exponential backoff*) para gestionar estas respuestas con elegancia.

#### Manejo de operaciones de larga duración

A diferencia de la generación de texto, que normalmente se transmite en tiempo casi real, la síntesis de vídeo es una tarea en segundo plano computacionalmente intensiva que puede tardar varios minutos en completarse. Debido a que la API no puede devolver un archivo de vídeo terminado de inmediato, devuelve una operación de larga duración (*Long-Running Operation* o LRO).

Una operación de larga duración (LRO) es un patrón de diseño de API específico utilizado para tareas que tardan demasiado en completarse dentro de un ciclo estándar de petición/respuesta HTTP. Mientras que una petición API típica sigue un modelo de "solicitar y esperar" (donde se obtiene una respuesta en milisegundos), una LRO sigue un modelo de "solicitar y rastrear".

En nuestro escenario, en lugar de mantener la conexión abierta durante varios minutos mientras se sintetiza un vídeo, el servidor acepta la tarea y devuelve inmediatamente un "ID de trabajo" (*job ID*) o un "nombre de operación" (*operation name*). Para saber cuándo finaliza la tarea, el cliente debe preguntar periódicamente al servidor sobre el estado (sondeo o *polling*) o esperar a que el servidor envíe una notificación (*webhook*).

Para manejar esto en JavaScript, implementamos un mecanismo de sondeo (*polling*). Este enfoque implica "verificar" periódicamente con el servidor para ver si el procesamiento ha terminado. En el siguiente ejemplo, utilizamos un bucle `while` combinado con un retraso manual para monitorear el estado sin saturar la API ni bloquear el contexto de ejecución:

```typescript
// Poll the operation status until the video is ready. while (!operation.done) { console.log("Waiting for video generation to complete...") await new Promise((resolve) => setTimeout(resolve, 10000)); operation = await ai.operations.getVideosOperation({ operation: operation, }); }
```

Si bien un bucle `while` simple funciona para scripts o prototipos sencillos, en una aplicación lista para producción debe trasladar esta lógica a un trabajador en segundo plano (*background worker*) o a una cola de trabajos del lado del servidor. Esto garantiza que una actualización del navegador o un fallo en la red no interrumpa el proceso de sondeo ni haga que pierda el rastro del vídeo generado.

Además, debemos hacer que esta lógica de sondeo sea más resistente.

Para mantener los próximos ejemplos claros y concisos, continuaremos utilizando la versión anterior del script. Sin embargo, aunque un bucle simple funciona para una prueba rápida, los entornos de producción requieren una protección de seguridad para evitar bucles infinitos si la API tarda demasiado o no responde.

Aquí está la implementación refinada que cuenta con un límite máximo de reintentos:

```typescript
// Poll the operation status with a safety guard // Stop after 30 attempts (approx. 5 minutes) const MAX_RETRIES = 30; let retries = 0; while (!operation.done&&retries< MAX_RETRIES) { console.log( `Waiting for video. Attempt ${retries + 1} of ${MAX_RETRIES}` ); // Wait for 10 seconds before the next check await new Promise((resolve) => setTimeout(resolve, 10000)); operation = await ai.operations.getVideosOperation({ operation: operation, }); retries++; } // Check if we exited because of a timeout rather than completion if (!operation.done) { throw new Error("Video generation timed out."); }
```

Una vez que la propiedad `done` de la operación se resuelve como `true`, la ubicación del medio resultante, es decir, la URL del vídeo, se almacena dentro de la propiedad `video.uri`, ubicada en el primer elemento del array `response.generatedVideos`:

```typescript
console.log( operation.response?.generatedVideos?.[0].video?.uri )
```

La URL generada seguirá una estructura similar al siguiente ejemplo (tenga en cuenta que este formato puede cambiar en versiones futuras de la API):

```text
https://generativelanguage.googleapis.com/download/v1beta/files/[VIDEO_ID]:download?alt=media
```

Si intenta acceder a esta URL directamente en un navegador, encontrará un error de acceso. Para transmitir o descargar el vídeo con éxito, debe añadir su clave de API como un parámetro de consulta (*query parameter*):

```text
https://generativelanguage.googleapis.com/download/v1beta/files/[VIDEO_ID]:download?alt=media&key=APIKEY
```

Aunque añadir su clave de API directamente a la URL es la forma más rápida de verificar la salida de su vídeo durante el desarrollo, esta práctica es estrictamente para la creación de prototipos locales. Exponer su clave de API en una URL en texto plano en el frontend la hace visible para cualquiera que inspeccione el tráfico de red, lo que podría llevar a un uso no autorizado de su cuota y facturación.

Para aplicaciones listas para producción, nunca debe exponer sus credenciales en el navegador. En su lugar, debe usar un proxy del lado del servidor para manejar la entrega de vídeo de forma segura. Exploraremos cómo implementar estos patrones de seguridad y proteger su infraestructura en detalle en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16), Seguridad y Buenas Prácticas.

Aunque `veo-3.1-generate-preview` se erige como el modelo insignia en el momento de la publicación, el ecosistema está evolucionando rápidamente. Google continúa iterando sobre estas arquitecturas, introduciendo con frecuencia funciones mejoradas y capacidades de procesamiento refinadas.

La evolución del vídeo generativo es más evidente en la calidad de salida y el control creativo. Mientras que las primeras iteraciones estaban limitadas en gran medida a una resolución de 720p, los modelos insignia actuales admiten flujos de trabajo de alta fidelidad de 1080p y 4K, lo que los hace adecuados para emisiones profesionales y medios digitales.

Los desarrolladores ya no están limitados a un solo formato; ahora pueden personalizar cada dimensión de la salida, desde la pantalla ancha cinematográfica hasta las relaciones de aspecto verticales pensadas para móviles, y definir duraciones específicas (como 4, 6 u 8 segundos) para adaptarse al ritmo de sus proyectos.

En la siguiente sección, aprenderemos cómo configurar estos parámetros dentro de nuestro código.

#### Ajuste fino de la salida

La API de Veo ofrece un control granular a través del objeto `config`, lo que le permite adaptar los medios generados a requisitos específicos de la interfaz de usuario, como vídeo vertical para móviles (9:16) o alta definición para escritorio (1080p). Sin embargo, es importante tener en cuenta que estas configuraciones son totalmente opcionales; el modelo funciona excepcionalmente bien con sus ajustes predeterminados, que están optimizados para proporcionar un equilibrio entre calidad y rendimiento sin ninguna intervención manual.

Para personalizar la salida de vídeo, simplemente modifique los parámetros dentro de la propiedad `config`:

```typescript
let operation = await ai.models.generateVideos({ model: "veo-3.1-generate-preview", prompt: '...', config: { aspectRatio: "9:16", // 16:9 resolution: '720p', // '1080p' | '4k' durationSeconds: 4 // 6 | 8 }, });
```

Al trabajar con estos parámetros, tenga en cuenta que los valores admitidos no son universales. Las opciones disponibles para resolución, relación de aspecto y duración pueden variar significativamente entre diferentes versiones del modelo. Por ejemplo, mientras que un modelo puede admitir salida 4K, otro puede estar limitado a 720p. Debido a que estas especificaciones evolucionan rápidamente, es una buena práctica consultar la documentación oficial de la versión específica de su modelo para asegurarse de que su configuración se alinee con las capacidades actuales.

#### El servicio de vídeo de Gemini

En una arquitectura frontend moderna, las llamadas directas a la API nunca deben residir dentro de los componentes de la interfaz de usuario. Para que la generación de vídeo sea verdaderamente operativa, necesitamos encapsular la lógica de sondeo, la gestión de estado y el saneamiento de seguridad dentro de un servicio dedicado.

Por lo tanto, después de dominar los fundamentos de la generación de vídeo utilizando los modelos Veo y el SDK de GenAI, ahora estamos listos para construir el `GeminiVideoService`.

Aprovechando los mismos patrones arquitectónicos robustos que establecimos en capítulos anteriores —específicamente las señales de Angular para la gestión de estado y la Resource API para la orquestación asíncrona— podemos crear un servicio que sea tanto reactivo como de alto rendimiento. Este enfoque garantiza que nuestros flujos de trabajo de vídeo permanezcan consistentes con el resto de nuestra aplicación, al tiempo que proporciona una forma declarativa de manejar las complejidades de las operaciones de vídeo de larga duración. Este enfoque también nos permite tratar el proceso de generación de vídeo asíncrono como un flujo de datos reactivo, haciendo que la UI sea receptiva y fácil de mantener.

Implementemos el servicio para gestionar la generación de vídeo creando el archivo `gemini-video.service.ts` dentro del directorio `app/services`:

```typescript
import { inject, Injectable, resource, signal } from '@angular/core'; import { environment } from '../../environments/environment'; import { GEMINI_AI } from './gemini.provider'; import { DomSanitizer, SafeUrl } from '@angular/platform-browser'; import { HttpClient, httpResource } from '@angular/common/http'; export type Prompt = { text: string } @Injectable({ providedIn: 'root' }) export class GeminiVideoService { // ... }
```

Antes de definir la clase, creamos un tipo `Prompt`. Aunque inicialmente solo requiere una propiedad `text`, el uso de un tipo personalizado ahora garantiza que nuestro servicio sea extensible a medida que agreguemos parámetros más complejos más adelante (como añadir una referencia de imagen, relaciones de aspecto, duración, etc.).

También importamos las primitivas modernas de Angular, `signal` y `resource`, junto con nuestro token de inyección personalizado `GEMINI_AI` para gestionar todos los procesos de generación de vídeo utilizando el SDK de Gemini.

Además, importamos otros módulos de Angular, `DomSanitizer` y `HttpClient`, que se explicarán más adelante.

Dentro del cuerpo de la clase, ahora inyectamos los servicios que usaremos más adelante e inicializamos algunos estados reactivos usando señales:

```typescript
export class GeminiVideoService { ai = inject(GEMINI_AI); sanitizer = inject(DomSanitizer) http = inject(HttpClient) prompt = signal<Prompt>({ text: '' }) videoUrl = signal<string | null>(null); }
```

¿Para qué sirven estas inicializaciones?

- `inject(GEMINI_AI)`: Inyecta el proveedor personalizado que contiene el SDK de Gemini inicializado. Esto permite que el servicio se comunique con los modelos Veo sin necesidad de gestionar directamente la configuración interna del SDK.
- `inject(DomSanitizer)`: Esencial para la seguridad, el saneador nos permite transformar las URLs sin procesar de la API en formatos "seguros" en los que las plantillas de Angular puedan confiar. Sin esto, el navegador bloquearía el enlace del vídeo generado para prevenir posibles riesgos de seguridad. Usaremos esta función en la siguiente sección.
- `inject(HttpClient)`: Nos da acceso a las herramientas HTTP estándar de Angular, que son útiles para tareas suplementarias como verificar cabeceras de archivos o descargar el vídeo como un blob si es necesario.
- Señal `prompt`: Es la "fuente de verdad" para la entrada de nuestro usuario. Al usar una señal, creamos un valor reactivo que, cuando se actualice, activará automáticamente la función de recurso que definiremos en el siguiente paso.
- Señal `videoUrl`: Una segunda señal utilizada para almacenar el URI final y exitoso devuelto por la API de Veo.

Después de esta fase de inicialización, pasamos al núcleo del servicio, que es la llamada al método de generación de vídeo utilizando la Resource API, tal como ya hicimos en capítulos anteriores al generar textos e imágenes. Aquí, utilizaremos la Resource API de Angular para vincular la ejecución del modelo Veo a una señal reactiva de prompt:

```typescript
contentResource = resource({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params?.text) return undefined; // 1. Initialize the Long-Running Operation let operation = await this.ai.models.generateVideos({ model: 'veo-3.1-generate-preview', prompt: params.text, config: { resolution: '720p', abortSignal, durationSeconds: 4 }, }); // 2. Enter the Polling Loop while (!operation.done) { await new Promise( (resolve) => setTimeout(resolve, 10000) ); operation = await this.ai.operations.getVideosOperation({ operation }); } // 3. Extract and store the final URI const uri = operation.response?.generatedVideos?.[0].video?.uri; if (uri) this.videoUrl.set(uri); return operation.response; }, });
```

Al utilizar esta estructura, cada vez que el usuario envía un nuevo prompt, la siguiente secuencia ocurre automáticamente. Esta función se compone esencialmente de tres fases:

1. **Inicialización**: El cargador (*loader*) invoca `generateVideos`, pasando el `abortSignal`. Este enlace es crucial: si el usuario actualiza el prompt nuevamente o navega a otra sección, el recurso activará automáticamente la señal para cancelar la petición pendiente, evitando fugas de memoria y llamadas huérfanas a la API.
2. **Sondeo con estado (*Stateful Polling*)**: El sistema entra en el bucle `while`, verificando el estado de la operación cada 10 segundos hasta que se completa la generación. Como se mencionó anteriormente, es importante implementar un mecanismo de reintento máximo para evitar bucles infinitos.
3. **Actualización de estado**: Una vez que la operación finaliza, el URI final del vídeo se extrae de la respuesta y se almacena en la señal `videoUrl`. Esta actualización notifica instantáneamente a cualquier componente de la UI vinculado a la señal para que se actualice y muestre el nuevo vídeo.

Al encapsular todo este ciclo de vida dentro de `GeminiVideoService`, hemos desacoplado con éxito la naturaleza compleja y prolongada de la síntesis de vídeo de la interfaz de usuario. Esto asegura que el frontend se mantenga altamente reactivo y organizado, permitiéndole concentrarse en crear una excelente experiencia de usuario mientras el servicio maneja los intrincados detalles del sondeo y la sincronización de estado en segundo plano.

#### URL de vídeo segura

Los navegadores son justificadamente protectores cuando se trata de cargar datos binarios externos. Para mostrar el vídeo generado, no podemos simplemente pasar una URL sin procesar de Google Storage a una etiqueta `<video>`. Estas URLs están protegidas; sin la debida autenticación, el navegador se encontrará con un error 403 Forbidden. Además, incluso con acceso, el contexto de seguridad de Angular marcaría una fuente de blob externa como un riesgo potencial.

Para solucionar esto, usamos `httpResource.blob` para crear un puente reactivo entre la API y nuestra UI:

```typescript
safeVideoUrl = httpResource.blob<SafeUrl | null>(() => { const downloadUri = this.videoUrl(); if (!downloadUri) return undefined; return { url: `${downloadUri}&key=${environment.apiKey}`}; }, { parse: (response: Blob) => { // Create a local blob: URL and mark it as safe for Angular const localUrl = URL.createObjectURL(response); return this.sanitizer.bypassSecurityTrustUrl(localUrl); } })
```

¿Por qué es necesario este enfoque?

- **Requisito de clave de API**: A diferencia de las imágenes públicas, los vídeos generados por Gemini se almacenan en un entorno seguro. Al adjuntar `&key=${environment.apiKey}` a la URL dentro de `httpResource`, autenticamos la petición para que el navegador pueda descargar con éxito los bytes del vídeo.
- **Función de parseo (*parse function*)**: De forma predeterminada, una petición HTTP de un vídeo devuelve un Blob sin procesar (*Binary Large Object*). No puede simplemente colocar un objeto Blob en un atributo `src`. El paso de análisis realiza una transferencia crucial: utiliza `URL.createObjectURL` para crear una dirección local temporal que el reproductor de vídeo del navegador comprende.
- **Evitar bloqueos de seguridad**: Incluso con una URL local, el auditor de seguridad de Angular normalmente bloquearía el enlace para prevenir ataques XSS. Al devolver `this.sanitizer.bypassSecurityTrustUrl(localUrl)`, le decimos explícitamente a Angular: "He obtenido estos datos yo mismo y confío en ellos", lo que permite que el vídeo se reproduzca sin problemas en nuestra plantilla.

Sin embargo, aunque es completamente funcional, el script se puede mejorar, especialmente en lo que respecta a la gestión de memoria.

#### Gestión de la memoria de las URLs blob

Cuando se llama a `URL.createObjectURL()`, el navegador asigna memoria y devuelve un identificador de tipo blob que apunta a los bytes sin procesar. Nunca liberará esa memoria por sí solo; cada nueva generación se suma silenciosamente a la huella de memoria hasta que se cierra la página.

Por lo tanto, se debe llamar explícitamente a `URL.revokeObjectURL()` para liberarla, como se muestra aquí:

```typescript
// Track the previous URL so we can revoke it private previousBlobUrl: string | null = null; safeVideoUrl = httpResource.blob<SafeUrl | null>(() => { const downloadUri = this.videoUrl(); if (!downloadUri) return undefined; return { url: `${downloadUri}&key=${environment.apiKey}` }; }, { parse: (response: Blob) => { // Revoke the previous blob URL before creating a new one if (this.previousBlobUrl) { URL.revokeObjectURL(this.previousBlobUrl); } const localUrl = URL.createObjectURL(response); this.previousBlobUrl = localUrl; return this.sanitizer.bypassSecurityTrustUrl(localUrl); } }); destroy(): void { // Clean up the final blob URL when the component is destroyed // This should be invoked if (this.previousBlobUrl) { URL.revokeObjectURL(this.previousBlobUrl); } }
```

La revocación no puede ocurrir inmediatamente después de `bypassSecurityTrustUrl`, porque el elemento `<video>` aún no ha cargado el blob. Esperar hasta la siguiente generación le da tiempo al navegador para terminar de cargar antes de liberar la URL anterior.

Además, la revocación es necesaria en dos momentos:

1. Dentro de `parse`, la propiedad `previousBlobUrl` rastrea la última URL creada para que pueda ser revocada antes de asignar la siguiente, manejando generaciones repetidas.
2. La función `destroy` cubre el caso extremo restante: la URL final que de otro modo nunca se limpiaría cuando el componente abandona el DOM, y debe invocarse cuando el componente se destruye utilizando el hook de ciclo de vida del componente `ngOnDestroy`.

Con el método `destroy` ahora implementado en nuestro servicio, el paso final es asegurarse de que se invoque cuando el usuario navegue fuera del componente Video. Para evitar fugas de memoria y borrar tareas innecesarias en segundo plano, activamos esta lógica de limpieza dentro del hook de ciclo de vida `ngOnDestroy` de nuestro componente:

```typescript
// 1. import onDestroy import { Component, inject, OnDestroy, signal } from '@angular/core'; // 2. Implement the OnDestroy interface export default class Video implements OnDestroy { // previous code... // 3. Automatically invoked when the component is destroyed ngOnDestroy() { this.geminiService.destroy(); } }
```

#### Descarga del vídeo

La pieza final del rompecabezas de nuestro servicio es darle al usuario la capacidad de guardar su creación. Nos encargaremos de mostrar el vídeo en el navegador, pero también queremos que el usuario pueda descargarlo proporcionando un botón DOWNLOAD. Podemos hacerlo de la siguiente manera:

```typescript
downloadVideo(videoDownloadUrl: string) { if (!videoDownloadUrl) return; this.http .get(`${videoDownloadUrl}&key=${environment.apiKey}`, { responseType: 'blob', }) .subscribe({ next: (blob) => { const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `video-${Date.now()}.mp4`; document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(link.href); }, error: (err) => console.error('Error downloading:', err), }); }
```

Debido a que el vídeo generado se encuentra detrás de una API segura de Google, un enlace simple a menudo daría lugar a un error de "Acceso denegado" para el usuario. Para proporcionar una experiencia fluida, implementamos el método `downloadVideo`. Este método actúa como un proxy: utiliza el servicio `HttpClient` de Angular para "obtener" los datos del vídeo en nombre del usuario pasando la clave de API de Gemini, y luego utiliza una ingeniosa técnica de "enlace oculto" para pasar ese archivo directamente al gestor de descargas del navegador.

Un detalle pequeño pero importante es el uso de `Date.now()`. En una aplicación técnica, proporcionar un nombre de archivo único —incluso una marca de tiempo simple— evita la frustración de que los usuarios sobrescriban accidentalmente sus generaciones anteriores.

Para finalizar esta sección, aquí está el código fuente completo del servicio:

```typescript
import { inject, Injectable, OnDestroy, resource, signal } from '@angular/core'; import { environment } from '../../environments/environment'; import { GEMINI_AI } from './gemini.provider'; import { DomSanitizer, SafeUrl } from '@angular/platform-browser'; import { HttpClient, httpResource } from '@angular/common/http'; export type Prompt = { text: string } @Injectable({ providedIn: 'root' }) export class GeminiVideoService implements OnDestroy { ai = inject(GEMINI_AI); sanitizer = inject(DomSanitizer) http = inject(HttpClient) prompt = signal<Prompt>({ text: '' }) videoUrl = signal<string | null>(null); previousBlobUrl: string | null = null; setPrompt(data: Prompt) { this.prompt.set(data) } contentResource = resource< undefined, Prompt | null >({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params?.text) return undefined; let operation = await this.ai.models.generateVideos({ model: 'veo-3.1-generate-preview', prompt: params?.text, config: { resolution: '720p', // or '1080p', abortSignal, // durationSeconds: 4 // default 8 }, }); while (!operation.done) { console.log("Waiting for complete...", operation); await new Promise((resolve) => setTimeout(resolve, 10000)); operation = await this.ai.operations.getVideosOperation({ operation }); } const videoDownloadUrl = operation.response?.generatedVideos?.[0].video?.uri if (videoDownloadUrl) { this.videoUrl.set(videoDownloadUrl) } }, }); safeVideoUrl = httpResource.blob<SafeUrl | null>( () => { const downloadUri = this.videoUrl(); if (!downloadUri) return undefined; return { url: `${downloadUri}&key=${environment.apiKey}` }; }, { parse: (response: Blob) => { // Revoke the previous blob URL before creating a new one if (this.previousBlobUrl) { URL.revokeObjectURL(this.previousBlobUrl); } const localUrl = URL.createObjectURL(response); this.previousBlobUrl = localUrl; return this.sanitizer.bypassSecurityTrustUrl(localUrl); } } ) downloadVideo(videoDownloadUrl: string) { if (!videoDownloadUrl) return; this.http .get(`${videoDownloadUrl}&key=${environment.apiKey}`, { responseType: 'blob', }) .subscribe({ next: (blob) => { const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `video-${Date.now()}.mp4`; document.body.appendChild(link); link.click(); document.body.removeChild(link); URL.revokeObjectURL(link.href); }, error: (err) => console.error('Error downloading:', err), }); } ngOnDestroy(): void { // Clean up the final blob URL when the component is destroyed if (this.previousBlobUrl) { URL.revokeObjectURL(this.previousBlobUrl); } } }
```

Al centralizar nuestra lógica en el `GeminiVideoService`, hemos creado un motor robusto y reutilizable capaz de manejar el trabajo pesado de la síntesis de vídeo con IA. Nuestro servicio ahora gestiona todo el ciclo de vida: escucha los prompts, sondea la finalización, asegura la salida y prepara el archivo para el usuario.

Ahora que el "cerebro" de nuestra funcionalidad de vídeo está listo, es hora de construir el "cuerpo". En la siguiente sección, crearemos la interfaz de usuario, utilizando señales de Angular para vincular nuestro servicio a un panel de control elegante y receptivo donde los usuarios puedan ingresar prompts y ver cómo cobran vida sus visiones cinematográficas.

---

### Sección 2: Creación de un Panel de Vídeo

Con la capa de servicio actuando como nuestro motor, necesitamos una interfaz de usuario que pueda controlarlo. En esta sección, construimos el componente `Video`, un panel de control diseñado para manejar las entradas del usuario y mostrar los resultados cinematográficos generados en tiempo real.

Para proporcionar una interfaz dedicada a nuestras nuevas capacidades de vídeo, seguiremos el mismo patrón de enrutamiento establecido en capítulos anteriores. Esto implica crear un nuevo componente de página, registrarlo en el enrutador de Angular y actualizar nuestro menú de navegación.

Primero, utilizamos la CLI de Angular para generar un nuevo componente independiente (*standalone component*). El uso del indicador `--export-default` simplifica nuestra sintaxis de carga diferida (*lazy loading*) más adelante:

```bash
npx ng g c pages/video --export-default
```

A continuación, registramos el nuevo componente en el archivo `app.routes.ts`. Al usar `loadComponent`, nos aseguramos de que la lógica de generación de vídeo solo sea descargada por el navegador cuando el usuario realmente navega a esa página (carga diferida), manteniendo reducido el tamaño de nuestro paquete inicial:

```typescript
export const routes: Routes = [ // ... { path: 'video', loadComponent: () => import('./pages/video/video') }, ];
```

Finalmente, debemos permitir que los usuarios accedan a la nueva página. Abra la plantilla `navbar.html` y añada un nuevo botón de navegación. Usamos la directiva `routerLink` para manejar la transición sin una recarga completa de la página:

```html
<button class="primary" routerLink="/video">Video</button>
```

Con el enrutamiento y la navegación en su lugar, hemos establecido la estructura esquelética de nuestra funcionalidad. Sin embargo, un panel de IA moderno requiere más que una simple URL; necesita un puente reactivo que pueda traducir la intención del usuario en acciones del servicio. En la siguiente sección, implementaremos la lógica del componente, donde veremos cómo unificar la validación de formularios con nuestro servicio recién creado para iniciar el flujo de trabajo de generación de vídeo.

#### La lógica del componente: Uniendo formularios y señales

Mientras que nuestro servicio se encarga de la compleja mecánica del SDK de Gemini, el componente actúa como el orquestador de la experiencia del usuario. Su responsabilidad principal es transformar las entradas sin procesar del usuario en un estado validado que el servicio pueda consumir. En lugar de gestionar las complejidades de la API directamente, el componente se centra en la gestión de estado de alto nivel, rastreando lo que el usuario desea generar y asegurando que la solicitud sea válida antes de que salga del cliente.

La clase TypeScript del Componente se centra en gestionar el estado del formulario y conectar las acciones de la UI con nuestro `GeminiVideoService`. Al usar señales de Angular para el estado del formulario, nos aseguramos de que cada pulsación de tecla se rastree reactivamente, proporcionando retroalimentación inmediata si el prompt está vacío:

```typescript
import { Component, inject, signal } from '@angular/core'; import { JsonPipe } from '@angular/common'; import { FormField, form, required } from '@angular/forms/signals'; import { GeminiVideoService } from '../../services/gemini-video.service'; const initialState: { text: string } = { text: '' }; @Component({ selector: 'app-video', imports: [JsonPipe, FormField], templateUrl: './video.html', styleUrl: './video.css', }) export default class Video { protected readonly geminiService = inject(GeminiVideoService); protected readonly data = signal(initialState); protected readonly form = form(this.data, (p) => { required(p.text, { message: 'Prompt is required' }); }); ask(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data()); } reset() { this.data.set(initialState); } }
```

En esta implementación, la arquitectura se basa en una clara separación de responsabilidades entre la gestión de estado y la interacción con el servicio.

Al definir un `initialState`, establecemos una línea base predecible para el componente, lo que permite que el método `reset` restaure la UI a un estado original con una única actualización atómica a la señal `data`.

El uso de la función `form` crea un vínculo reactivo directo entre el estado de datos interno y la lógica de validación, asegurando que la restricción requerida se evalúe en tiempo real a medida que el usuario interactúa con el campo de entrada.

Cuando el usuario activa el método `ask` enviando el formulario, el componente intercepta el evento de envío estándar para evitar que el navegador se recargue, y luego pasa el valor actual de la señal `data` directamente al servicio.

Y aquí es donde ocurre la magia: al llamar a `setPrompt`, el componente actualiza una señal dentro de `GeminiVideoService`, lo que a su vez activa el `contentResource` que definimos anteriormente.

Esta cadena reactiva demuestra el poder del desarrollo moderno en Angular, donde el componente no necesita gestionar estados de carga complejos o retornos de llamada asíncronos directamente. En su lugar, simplemente actualiza una porción de estado y deja que el recurso del servicio maneje el trabajo pesado del proceso de generación de vídeo de larga duración y el bucle de sondeo en segundo plano.

#### La plantilla HTML

En el desarrollo moderno de Angular, la plantilla HTML es más que un diseño estático; es un observador reactivo que responde a las señales, maneja estados de carga y error, y refleja el ciclo de vida completo de una operación, desde el momento en que un usuario envía un prompt hasta el punto en que un vídeo generado está listo para reproducirse. En una función como la generación de vídeo con IA, donde las operaciones son de larga duración y los resultados son inciertos, la plantilla se convierte en el lugar único donde toda esa complejidad se hace visible y manejable para el usuario.

Nuestra interfaz de usuario se organizará en dos áreas: una barra lateral fija y desplazable, y el contenido principal de la página. Comenzaremos con la barra lateral izquierda, que actúa como el centro de control para el proceso de generación de vídeo:

```html
<!-- Fixed Scrollable Side Div --> <div class="fixed left-0 top-18 bottom-0 w-96 overflow-y-auto bg-gray-50 border-r border-gray-200 shrink-0 p-3" > <form (submit)="ask($event)"> <textarea [formField]="form.text" placeholder="Generate a video..." [class.border-red-400]="form.text().invalid()" ></textarea> <div class="flex gap-2 mt-4 py-4 border-t"> <button (click)="reset()" type="button" class="secondary">RESET</button> <button [disabled]="form().invalid()" class="primary">GENERATE VIDEO </button> </div> </form> <pre class="mt-4 whitespace-pre-wrap">{{ data() | json }}</pre> </div>
```

Al utilizar un contenedor de posición fija, nos aseguramos de que los controles de entrada permanezcan accesibles incluso mientras el usuario interactúa con el contenido generado en la vista principal.

El `<textarea>` está directamente vinculado a nuestras señales de formulario reactivas. Esta integración permite la validación en tiempo real. Por ejemplo, aplicamos clases CSS condicionales para resaltar el borde en rojo si el prompt no es válido.

Además, el botón GENERATE VIDEO está vinculado de forma nativa al estado de validez del formulario, asegurando que el servicio solo se invoque cuando la entrada cumpla con nuestros requisitos.

La inclusión de una vista de depuración JSON (`{{ data() | json }}`) es un patrón útil para desarrolladores, que proporciona una visión en vivo del estado de la señal subyacente a medida que el usuario escribe. Este patrón le permite verificar instantáneamente que los enlaces del formulario estén sincronizados correctamente y que la estructura de datos coincida exactamente con lo que espera el SDK de Gemini antes de que se active cualquier petición de red.

Aquí puede ver el resultado de esta parte de la plantilla:

*(Figura 6.1: Formulario desplazable)*

Ahora pasemos al área de contenido principal a la derecha. Aquí es donde la aplicación reacciona a los datos obtenidos por `GeminiVideoService` para mostrar el cargador, el vídeo generado, el botón DOWNLOAD y cualquier error durante el proceso de creación:

```html
<!-- Main Content (Centered) --> <div class="ml-96 primary"> @let isLoading = geminiService.contentResource.isLoading(); @let errors = geminiService.contentResource.error(); @let videoUrl = geminiService.videoUrl(); @let safeVideoUrl = geminiService.safeVideoUrl.value(); @if (isLoading) { <div class="text-center">Loading...</div> } @if (errors) { <div class="p-4 bg-red-100 text-red-800 rounded mt-4"> {{errors.message}} </div> } @else if (safeVideoUrl && videoUrl) { <video controls [src]="safeVideoUrl" style="max-width: 100%;" autoplay> </video> <button class="secondary mt-4" (click)="geminiService.downloadVideo(videoUrl)" >DOWNLOAD</button> } </div>
```

Al utilizar la sintaxis moderna `@let`, creamos variables de plantilla locales que actúan como instantáneas del estado de nuestro recurso. Esto simplifica enormemente el marcado, permitiéndonos construir un árbol condicional claro y legible:

- **La fase de carga**: Cuando `isLoading` es `true`, la plantilla proporciona retroalimentación visual inmediata, señalando que el "trabajo pesado", la generación de larga duración y el sondeo, está activo en segundo plano.
- **La fase de error**: Si la llamada a la API falla o el bucle de sondeo encuentra un tiempo de espera agotado (*timeout*), el bloque `@if (errors)` captura con elegancia la excepción y muestra un mensaje contextual, evitando que la UI permanezca en un estado "congelado".
- **La fase de éxito**: Una vez resuelto `safeVideoUrl`, la plantilla renderiza el elemento `<video>`. Al usar la URL saneada y habilitar la reproducción automática (*autoplay*), brindamos una gratificación instantánea. Además, el botón DOWNLOAD solo se revela en este estado final, pasando la `videoUrl` sin procesar de vuelta al servicio para activar el guardado de archivos del lado del cliente que implementamos anteriormente.

En el fragmento anterior, utilizamos el atributo `autoplay` asociándolo al elemento de vídeo. Sin embargo, la mayoría de los navegadores modernos bloquean la reproducción automática de vídeos con audio a menos que el usuario haya interactuado previamente con la página. Si la reproducción automática es importante para su caso de uso, añada el atributo `muted` junto a `autoplay`, ya que los vídeos silenciados pueden reproducirse automáticamente sin condiciones en todos los navegadores principales. Si sus vídeos generados pueden contener audio que desea que el usuario escuche, considere eliminar `autoplay` por completo y permitir que el usuario inicie la reproducción manualmente a través de la barra de controles.

Ahora hemos construido con éxito una integración de pila completa para la generación de vídeo con IA, pasando de una operación de API sin procesar a una interfaz pulida en Angular. Este panel permite a los usuarios describir una escena y recibir un archivo de vídeo de alta calidad que pueden previsualizar y descargar localmente:

*(Figura 6.2: Salida del cohete)*

#### Pruebas con ingeniería de prompts

Para verificar que el sistema esté completamente operativo, realicemos algunas pruebas. Esto también le ayudará a ganar confianza en la redacción de prompts efectivos para la generación de vídeo.

Abra nuestro panel de control e introduzca el siguiente prompt:

```text
A wide, cozy shot of a red panda sitting in a miniature library filled with floor-to-ceiling bookshelves. The red panda is wearing oversized spectacles and turning the pages of a tiny book with its paws. A fireplace flickers in the corner, casting a warm, orange glow and dancing shadows across the room.
```

El resultado final es un vídeo cinematográfico del panda rojo interactuando con el libro:

*(Figura 6.3: Salida del prompt del vídeo del panda rojo)*

Es importante tener en cuenta que los tiempos de procesamiento no son fijos; la duración del proceso de generación puede variar desde unas pocas docenas de segundos hasta varios minutos. Esta latencia depende de una combinación de factores, incluida la longitud del clip solicitada (es decir, 4 u 8 segundos), la resolución objetivo (720p, 1080p o 4k) y la complejidad del contenido visual.

Al trabajar con modelos de generación de vídeo de alta gama como Veo, la "calidad" del resultado es un reflejo directo de la densidad estructural de su prompt. Un prompt simple produce un resultado genérico; un prompt estructurado produce uno cinematográfico.

Escribir prompts efectivos es un proceso iterativo, pero seguir estas pautas aumentará significativamente la consistencia y la calidad cinematográfica de sus resultados generados:

- **Establecer el "encuadre cinematográfico"**: Al comenzar con "A wide, cozy shot", le proporcionamos al modelo un ancla arquitectónica. En la ingeniería de prompts, definir el tipo de toma (amplia, primer plano, aérea) es crucial porque dicta la relación espacial entre todos los objetos posteriores.
- **Contraste semántico**: Al utilizar un contraste de escala ("red panda" en una "miniature library"), obligamos al modelo a priorizar la profundidad de campo y los microdetalles, asegurando que las texturas de los libros diminutos y el pelaje del panda se rendericen con mayor precisión.
- **Acción dinámica e interacción**: Solicitar un movimiento específico, "turning the pages... with its paws", es una instrucción temporal. A diferencia de los prompts de imágenes estáticas, los prompts de vídeo necesitan "verbos de interacción" para ayudar al modelo a calcular la física y mantener la permanencia del objeto a lo largo del clip.
- **Iluminación atmosférica**: Uno de los trucos más efectivos en la ingeniería de prompts es describir la fuente y el comportamiento de la luz. Al especificar una "flickering fireplace" y "dancing shadows", no solo está eligiendo un color; está instruyendo al motor para que calcule una iluminación dinámica que evolucione con el tiempo. Esto añade una capa de realismo que una simple etiqueta de "warm lighting" nunca podría lograr.

Aquí hay otra ejecución de prompt y su correspondiente resultado, siguiendo estrictamente las pautas discutidas anteriormente:

```text
A whimsical scene of a kitten made entirely of soft, white, glowing clouds. The kitten is chasing a "butterfly" made of shimmering starlight through a pastel-colored sunset sky. The movement is fluid and airy, with the kitten's form gently shifting and puffing as it leaps.
```

Este es el resultado:

*(Figura 6.4: Salida del prompt del gatito en las nubes)*

¿Pero por qué detenerse en el texto? En la siguiente sección, mejoraremos esta interfaz para que admita la generación de imagen a vídeo. Aprenderemos cómo agregar un componente de subida de archivos que permita a los usuarios proporcionar un "ancla" visual para la IA, dándoles aún más control sobre el resultado cinematográfico final.

---

### Sección 3: Implementación de la Generación de Imagen a Vídeo

Si bien el paso de texto a vídeo es impresionante, a veces puede resultar difícil describir con exactitud el aspecto de un personaje o la paleta de colores precisa de una escena. Aquí es donde entra en juego la conversión de imagen a vídeo. Al proporcionar un fotograma inicial, le da a la IA un ancla visual sólida. Esto asegura que el modelo respete los personajes, la iluminación y la composición de su imagen de origen, utilizando el prompt de texto únicamente para describir el movimiento que debe ocurrir.

Para admitir esto, debemos actualizar nuestro componente `Video` para que maneje datos de imágenes. Añadiremos el componente `UploadFile` que creamos en los capítulos anteriores a nuestras importaciones y ampliaremos el `initialState` para incluir una propiedad `image`, que almacenará la representación en Base64 del archivo del usuario. Aquí puede ver los cambios que debe realizar en el archivo `video.ts`:

```typescript
// 1. Import the component import { UploadFile } from '../../shared/upload-file'; // 2. Update the initial state, adding the 'image' property const initialState: { text: string; image: string } = { text: '', image: '' }; // ... // 3. Add UploadFile to 'imports' @Component({ selector: 'app-video', imports: [JsonPipe, UploadFile, FormField], // ... })
```

Después de actualizar el estado inicial y añadir el componente `UploadFile` entre las importaciones, podemos agregar el componente justo debajo del área de texto, de la siguiente manera:

```html
<textarea ... /> <app-upload-file [formField]="form.image" accept="image/*" />
```

Al colocar `<app-upload-file>` en la plantilla HTML, creamos un flujo lógico: el usuario describe la acción y luego proporciona el contexto visual seleccionando un archivo de su propio ordenador.

Para finalizar el flujo de trabajo de Imagen a Vídeo, necesitamos actualizar la capa de comunicación. Cuando pasamos de prompts de solo texto a entradas multimodales, nuestro servicio debe actuar como un puente, preparando los datos binarios para su procesamiento por parte del modelo. Por lo tanto, dado que el componente ahora envía un objeto `Prompt` que contiene tanto texto como imagen, también debemos actualizar el servicio para que pueda gestionarlo correctamente.

Abra `GeminiVideoService` y actualice el tipo `Prompt` para admitir la propiedad `image`:

```typescript
prompt = signal<Prompt>({ text: '', image: '' });
```

El cambio clave ocurre dentro de la carga útil enviada al método `generateVideos`. Veo espera la imagen como un array de bytes, no como una URL de datos (*data URL*). Dado que la mayoría de los lectores de archivos del frontend proporcionan una cadena que comienza con `data:image/png;base64,...`, debe sanear esta cadena antes de la transmisión.

Al dividir la cadena por la coma, aislamos la carga útil Base64 sin procesar. Este paso de "limpieza" es esencial; enviar el prefijo de metadatos (la parte `data:`) provocaría un error en el modelo, ya que el sistema no podría decodificar los bytes correctamente.

Con esta cadena saneada lista, ahora podemos integrarla en nuestra llamada a la API. En la siguiente actualización del método `generateVideos`, asignamos este valor limpio a la propiedad `image` dentro del objeto `config`, obteniendo los datos finales de los parámetros del prompt del usuario (`params`):

```typescript
let operation = await this.ai.models.generateVideos({ model: 'veo-3.1-generate-preview', prompt: params?.text, config: { // ... }, image: params.image ? { mimeType: "image/png", imageBytes: params.image.split(',')[1] } : undefined });
```

Al pasar una imagen a la API de Veo, el campo `mimeType` debe reflejar el formato real del archivo subido en lugar de estar codificado de forma fija como `"image/png"`. Una imagen JPEG enviada con `mimeType: "image/png"` puede producir resultados inesperados o ser rechazada por la API por completo, ya que el tipo declarado y los bytes reales no coincidirían.

En la práctica, la URL de datos Base64 producida por una entrada de archivo ya contiene el tipo MIME en su cabecera (`data:image/jpeg;base64,...`), por lo que puede extraerlo directamente en lugar de asumir un formato:

```typescript
const [header, imageBytes] = params.image.split(','); // e.g. "image/jpeg" const mimeType = header.split(':')[1].split(';')[0]; let operation = await this.ai.models.generateVideos({ model: 'veo-3.1-generate-preview', prompt: params?.text, config: { /* ... */ }, image: params.image ? { mimeType, imageBytes } : undefined });
```

Ahora estamos listos para poner a prueba nuestra nueva herramienta y explorar todo su potencial.

#### Pruebas de generación de imagen a vídeo

Si bien la lógica del prompt sigue siendo coherente con lo que hemos discutido anteriormente, esta vez los prompts introducen una imagen de referencia como parte de la descripción. En lugar de describir la escena desde cero, el prompt actúa como un conjunto de "instrucciones del director" que guían a la IA para animar los elementos existentes de la imagen.

Generemos un vídeo a partir de un renderizado 3D estático de un proyecto inmobiliario. Aquí está el prompt de texto:

```text
A smooth, cinematic drone-style fly-through of this 3D floor plan. The animation begins with a slow overhead orbit, then gracefully lowers the camera angle to enter the space. As the camera moves, the warm sunlight coming through the windows shifts realistically across the hardwood floors and furniture. The lamps in the room pulse with a soft, inviting glow, and the fireplace begins to flicker with a gentle amber light. The movement is fluid and professional, showcasing the transition from a technical map to a lived-in, cozy home environment.
```

Y aquí está la imagen de referencia:

*(Figura 6.5: Imagen de referencia de hogar acogedor)*

El resultado es un vídeo dinámico que da vida al renderizado 3D estático, animando con precisión los elementos espaciales y la iluminación de la habitación:

*(Figura 6.6: Vídeo de salida de hogar acogedor)*

Ahora, imagine que el cliente solicita un estilo de interior alternativo utilizando la misma referencia de imagen, tal vez una estética ultramoderna. Podemos lograrlo instantáneamente inyectando estas direcciones estilísticas específicas directamente en el prompt, permitiendo que la IA reinterprete el espacio manteniendo su integridad estructural. Aquí está el nuevo prompt de texto:

```text
A cinematic, ultra-modern animation of this 3D floor plan. The camera performs a smooth, 'bird's-eye view' sweep that slowly descends into the interior with crisp, clean transitions. All furniture is replaced with contemporary designer pieces: an anthracite grey modular sofa, a glass and metal dining table, and a minimalist island kitchen. The lighting is cool and architectural, featuring integrated LED strips in the ceilings and cabinetry that turn on progressively. Textures are sleek, such as polished concrete and white marble. The final result should convey a sense of technological luxury, spaciousness, and cutting-edge design.
```

El resultado es un vídeo visualmente convincente que muestra la transformación de la habitación, integrando a la perfección un diseño interior completamente nuevo:

*(Figura 6.7: Vídeo de salida de hogar alternativo)*

Para nuestro siguiente ejemplo, aprovecharemos las capacidades generativas del modelo para animar una rutina de ejercicios. Comenzando con una atleta diseñada previamente en Nano Banana Pro, daremos instrucciones al sistema para ilustrar visualmente ejercicios específicos, como demostrar la técnica adecuada para una flexión. Aquí está el prompt de texto:

```text
A realistic and instructional fitness animation based on this image. The woman transitions from her standing position into a perfect plank position on the floor. She then performs a series of controlled pushups with proper form: lowering her body until her chest nearly touches the ground and then pushing back up to the starting plank position. Her movements are fluid and athletic, demonstrating the correct technique for the exercise against the clean, white background.
```

Y aquí está la imagen de referencia:

*(Figura 6.8: Imagen de referencia de entrenamiento)*

El resultado final es un vídeo que muestra a la atleta realizando el ejercicio solicitado con un movimiento fluido y realista:

*(Figura 6.9: Vídeo de salida de entrenamiento)*

Integrar una imagen hace más que solo definir a un personaje; reduce significativamente las alucinaciones en el proceso de generación de vídeo. Cuando un modelo solo tiene texto, debe "inventar" el entorno, la iluminación y las texturas desde cero. Al agregar una imagen a la solicitud, proporciona una referencia de primer fotograma. El trabajo del modelo pasa de "crear un mundo" a "calcular el delta de movimiento" sobre ese mundo, lo que genera resultados que se sienten mucho más deliberados y cinematográficos.

Con esta integración, su servicio ahora es totalmente multimodal, capaz de combinar la intención descriptiva con la realidad visual. Ha navegado con éxito las complejidades de las operaciones de larga duración, el sondeo y el manejo de datos binarios.

Sin embargo, en una aplicación del mundo real, estos recursos se almacenan en la nube y representan datos significativos. En la siguiente sección, crearemos un gestor de vídeos sencillo, donde exploraremos cómo interactuar con la File API de Gemini para listar, previsualizar y eliminar sus clips generados, brindando a sus usuarios un control total sobre su biblioteca cinematográfica.

---

### Sección 4: Creación de un Gestor de Vídeos

A medida que su aplicación escala, necesita una forma robusta de gestionar el ciclo de vida de los recursos generados por sus usuarios. Cada vídeo generado a través de Veo se almacena dentro de la infraestructura de Gemini como un archivo persistente, y como desarrollador, usted es responsable de cómo se listan, previsualizan y finalmente purgan esos archivos. Por lo tanto, construiremos un gestor de vídeos simple, una interfaz administrativa que gestiona sus vídeos.

Actualmente, todos los vídeos generados con Veo se almacenan en el servidor durante 2 días, tras los cuales se eliminan. Para guardar una copia local, debemos descargarlos dentro de los 2 días posteriores a su generación.

#### Creación del servicio gestor de vídeos

Antes de construir la interfaz de usuario, debemos establecer una capa de servicio robusta. Este servicio actuará como el "cerebro" de nuestra página de gestión de vídeos, orquestando la comunicación asíncrona con la API de Gemini y gestionando el estado interno.

Comencemos creando el archivo `gemini-video-manager.service.ts` en la carpeta `app/services`, que contendrá el servicio `GeminiVideoManagerService`. Mientras que nuestro servicio anterior se centró en la creación de contenido, este gestor proporciona la infraestructura necesaria para el almacenamiento en la nube de su aplicación. Utilizando la API `ai.files`, podemos tratar nuestros vídeos generados como recursos gestionados en lugar de transmisiones temporales.

Este servicio está diseñado para manejar lo siguiente:

- **Lista de vídeos**: Obtener la lista completa de vídeos de la nube y guardar el resultado en la señal `list`. Esta lista se mostrará luego en la plantilla HTML para que el usuario pueda hacer clic en cada vídeo, reproducirlo, descargarlo o eliminarlo de la nube.
- **Seguimiento del estado activo**: Mantener un estado de "selección" reactivo que contiene información sobre el vídeo que el usuario ha seleccionado de la UI.
- **Eliminar vídeo**: Manejar la eliminación permanente de archivos remotos, asegurando que su almacenamiento en la nube se mantenga organizado y sea rentable.
- **Resolución segura de recursos**: Manejar la seguridad y la transformación de URIs de la nube protegidos en contenido seguro y visualizable en el navegador utilizando un flujo binario reactivo.

Dado que es muy simple, aquí encontrará el script completo del servicio:

```typescript
import { inject, Injectable, signal } from '@angular/core'; import { environment } from '../../environments/environment'; import { GEMINI_AI } from './gemini.provider'; import { DomSanitizer, SafeUrl } from '@angular/platform-browser'; import { HttpClient, httpResource } from '@angular/common/http'; import { File } from '@google/genai'; export type Prompt = { text: string } @Injectable({ providedIn: 'root' }) export class GeminiVideoManagerService { ai = inject(GEMINI_AI); sanitizer = inject(DomSanitizer); http = inject(HttpClient); list = signal<File[]>([]); selectedVideo = signal<File | null>(null); selectVideo(video: File) { this.selectedVideo.set(video); } async loadFileList() { const response = await this.ai.files.list(); this.list.set(response.page); } async deleteVideo(videoId: string) { await this.ai.files.delete({ name: videoId }); this.loadFileList(); this.selectedVideo.set(null); } safeVideoUrl = httpResource.blob<SafeUrl | null>(() => { const downloadUri = this.selectedVideo()?.downloadUri; if (!downloadUri) return undefined; return { url: `${downloadUri}&key=${environment.apiKey}` }; }, { parse: (response: Blob) => { const localUrl = URL.createObjectURL(response); return this.sanitizer.bypassSecurityTrustUrl(localUrl); } }) }
```

A continuación se muestra un desglose de las APIs que utilizamos:

- **Listado**: Usamos `ai.files.list()` para recuperar la biblioteca de clips generados.
- **Limpieza**: Usamos `ai.files.delete()` para eliminar vídeos caducados o no deseados, manteniendo reducida su huella de almacenamiento.
- **Resolución reactiva**: `httpResource.blob` crea un enlace activo entre la señal `selectedVideo` y el reproductor de vídeo del navegador. Cada vez que cambia la selección, el recurso vuelve a activar automáticamente la descarga, convierte los datos binarios en una URL Blob local y aplica la confianza de seguridad de Angular en un ciclo de vida continuo y reactivo.

Es importante tener en cuenta que los archivos en la infraestructura de Gemini a menudo tienen un tiempo de caducidad. En el servicio que acabamos de crear, obtenemos la página de archivos, que incluye metadatos como fechas de creación y marcas de tiempo de caducidad, lo que le permite mostrar al usuario exactamente cuánto tiempo estará disponible su contenido.

#### Creación de la UI del gestor de vídeos

Ahora, pasamos de definir la lógica de nuestro servicio a consumirla realmente dentro de un componente. Dado que se trata de una sección completamente nueva de la aplicación, debe crear un nuevo componente `VideoManager` que representará una nueva página de la aplicación, añadir la regla del enrutador y un botón en la barra de navegación, exactamente como ya hicimos anteriormente para las otras rutas. El objetivo principal aquí es asegurarse de que el usuario no sea recibido por una pantalla vacía cuando navegue a la página del gestor de vídeos.

Si bien el `GeminiVideoManagerService` contiene la lógica para obtener archivos, no ejecuta esa lógica automáticamente tras la instanciación. Al utilizar el hook `ngOnInit`, definimos un punto de entrada claro para nuestra inicialización de datos, ya que este método se invoca automáticamente inmediatamente después de que Angular haya terminado de inicializar las propiedades vinculadas a datos del componente:

```typescript
import { Component, inject } from '@angular/core'; import { GeminiVideoManagerService } from '../../services/gemini-video- manager.service'; @Component({ /* ... */ }) export default class VideoManager { geminiVideoManagerService = inject(GeminiVideoManagerService); ngOnInit() { this.geminiVideoManagerService.loadFileList(); } }
```

Con los servicios inyectados y la lógica de carga de vídeo activada al inicializarse, ahora podemos configurar la estructura del componente. Para mantener un flujo de trabajo simplificado, utilizaremos una plantilla HTML en línea (*inline template*). Esto nos permite mantener la lógica del componente y el diseño, que implementaremos en la siguiente sección, dentro de un solo archivo compacto:

```typescript
import { DatePipe } from '@angular/common'; import { Component, inject } from '@angular/core'; import { GeminiVideoService } from '../../services/gemini-video.service'; import { GeminiVideoManagerService } from '../../services/gemini-video-manager.service'; @Component({ selector: 'app-video-manager', imports: [DatePipe], template: `... HTML placeholder. See next section ... ` }) export default class VideoManager { geminiVideoManagerService = inject(GeminiVideoManagerService); geminiVideoService = inject(GeminiVideoService); ngOnInit() { this.geminiVideoManagerService.loadFileList(); } }
```

El script anterior introdujo dos dependencias esenciales para agilizar la presentación de datos y la lógica de utilidades:

- `DatePipe`: Esta utilidad integrada de Angular se importa para garantizar que las marcas de tiempo devueltas por la API de Gemini se transformen a un formato legible por humanos.
- `GeminiVideoService`: En lugar de duplicar nuestro código, inyectamos este servicio para reutilizar el método `downloadVideo` que desarrollamos anteriormente. Este es un ejemplo clásico del principio DRY (*Don't Repeat Yourself*), que nos permite aprovechar la lógica establecida en diferentes partes de nuestra aplicación.

Ahora podemos centrarnos en el panel de vídeo, creando una interfaz de panel dividido: a la izquierda, tenemos una lista desplazable de nuestros vídeos; a la derecha, un área de vista previa dedicada con botones de acción.

Comencemos mostrando la lista de vídeos que generamos en el lado izquierdo:

```html
<div class="fixed left-0 top-18 bottom-0 w-96 overflow-y-auto bg-gray-100 border-r border-gray-200 shrink-0" > <div> @for (page of geminiVideoManagerService.list(); track page.name) { @let selectedVideoUri = geminiVideoManagerService.selectedVideo()?.downloadUri; @let isCurrentVideo = page.downloadUri === selectedVideoUri; <div class="flex justify-between p-3 border-b hover:bg-slate-100 cursor-pointer" [class.bg-sky-200]="isCurrentVideo" [class.pointer-events-none]="isCurrentVideo" (click)="geminiVideoManagerService.selectVideo(page);" > <div> {{ page.name }} <div class="text-xs text-slate-400"> Created: {{ page.createTime | date }} - Expires: {{ page.expirationTime | date }} </div> </div> </div> } </div> </div>
```

La salida consiste en una barra lateral izquierda que muestra una lista de vídeos generados, cada uno acompañado de sus respectivos metadatos y detalles, como se muestra aquí:

*(Figura 6.10: Lista de vídeos disponibles)*

En el código, usamos el bucle `@for` para iterar a través de la señal `list()`. Cada elemento muestra su nombre único y las fechas formateadas (usando `DatePipe`). También usamos lógica basada en señales para resaltar el vídeo actualmente seleccionado cuando el usuario hace clic en él.

Además de mostrar la información del vídeo (`name`, `createTime` y `expirationTime`), resaltamos el elemento actualmente seleccionado gracias a la propiedad `isCurrentVideo`, que se utiliza para comparar la URL del vídeo de la lista con la del seleccionado.

Con el lado izquierdo de nuestro panel de control creado, centrémonos en el lado derecho. Para dar vida a nuestra interfaz de gestión de vídeos, necesitamos un área de visualización dedicada que reaccione instantáneamente a nuestra selección. Esta parte de la plantilla actúa como un escenario dinámico donde puede ver, descargar y eliminar el vídeo. Añada el siguiente código en la plantilla HTML, justo debajo del anterior:

```html
<div class="ml-96"> @let safeVideoUrl = geminiVideoManagerService.safeVideoUrl.value(); @let isLoading = geminiVideoManagerService.safeVideoUrl.isLoading(); @let downloadUri = geminiVideoManagerService.selectedVideo()?.downloadUri; @let videoName = geminiVideoManagerService.selectedVideo()?.name; @if (videoName && downloadUri && safeVideoUrl) { <video controls [src]="safeVideoUrl" style="max-width: 100%;" autoplay></video> <div class="flex justify-center gap-3 mt-4"> <button (click)="geminiVideoService.downloadVideo(downloadUri, videoName)" class="secondary" >DOWNLOAD</button> <button (click)="geminiVideoManagerService.deleteVideo(videoName)" class="danger" >DELETE</button> </div> } @if (isLoading) { <div class="text-center">loading...</div> } </div>
```

Esta lógica de plantilla gira en torno a un uso altamente eficiente de la sintaxis `@let`, lo que nos permite precalcular nuestras variables de estado directamente dentro del HTML. Al capturar la URL segura, el estado de carga y los metadatos una vez en la parte superior del bloque, las comprobaciones condicionales posteriores se mantienen eficientes y fáciles de leer.

Para ayudarle a comprender con exactitud qué datos se están gestionando aquí, desglosemos las variables definidas por la sintaxis `@let`:

- `safeVideoUrl`: Es una URL saneada (por ejemplo, `blob:http://localhost...`). Representa los datos de vídeo procesados a través del `DomSanitizer` de Angular para evitar ataques XSS, lo que permite que el navegador reproduzca de forma segura el contenido en la etiqueta `<video>`.
- `isLoading`: Un indicador booleano derivado del estado del recurso. Rastrea si el vídeo se está obteniendo o procesando actualmente, lo que nos permite alternar el indicador de "loading...".
- `downloadUri`: El endpoint sin procesar de la API de Google (por ejemplo, `.../x5pccll14iue:download?alt=media`). Es el enlace directo utilizado por nuestro servicio para activar la descarga del archivo.
- `videoName`: El identificador único asignado por la API de Gemini (por ejemplo, `files/x5pccll14iue`). Es el ID específico utilizado para apuntar al archivo correcto al llamar al método `deleteVideo`.

El reproductor de vídeo y todos los botones permanecen ocultos hasta que se cumplan los tres requisitos: un nombre válido, un URI de descarga y una URL local saneada, momento en el cual el reproductor de vídeo se renderiza con controles de reproducción completos.

Debajo del reproductor de vídeo, también proporcionamos una barra de herramientas de gestión que aprovecha nuestros servicios compartidos:

- El botón DOWNLOAD utiliza el método de utilidad que reciclamos del servicio de vídeo principal.
- El botón DELETE utiliza el servicio gestor para purgar el recurso de la nube.

Para evitar que el usuario se sienta "atascado" durante el intensivo proceso de generación de vídeo, implementamos un estado de carga declarativo. Al vincular la UI a la señal `isLoading` proporcionada por la Resource API, nos aseguramos de que la interfaz permanezca comunicativa y ofrezca retroalimentación visual inmediata mientras los pesados datos binarios se sintetizan en segundo plano.

Aquí puede ver el gestor de vídeos completo en acción:

*(Figura 6.11: El gestor de vídeos completado)*

Para terminar, puede ver el código completo del gestor de vídeos aquí:

```typescript
import { DatePipe } from '@angular/common'; import { Component, inject } from '@angular/core'; import { GeminiVideoService } from '../../services/gemini-video.service'; import { GeminiVideoManagerService } from '../../services/gemini-video-manager.service'; @Component({ selector: 'app-video-manager', imports: [DatePipe], template: ` <div class="fixed left-0 top-18 bottom-0 w-96 overflow-y-auto bg-gray-100 border-r border-gray-200 shrink-0" > <div> @for (page of geminiVideoManagerService.list(); track page.name) { @let isCurrentVideo = page.downloadUri === geminiVideoManagerService.selectedVideo()?.downloadUri; <div class="flex justify-between p-3 border-b hover:bg-slate-100 cursor-pointer" [class.bg-sky-200]="isCurrentVideo" [class.pointer-events-none]="isCurrentVideo" (click)="geminiVideoManagerService.selectVideo(page);" > <div> {{ page.name }} <!-- {{ page.state }} - {{ page.videoMetadata?.['videoDuration'] }} --> <div class="text-xs text-slate-400"> Created: {{ page.createTime | date }} - Expires: {{ page.expirationTime | date }} </div> </div> </div> } </div> </div> <div class="ml-96"> @let safeVideoUrl = geminiVideoManagerService.safeVideoUrl.value(); @let isLoading = geminiVideoManagerService.safeVideoUrl.isLoading(); @let downloadUri = geminiVideoManagerService.selectedVideo()?.downloadUri; @let videoName = geminiVideoManagerService.selectedVideo()?.name; @if (videoName && downloadUri && safeVideoUrl) { <video controls [src]="safeVideoUrl" style="max-width: 100%;" autoplay></video> <div class="flex justify-center gap-3 mt-4"> <button (click)="geminiVideoService.downloadVideo(downloadUri, videoName)" class="secondary" >DOWNLOAD</button> <button (click)="geminiVideoManagerService.deleteVideo(videoName)" class="danger" >DELETE</button> </div> } @if (isLoading) { <div class="text-center">loading...</div> } </div> `, }) export default class VideoManager { geminiVideoManagerService = inject(GeminiVideoManagerService); geminiVideoService = inject(GeminiVideoService); ngOnInit() { this.geminiVideoManagerService.loadFileList(); } }
```

Al combinar la API `ai.files` con las señales reactivas de Angular, hemos construido una poderosa herramienta para la gestión de recursos. Esta interfaz brinda a los usuarios transparencia sobre su almacenamiento y proporciona la funcionalidad de eliminación esencial requerida para la privacidad de datos y la optimización del almacenamiento.

---

### Sección 5: Resumen

En este capítulo, realizamos una transición exitosa de medios estáticos a vídeos utilizando los modelos Google Veo. Al construir `GeminiVideoService`, dominó la orquestación de operaciones de larga duración mediante un mecanismo de sondeo resistente y la Resource API de Angular.

También exploró la ingeniería de prompts cinematográficos, aprendiendo a controlar la resolución, las relaciones de aspecto y las referencias de imagen para producir salidas de vídeo de nivel profesional.

Aunque nuestra aplicación ahora cuenta con todas las funcionalidades, actualmente está "sobrecargada en el cliente" (*client-heavy*). En su estado actual, nuestras claves de API están expuestas en el código del frontend y nuestra lógica de generación depende por completo del navegador del usuario. Esto es perfectamente adecuado para un prototipo, pero no está listo para producción.

En el próximo capítulo, cambiaremos nuestro enfoque hacia el renderizado del lado del servidor (*Server-Side Rendering* o SSR) de Angular y la seguridad para elevar nuestra aplicación a un estándar profesional. Esta transición implica integrar Express.js para construir endpoints personalizados del lado del servidor que actúen como un proxy seguro para la API de Gemini, asegurando que la lógica sensible permanezca fuera del dispositivo del cliente. Al trasladar nuestras credenciales a este entorno del lado del servidor, ocultamos eficazmente nuestras claves de API al usuario final para evitar accesos no autorizados y posibles brechas de seguridad.

Por lo tanto, ahora es el momento de salir del entorno de pruebas del lado del cliente y entrar en el entorno del servidor para hacer que nuestra aplicación Gemini sea verdaderamente de nivel empresarial.

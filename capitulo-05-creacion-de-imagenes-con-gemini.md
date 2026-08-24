# Parte 2: Integración de la IA en Angular

## Capítulo 5: Creación de Imágenes con Gemini

En los capítulos anteriores, exploramos los matices de las interacciones basadas en texto y el procesamiento de datos con Gemini. Sin embargo, el verdadero factor "sorpresa" de la IA generativa moderna a menudo reside en su capacidad para percibir y crear contenido visual. En este capítulo, cerramos la brecha entre la visión creativa y la implementación técnica.

Aquí aprenderá a integrar las sofisticadas capacidades de generación de imágenes de Gemini, aprovechando específicamente los modelos Nano Banana Pro y Gemini 3 Pro, directamente en sus aplicaciones Angular. Pero no nos limitaremos a simples prompts de "texto a imagen"; profundizaremos en flujos de trabajo multimodales, que incluyen combinar múltiples imágenes locales para componer nuevas escenas y realizar ediciones precisas de imágenes mediante lenguaje natural.

Si bien nos centraremos en la construcción de un panel de generación versátil, la lógica subyacente que implementará es el motor detrás de soluciones transformadoras para la industria:

- Un sitio web de comercio electrónico con una función de "Probador Virtual" (*Virtual Try-On*) donde Nano Banana combina la imagen de una prenda con la foto de un usuario, manteniendo la iluminación y la textura.
- Aplicaciones que generan planes de alimentación visuales o correcciones de postura adaptadas a la composición corporal y al entorno específicos del usuario.
- Herramientas que permiten a los diseñadores de interiores subir la foto de una habitación y usar texto para cambiar estilos de muebles o ambientes de iluminación al instante.

Al final de este capítulo, habrá construido un panel de generación de imágenes robusto y basado en señales utilizando las últimas características del framework, algunas de las cuales han estado disponibles desde la versión 21. Esta herramienta le servirá como laboratorio creativo, gestionando estados complejos como transiciones de carga, manejo de errores y subidas de múltiples archivos con la elegancia que se espera de una aplicación Angular moderna.

En este capítulo, cubriremos los siguientes temas:

- Creación del panel de control
- Trabajo con signal forms
- Creación del servicio de imágenes de Gemini
- Entornos y proveedores funcionales
- Optimización para escala y rendimiento

---

### Sección 1: Creación del Panel de Control

En este capítulo, construiremos un panel de control completo diseñado para brindarle experiencia práctica tanto con la generación de imágenes como con la edición avanzada de imágenes utilizando los modelos Gemini 3 Pro y Nano Banana.

Para gestionar la complejidad de las entradas multimodales, donde el texto y las imágenes deben coexistir sin problemas, implementaremos una arquitectura reactiva basada en el siguiente flujo:

1. **Signal form**: Captura los prompts del usuario y las subidas de archivos.
2. **Gemini Image Service**: Actúa como el orquestador central, transformando los datos sin procesar del formulario al formato multimodal específico requerido por el SDK de IA.
3. **Resource API**: Gestiona el ciclo de vida asíncrono de la petición, manejando automáticamente los estados de carga, los errores y la cancelación de peticiones.
4. **Modelo Gemini (Nano Banana Pro)**: Procesa sus instrucciones para sintetizar o editar contenido visual.
5. **UI**: Renderiza la salida generada de alta fidelidad de vuelta al usuario.

*(Figura 5.1: Flujo de la aplicación)*

Para comenzar, nuestro primer paso es configurar un espacio de trabajo utilizando el diseño estándar de "Vista Dividida" (*Split-View*), habitual en los entornos de pruebas de IA. Podemos lograrlo creando un componente independiente (*standalone component*) que actúe como una nueva ruta de la aplicación. Ejecute el siguiente comando de la CLI de Angular para generar la página y preparar los archivos para nuestra implementación:

```bash
npx ng g c pages/images --export-default
```

Este comando crea una clara separación de responsabilidades con tres archivos distintos:

- `images.ts`: El "cerebro" de nuestra página (que contiene la lógica y las señales).
- `images.html`: El diseño HTML.
- `images.css`: El estilo (que no utilizaremos, sin embargo, ya que no necesitamos CSS personalizado para este componente).

Ahora tiene que añadir la regla del enrutador en el archivo `app.routes.ts` para que el componente se cargue cuando el usuario visite la URL `/images`:

```typescript
export const routes: Routes = [ // ... { path: 'images', loadComponent: () => import('./pages/images/images') }, ];
```

A continuación, añada un nuevo botón a la plantilla HTML de la barra de navegación, `navbar.html`:

```html
<button class="primary" routerLink="/images">Images</button>
```

Ahora que podemos navegar a la página, podemos crear el diseño de "Vista Dividida" en `images.html` para mantener las entradas de los prompts y los resultados generados uno al lado del otro, de la siguiente manera:

*(Figura 5.2: Maqueta HTML)*

Para hacer esto, abra el archivo de plantilla `images.html` y añada el siguiente código:

```html
<!-- Fixed Scrollable Side Div (Now on Left) --> <div class="fixed left-0 top-18 bottom-0 w-96 h-full overflow-y-auto bg-gray-50 border-r border-gray-200 shrink-0 p-3"> <!-- Side Bar --> <form> <textarea placeholder="Generate an image of..."></textarea> <div class="flex gap-2 mt-4 py-4 border-t"> <button type="button" class="secondary">RESET</button> <button class="primary">GENERATE IMAGE</button> </div> </form> </div> <!-- Main Content (Centered) --> <div class="ml-96"> <div class="text-center">Placeholder</div> </div>
```

Desglosemos el diseño y el código:

- **Barra lateral (izquierda)**: Este es un panel fijo y desplazable. Contiene el `<form>` donde los usuarios escribirán sus prompts y subirán imágenes de referencia. Al usar `fixed left-0`, nos aseguramos de que los controles permanezcan visibles en el lado izquierdo, mientras que `overflow-y-auto` habilita una barra de desplazamiento en caso de que el contenido sea demasiado largo en comparación con la altura del navegador. Dentro de la barra lateral, también hemos colocado un `textarea` para el prompt y dos botones:
  - **RESET**: Para borrar el estado (crucial cuando se trabaja con entradas multimodales complejas).
  - **GENERATE IMAGE**: Para activar el servicio Gemini y generar las imágenes.
- **Contenido principal (derecha)**: Este es el "lienzo" donde mostraremos la imagen generada. Usamos un margen izquierdo (`ml-96`) exactamente igual al ancho de la barra lateral. Esto evita que el contenido quede oculto detrás del panel fijo y proporciona un área espaciosa para mostrar la salida de IA de alta resolución.

El diseño no está optimizado para dispositivos móviles, pero esta es una elección deliberada para centrarnos en los aspectos fundamentales y evitar complicar en exceso el código HTML. Aquí está el resultado actual:

*(Figura 5.3: Diseño HTML)*

Con la estructura visual en su lugar, nuestra aplicación tiene el aspecto adecuado, pero es efectivamente un cascarón estático. Aún no puede aceptar entradas del usuario ni comunicarse con la API de Gemini. Para cerrar la brecha entre este diseño HTML y la lógica de IA, necesitamos una forma robusta de gestionar el estado de nuestra área de texto y de los botones. En la siguiente sección, daremos vida a este formulario utilizando señales de Angular.

---

### Sección 2: Trabajo con Signal Forms

Ahora construiremos una interfaz de prompt moderna y reactiva utilizando formularios basados en señales (*signal forms*). A diferencia de los enfoques tradicionales que dependen de la gestión manual de suscripciones, los formularios de señales aprovechan la reactividad granular de las señales de Angular. Esto nos permite gestionar la validación, la sincronización de estado y la entrada del usuario con un código repetitivo significativamente menor y un rendimiento superior.

Comenzamos definiendo un objeto plano para el `initialState` de nuestro formulario. Esto mantiene nuestro componente limpio y facilita restablecer el formulario más adelante:

```typescript
const initialState = { text: '' } // <== @Component({ selector: 'app-images', // ...
```

A continuación, envolvemos este estado en una señal de Angular llamada `data`:

```typescript
export default class Images { data = signal(initialState); // <== // ...
```

Usar una señal aquí significa que cada vez que el usuario escribe, la señal `data` se actualiza y cualquier parte de nuestra aplicación que esté "escuchando" esta señal reaccionará al instante.

Sin embargo, para obtener este resultado, primero debemos configurar el Esquema del Formulario (*Form Schema*). En lugar de lógica de validación manual, utilizamos el asistente `form()` de la biblioteca `@angular/forms/signals`, de la siguiente manera:

```typescript
export default class Images { data = signal(initialState); form = form(this.data, (p) => { // <== required(p.text, { message: 'Prompt is required' }); }); // ...
```

Esto establece un puente reactivo entre nuestra señal de datos y las reglas de validación. Aquí, definimos que el campo de texto es obligatorio. Si el usuario deja el área de texto vacía, el formulario se marca automáticamente como no válido.

Luego, en el HTML, vinculamos nuestros elementos de UI a la lógica del formulario utilizando la directiva de Angular `[formField]`:

```html
<textarea [formField]="form.text" placeholder="Generate an image of..." ></textarea>
```

Para usar la directiva `formField`, debe añadir `FormField` al array `imports` de su componente. Sin esta importación, la vinculación `[formField]` en su HTML resultará en un error de plantilla, ya que Angular no reconocerá la directiva como una propiedad válida del elemento `textarea`:

```typescript
import { FormField } from '@angular/forms/signals'; @Component({ // ... other metadata imports: [FormField, ...], })
```

La directiva `[formField]` está optimizada específicamente para señales. Maneja la sincronización "bidireccional":

- **De la Vista al Modelo**: Cuando el usuario escribe, actualiza `this.data().text`.
- **Del Modelo a la Vista**: Cuando cambiamos la señal mediante programación (como durante un reinicio), el área de texto se actualiza automáticamente.

El último cambio a realizar en la plantilla HTML es el envío del formulario. Al escuchar el evento estándar `(submit)` en la etiqueta `<form>`, aseguramos que la tecla Enter o un clic en el botón GENERATE IMAGE active nuestra lógica, invocando el método `generate`:

```html
<form (submit)="generate($event)"> <textarea [formField]="form.text" placeholder="Generate an image of..." </textarea> ...
```

Luego añadimos un nuevo método `generate` en la clase del componente:

```typescript
generate(event: Event) { event.preventDefault(); // Stop the page from reloading console.log(this.data()); // Access the current value of our signal }
```

El método `generate` recibe el evento emitido por el evento de envío del formulario:

- `event.preventDefault()`: Previene el comportamiento predeterminado del navegador (enviar una petición POST y recargar la página) y permite que JavaScript gestione los datos en su lugar.
- `this.data()`: Contiene un objeto con la propiedad `text`, la cadena exacta que usamos como prompt para generar nuestra imagen.

Llegados a este punto, puede ver el código fuente completo de la clase del componente que hemos creado hasta ahora:

```typescript
import { Component } from '@angular/core'; import { FormField, form, required } from '@angular/forms/signals'; import { signal } from '@angular/core'; const initialState = { text: '' } @Component({ selector: 'app-images', imports: [FormField], templateUrl: './images.html', styleUrl: './images.css', }) export default class Images { data = signal(initialState); form = form(this.data, (p) => { required(p.text, { message: 'Prompt is required' }); }); generate(event: Event) { event.preventDefault(); console.log(this.data()); // { text: '...' } } }
```

Para verificar que el botón GENERATE IMAGE tiene acceso a los datos del formulario, `this.data()`, colocamos un `console.log` en el método `generate`.

A continuación, puede abrir la consola en las Herramientas de Desarrollo de su navegador (esto varía según el navegador que utilice) y, tan pronto como haga clic en el botón, verá el contenido del área de texto con el formato `{ text: '...' }`:

*(Figura 5.4: Envío del formulario)*

Actualmente, nuestra aplicación solo gestiona el "camino feliz" (*happy path*), el escenario ideal donde el usuario introduce datos perfectos y todo funciona sin problemas. Sin embargo, las aplicaciones del mundo real deben ser lo suficientemente robustas como para manejar errores, entradas vacías y reintentos.

Ahora aprovecharemos los metadatos proporcionados por los formularios de señales para ir más allá de esta implementación básica. Nuestro objetivo es gestionar la validación, controlar los reinicios de estado y mejorar significativamente la experiencia del usuario mediante tres mejoras clave:

#### Retroalimentación visual de validación

Una buena interfaz de usuario debe comunicar por qué un botón puede estar deshabilitado. Al acceder a la señal `.invalid()` en nuestro campo de formulario, podemos aplicar CSS dinámicamente:

```html
<textarea [formField]="form.text" [class.border-red-400]="form.text().invalid()"> </textarea>
```

Aquí utilizamos la vinculación de clases de Angular. Si la regla de validación obligatoria que definimos anteriormente falla, el área de texto obtiene inmediatamente un borde rojo, proporcionando retroalimentación instantánea al usuario antes de que intente enviarlo.

#### Botones inteligentes

Para evitar llamadas no válidas a la API y permitir a los usuarios empezar de nuevo, podemos vincular los estados de los botones a las señales del formulario. En el HTML, podemos deshabilitar el botón GENERATE IMAGE si el formulario no es válido. Esto evita que el usuario envíe prompts vacíos a Gemini:

```html
<button class="primary" [disabled]="form().invalid()"> GENERATE IMAGE </button>
```

#### Restablecimiento del formulario

En `images.ts`, añadimos un nuevo método `reset()` para restablecer nuestra señal `data` a su `initialState`. Debido a que todo es reactivo, borrar la señal borra automáticamente el área de texto en la interfaz de usuario.

Para hacer esto, primero añada un método `reset()` a la clase del componente:

```typescript
reset() { this.data.set(initialState); }
```

Luego actualice la plantilla HTML para invocar el método cuando se haga clic en el botón RESET:

```html
<button (click)="reset()" type="button" class="secondary"> RESET </button>
```

También es muy importante que el botón tenga el atributo `type` establecido en `button` para evitar que el formulario se envíe al hacer clic en él.

En esta etapa, tenemos un prototipo completamente funcional: el usuario puede escribir un prompt, hacer clic en el botón y Gemini devuelve una imagen generada. Sin embargo, en una aplicación del mundo real, "funcionar" no es suficiente. La generación de imágenes es una operación pesada que puede tardar varios segundos, y actualmente, nuestro usuario se queda esperando sin ninguna respuesta. Para convertir este prototipo en una herramienta lista para producción, debemos gestionar los estados de carga y error con elegancia.

En la siguiente sección, aprovecharemos las capacidades integradas de la API Resource para asegurarnos de que el usuario nunca se quede con dudas, creando un Servicio de Imágenes de Gemini para gestionar todos estos escenarios.

---

### Sección 3: Creación del Servicio de Imágenes de Gemini

En esta sección, construimos el "motor" de nuestra aplicación, haciendo uso de la API Resource de Angular, que está diseñada específicamente para manejar la obtención asíncrona de datos vinculada a cambios de estado. Ya abordamos un escenario similar en el [Capítulo 4](https://subscription.packtpub.com/book/web-development/9781806383498/6), por lo que el enfoque es casi idéntico.

Primero, utilizando la CLI de Angular, creemos un nuevo servicio llamado `GeminiImageService`:

```bash
npx ng g s services/gemini-image.service
```

Este comando genera un nuevo archivo, `gemini-image.service.ts`, en la carpeta `/services`. El nuevo archivo tiene la siguiente estructura:

```typescript
import { Injectable } from '@angular/core'; @Injectable({ providedIn: 'root', }) export class GeminiImageService { }
```

En la parte superior de nuestro servicio, queremos inicializar la instancia de `GoogleGenAI`. Aunque por ahora codificamos la clave de API directamente (antes de trasladarla a las variables de entorno en las siguientes secciones del capítulo), esta instancia actúa como nuestra puerta de enlace hacia los modelos de Gemini.

Como hicimos en el capítulo anterior, también necesitamos crear un nuevo tipo llamado `Prompt`, que representa la estructura del objeto que enviaremos más adelante desde la UI:

```typescript
import { Injectable } from '@angular/core'; // 1. Google SDK initialization const ai = new GoogleGenAI({ apiKey: 'YOUR_API_KEY' }); // // 2. Prompt Type export type Prompt = { text: string } @Injectable({ // ...
```

Luego, dentro de `GeminiImageService`, definimos una señal `prompt`. Esta señal actúa como la "fuente de verdad". Cada vez que esta señal cambia, activará automáticamente una nueva generación de imagen:

```typescript
export class GeminiImageService { prompt = signal<Prompt>({ text: '' }); setPrompt(data: Prompt) { this.prompt.set(data); } }
```

> ¡No utilice este código en producción!
>
> Codificar una clave de API directamente en el código es un riesgo de seguridad crítico, ya que expone sus credenciales a cualquiera mediante la inspección del navegador y las filtra permanentemente en su historial de Git. Como se discutió en el [Capítulo 4](https://subscription.packtpub.com/book/web-development/9781806383498/6), este enfoque directo es estrictamente para el estudio local; exponer claves públicamente puede conducir a accesos no autorizados y al agotamiento de las cuotas de IA.
>
> Hablaremos de arquitecturas seguras con más detalle en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16).

De acuerdo con nuestro enfoque en el [Capítulo 4](https://subscription.packtpub.com/book/web-development/9781806383498/6), utilizaremos la API Resource de Angular para sincronizar nuestra obtención de datos. Esta vez, sin embargo, estamos mejorando el motor detrás de nuestras peticiones. Apuntaremos al modelo `gemini-3-pro-image-preview` (a veces denominado Nano Banana Pro).

Los nombres y la disponibilidad de los modelos de IA evolucionan rápidamente. El identificador de modelo específico utilizado en estos ejemplos puede haber sido actualizado o reemplazado por versiones más potentes para cuando lea esto.

Para asegurarse de que su aplicación aproveche las capacidades más avanzadas y siga siendo compatible con los estándares actuales, consulte siempre la documentación oficial de la API de Gemini para obtener la lista más reciente de modelos estables y experimentales.

A diferencia de los generadores tradicionales que simplemente "adivinan" las disposiciones de píxeles, este modelo aplica razonamiento multimodal para "pensar" a través de sus instrucciones. Esta capacidad es esencial para la producción de nivel profesional, ya que permite no solo la creación, sino también la manipulación y composición compleja de imágenes.

Para hacer esto realidad, añadimos la propiedad `contentResource` a nuestro servicio. Este recurso actúa como un puente reactivo, escuchando cambios en nuestra señal de prompt e invocando automáticamente la API de Gemini utilizando nuestro nuevo modelo de alta fidelidad:

```typescript
export class GeminiImageService { // ... contentResource = resource<string | undefined, Prompt>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params.text) return undefined console.log(params); const response = await ai.models.generateContent({ model: 'gemini-3-pro-image-preview', contents: params.text, config: { abortSignal }, }); return `data:image/png;base64,${response.data}`; }, }); }
```

El `contentResource` es el corazón de nuestro servicio. La función `resource()` toma dos propiedades de configuración principales:

- `params`: Pasamos una función que devuelve nuestra señal `prompt()`. Debido a que las señales son reactivas, el recurso "observa" esta señal.
- `loader`: Esta es una función asíncrona que se ejecuta cada vez que `params` cambia.

En la función `loader`, también gestionamos dos escenarios muy importantes:

- **AbortSignal**: Pasamos el `abortSignal` proporcionado por Angular a la función `generateContent` del SDK de Gemini. Si el usuario envía un nuevo prompt antes de que finalice la primera imagen, Angular cancelará automáticamente la petición de red anterior.
- **Conversión de datos**: Envolvemos los datos de imagen sin procesar devueltos por la API de Gemini en una cadena Data URL (`data:image/png;base64,...`) para que pueda utilizarse directamente como fuente de una etiqueta HTML `<img>`.

El enfoque Base64 no siempre es la mejor idea para el rendimiento, especialmente a medida que las imágenes crecen en tamaño y complejidad. Depender de cadenas grandes puede provocar un alto consumo de memoria y una interfaz de usuario lenta. Para abordar estos cuellos de botella, proporcionaré un ejemplo completo al final de este capítulo que demuestra cómo gestionar este proceso de forma más eficiente utilizando Blobs.

Ahora que hemos construido el servicio, necesitamos invocarlo desde la interfaz de usuario cada vez que se haga clic en el botón GENERATE IMAGE.

#### Generación y visualización de la imagen

Para comenzar a generar y mostrar la imagen, primero inyectamos `GeminiImageService` en la clase del componente Images:

```typescript
geminiService = inject(GeminiImageService);
```

Cuando el usuario envía el formulario, simplemente pasamos el valor actual, `this.data()`, de nuestro formulario de señales al servicio.

Luego completamos la propiedad `prompt` del servicio invocando `setPrompt` en el método `generate`. Esta operación activará la API de Gemini, realizando una nueva petición HTTP utilizando la API Resource:

```typescript
generate(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data()); // <== The trigger! }
```

A continuación, actualizaremos la plantilla HTML para mostrar el resultado. Queremos reemplazar nuestro marcador de posición estático con la imagen real devuelta por el modelo.

Ubique el elemento `<div class="text-center">Placeholder</div>` que creamos anteriormente y reemplácelo con la siguiente lógica. Utilizando la sintaxis `@let` de Angular, creamos una variable local llamada `image` a partir del valor actual del recurso. Si los datos de la imagen están disponibles, el bloque `@if` la renderizará dentro de un elemento `img`:

```html
@let image = geminiService.contentResource.value(); @if (image) { <img [src]="image" alt="Photo"> }
```

Debido a que `contentResource.value()` es una señal, la plantilla se actualiza automáticamente en el momento en que se completa la llamada a la API y llegan los datos de la imagen.

Ahora podemos escribir un prompt (por ejemplo, *Generate a Toy*) y generar una imagen utilizando la API de Gemini (NanoBanana), como se ilustra aquí:

*(Figura 5.5: Visualización de la imagen generada)*

También puede ver el código completo de `GeminiImageService` aquí:

```typescript
import { inject, Injectable, resource, signal } from '@angular/core'; import { GoogleGenAI } from '@google/genai'; export type Prompt = { text: string } const ai = new GoogleGenAI({ apiKey: 'YOUR_API_KEY' }); @Injectable({ providedIn: 'root' }) export class GeminiImageService { prompt = signal<Prompt>({ text: '' }); setPrompt(data: Prompt) { this.prompt.set(data) } contentResource = resource<string | undefined, Prompt>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params.text) return undefined const response = await ai.models.generateContent({ model: 'gemini-3-pro-image-preview', contents: params.text, config: { abortSignal }, }); return `data:image/png;base64,${response.data}`; }, }); }
```

Además, aquí encontrará los cambios que hicimos en la plantilla del componente, `images.html`:

```html
<div class="ml-96"> @let image = geminiService.contentResource.value(); @if (image) { <img [src]="image" alt="Photo" width="100%"> } </div>
```

Y aquí encontrará los cambios que hicimos en la clase del componente, `images.ts`:

```typescript
// ... export default class Images { geminiService = inject(GeminiImageService); // <== data = signal(initialState); form = form(this.data, (p) => { required(p.text, { message: 'Prompt is required' }); }); generate(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data()); // <== } }
```

En este ejemplo, la validación del formulario se limita a una simple comprobación de campo obligatorio. Sin embargo, puede mejorar significativamente la fiabilidad de su aplicación implementando restricciones de longitud mínima y máxima, o creando validadores personalizados para desinfectar las cadenas de entrada.

Implementar una longitud máxima es particularmente útil cuando se trabaja con modelos generativos de IA para evitar costes excesivos de API y asegurar que los prompts permanezcan optimizados para obtener los mejores resultados. Hemos incluido un ejemplo completo de validaciones de formulario personalizadas en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16) para que lo explore con más detalle.

Aquí están los cambios que realizamos en la plantilla HTML, `images.html`:

```html
<div class="ml-96"> @let image = geminiService.contentResource.value(); @if (image) { <img [src]="image" alt="Photo" width="100%"> } </div>
```

Aquí puede ver los cambios que hicimos en la clase del componente `Images`:

```typescript
export default class Images { geminiService = inject(GeminiImageService); // <== data = signal(initialState); form = form(this.data, (p) => { required(p.text, { message: 'Prompt is required' }); }); generate(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data()); // <== } }
```

Ahora tenemos un prototipo funcional: el usuario puede enviar un prompt y Gemini devuelve una imagen. Sin embargo, en una aplicación del mundo real, "funcionar" no es suficiente.

La generación de imágenes es una operación pesada que puede tardar varios segundos. Actualmente, nuestro usuario se queda esperando en silencio, sin estar seguro de si la aplicación está funcionando o bloqueada. Para convertir este prototipo en una herramienta lista para producción, debemos gestionar los estados de carga y error con elegancia.

En la siguiente sección, aprovecharemos las capacidades integradas de la API Resource de Angular para asegurarnos de que el usuario nunca se quede con dudas.

#### Manejo de carga y errores

Quizás se pregunte: "¿Por qué adoptar la API Resource en lugar de quedarnos con el conocido `inject(HttpClient)`?"

La respuesta reside en la gestión del ciclo de vida. La API Resource abstrae las partes más tediosas de la programación asíncrona. Más allá de simplemente obtener datos, expone automáticamente señales reactivas para `isLoading`, `error` y `value`.

De manera crucial, también gestiona la cancelación automática. Si el usuario navega hacia otra vista antes de que la imagen esté lista, la API Resource activa el `abortSignal` para cancelar la petición pendiente de inmediato. Al trabajar con APIs de IA tasadas por consumo, esta protección es esencial, ya que previene fugas de memoria y ahorra su valiosa cuota.

En la sección anterior, solo consumimos la señal `.value()` para mostrar el resultado. Sin embargo, generar una imagen con IA lleva tiempo. Para evitar que el usuario piense que la aplicación se ha congelado, ahora debemos aprovechar la señal `.isLoading()` integrada para rastrear el progreso de la petición y la señal `.error()` para manejar errores como un servidor que no responde, alcanzar la cuota máxima de Gemini, etc.

> No deje a los usuarios en la oscuridad. Las operaciones de IA a menudo tienen una latencia más alta que las consultas estándar a bases de datos. Usar `.isLoading()` para alternar un indicador de carga (*spinner*) o una barra de progreso no es solo algo "deseable". Es esencial para cualquier aplicación que utilice LLMs o modelos de Generación de Imágenes.

Comencemos mostrando un mensaje que notifique al usuario que la operación de creación de la imagen está en curso. En la plantilla HTML, podemos usar el bloque `@if` para comprobar `geminiService.contentResource.isLoading()`. Mientras el modelo está procesando el prompt, mostramos un mensaje de "Loading...", lo que evita que el usuario piense que la app se ha bloqueado:

```html
@if (geminiService.contentResource.isLoading()) { <div class="text-center">Loading...</div> }
```

Así es como debería aparecer el mensaje de carga al generar la imagen:

*(Figura 5.6: Estado de carga)*

Para mostrar un mensaje de alerta en caso de problemas con la API de Gemini, podemos verificar si la señal `error()` del recurso está completada y luego mostrar una alerta:

```html
@if (geminiService.contentResource.error()) { <div class="bg-red-100 text-red-800 rounded my-4 p-4 "> Gemini Error </div> }
```

Si la clave de API no es válida, el usuario ha alcanzado el límite de cuota de uso o la red falla, el recurso captura el error y se mostrará la alerta, como se ve aquí:

*(Figura 5.7: Estado de error)*

Finalmente, renderizamos la imagen solo si está disponible:

```html
<div class="ml-96"> @if (geminiService.contentResource.error()?.message) { <div class="bg-red-100 text-red-800 rounded my-4 p-4"> Gemini Error </div> } @if (geminiService.contentResource.isLoading()) { <div class="text-center">Loading...</div> } @let image = geminiService.contentResource.value(); @if (image) { <img [src]="image" alt="Photo" width="100%">< } </div>
```

En aras de la brevedad en este ejemplo, mostramos un mensaje de error genérico. Sin embargo, en un entorno de producción, se recomienda encarecidamente proporcionar retroalimentación específica según el escenario de fallo, como cuotas excedidas, errores 404 o prompts no válidos. Detallamos exactamente cómo implementar esta lógica de análisis de errores en el capítulo anterior; puede aplicar ese mismo patrón aquí para mejorar significativamente la experiencia del usuario.

Ahora nuestro generador de imágenes funciona. Puede escribir un prompt, hacer clic en el botón GENERATE IMAGE y la imagen se generará.

*(Figura 5.8: Generación de una imagen)*

Obviamente, para generar imágenes con Nano Banana u otros modelos, podríamos utilizar las numerosas herramientas disponibles en línea. Sin embargo, el proceso de generación de imágenes a través de API ahora se puede integrar fácilmente en sitios web y aplicaciones.

De hecho, a continuación veremos algunos ejemplos más útiles en contextos del mundo real aprovechando las capacidades multimodales de Gemini. Comenzaremos viendo el envío de un prompt de texto con una sola imagen antes de pasar a trabajar con múltiples imágenes.

#### Edición de imágenes existentes

En esta sección, crearemos un prompt multimodal enviando un texto y una imagen. De esta manera, el usuario podrá seleccionar una imagen de su ordenador y solicitar cambios. Sin embargo, actualmente solo gestionamos una cadena de texto como prompt para la API de Gemini. Por lo tanto, tenemos que actualizar `GeminiImageService` para que acepte tanto texto como una imagen.

Primero, debemos actualizar nuestras definiciones de estado y tipos para admitir tanto texto como imágenes, añadiendo una nueva propiedad `image` para almacenar la imagen seleccionada como una cadena Base64. En `images.ts`, añadimos una propiedad `image` al `initialState`:

```typescript
const initialState = { text: '', image: '' }
```

La nueva propiedad `image` se completará cuando más adelante actualicemos nuestra interfaz de usuario en la plantilla HTML añadiendo el componente `app-upload-file` (que creamos en el capítulo anterior) al formulario. Este componente permitirá a los usuarios seleccionar una imagen de su ordenador.

El `GeminiImageService` necesita conocer esta nueva estructura de datos, un objeto con las propiedades `text` e `image`, por lo que también actualizamos el tipo `Prompt`, añadiendo la propiedad `image` que falta tipada como una cadena:

```typescript
export type Prompt = { text: string, image: string }
```

El SDK de Google AI espera un formato específico para las solicitudes multimodales. En lugar de pasar una sola cadena, ahora pasamos un array que contiene tanto el texto como los datos de la imagen:

```typescript
const prompt = [ params.text, { inlineData: { mimeType: "image/png", data: params.image.split(',')[1] } } ]
```

En la función `loader` de `contentResource`, construimos un prompt multimodal como un array:

- **Texto**: El primer elemento del array es simplemente la cadena del prompt del usuario.
- **Inline Data**: El segundo elemento es un objeto que contiene los metadatos de la imagen. Al enviar imágenes como `inlineData`, Gemini requiere la cadena Base64 sin procesar. La mayoría de los lectores de archivos del navegador devuelven una cadena que comienza con una cabecera como `data:image/png;base64,`. Si no utiliza `.split(',')[1]` para eliminar esa cabecera, la API devolverá un error porque no reconocerá el formato del archivo.

En esta etapa, es importante tener en cuenta que la implementación actual espera que la propiedad `image` esté presente. Si intenta ejecutar este código sin seleccionar un archivo, es probable que el SDK devuelva un error porque espera una cadena de datos válida para procesar. Por ahora, asegúrese de proporcionar siempre una imagen durante sus pruebas. No se preocupe, implementaremos una lógica de manejo "opcional" mucho más robusta más adelante en este capítulo cuando actualicemos el servicio para admitir selecciones de múltiples imágenes.

Luego pasamos este array de prompt recién construido a la propiedad `contents` del método `generateContent`:

```typescript
const response = await ai.models.generateContent({ model: 'gemini-3-pro-image-preview', contents: prompt, // <== Now an array of [text, image] config: { abortSignal }, });
```

Ahora que el servicio gestiona un prompt multimodal —un texto y una imagen— podemos actualizar la plantilla HTML del componente `images.html` añadiendo el componente `app-upload-file` que creamos en el capítulo anterior, el cual utilizamos para seleccionar y analizar archivos de diferentes tipos. Esta vez, debemos usarlo en su lugar para permitir la selección exclusiva de imágenes:

```html
<form (submit)="generate($event)"> <textarea [formField]="form.text" placeholder="Generate an image of..." ></textarea> <app-upload-file [formField]="form.image" accept="image/*" /> ... </form> <pre>{{ data() | json }}</pre>
```

En el fragmento anterior, puede ver cómo se añadió el componente `app-upload-file` a la plantilla `images.html`. También hemos utilizado la propiedad de entrada `accept` para limitar la selección de archivos únicamente a imágenes.

Este momento ilustra a la perfección la filosofía central de los frameworks frontend modernos. No estamos simplemente copiando código; estamos componiendo nuestra aplicación utilizando bloques de construcción establecidos. Al reutilizar un componente (`app-upload-file`), garantizamos la coherencia en toda la aplicación (la interfaz de usuario tiene el mismo aspecto y se comporta igual en todas partes) y mejoramos la mantenibilidad (si corregimos un error en el cargador, se corrige en todas partes). En un sistema bien diseñado, las funcionalidades complejas son simplemente un ensamblaje de unidades más pequeñas, probadas y reutilizables.

Para utilizar el componente `app-upload-file`, finalmente necesitamos importar la clase `UploadFile` entre las importaciones del componente `app-images`. Además, también observará el nuevo `initialState`, que ahora contiene la propiedad `image`:

```typescript
import { UploadFile } from '../../shared/upload-file'; // <== // ... const initialState = { text: '', image: '' } // <== @Component({ selector: 'app-images', imports: [FormField, UploadFile, JsonPipe], // <== templateUrl: './images.html', styleUrl: './images.css', })
```

El `JsonPipe` es solo para fines de depuración para mostrar el contenido del formulario mientras el usuario escribe. Puede eliminarlo en producción.

Ahora puede echar un vistazo al código completo de `GeminiImageService` con todas las nuevas características introducidas hasta ahora:

```typescript
import { Injectable, resource, signal } from '@angular/core'; import { GoogleGenAI } from '@google/genai'; export type Prompt = { text: string, image: string } // <== const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" }); @Injectable({ providedIn: 'root' }) export class GeminiImageService { prompt = signal<Prompt>({ text: '', image: '' }); // <== setPrompt(data: Prompt) { this.prompt.set(data) } contentResource = resource<string | undefined, Prompt>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params.text) return undefined const prompt = [ // <== params.text, { inlineData: { mimeType: "image/png", data: params.image.split(',')[1] } } ]; const response = await ai.models.generateContent({ model: 'gemini-3-pro-image-preview', contents: prompt, // <== config: { abortSignal }, }); return `data:image/png;base64,${response.data}`; }, }); }
```

En resumen, cada vez que la UI invoca el método `setPrompt`, se ejecuta la función cargadora de `contentResource`, se invoca la API de Gemini pasando tanto el texto del prompt como la imagen, y la salida devuelve la imagen recién generada.

Para ilustrar lo que hemos hecho, en la siguiente imagen puede ver cómo seleccioné una fotografía mía desde mi ordenador (a la izquierda) y le pedí al LLM que creara una versión manga de ella (a la derecha):

*(Figura 5.9: Edición de una imagen)*

Como otro ejemplo, podemos cargar el plano 2D de una casa y hacer que cree un renderizado 3D con este simple prompt: *Create a 3D image of this room*. Aquí puede ver la imagen inicial a la izquierda y la imagen generada a la derecha:

*(Figura 5.10: De 2D a 3D)*

O imagine que tiene un CMS donde carga los productos de su tienda electrónica. Automáticamente, podríamos crear todas las variaciones de color de una camisa sin tener que tomar manualmente todas las fotografías. Por ejemplo, podemos subir la foto de una persona y pedirle a Gemini que cree la nueva foto con un prompt simple: *Replace the shirt with a white one*:

*(Figura 5.11: Creación de variaciones de producto)*

En un sitio o aplicación real, por supuesto, el usuario no utilizaría el panel de control que creamos. Como desarrollador, integrará la API de Gemini directamente en el proyecto para que el usuario simplemente haga clic en un botón sin escribir un prompt, y este generará automáticamente las imágenes entre bastidores y mostrará el resultado final al usuario.

#### Trabajo con múltiples imágenes y un form array

Llegados a este punto, nuestra implementación actual funciona para una sola imagen, pero ¿qué pasa si queremos combinar múltiples referencias de imagen? Es hora de ampliar los límites de la creatividad permitiendo que Gemini sintetice una nueva escena basada en múltiples imágenes de referencia. Aquí es donde pasamos de "editar una imagen" a "componer una escena".

Para hacer esto, aprovechamos los arrays de formularios de señales (*signal form arrays*) de Angular para obtener una interfaz de usuario dinámica y asociamos esas entradas a una solicitud multimodal compleja. En Angular, los formularios complejos se construyen componiendo unidades más pequeñas: controles, grupos y arrays. De hecho, el framework ofrece APIs y patrones para dividir el formulario en pequeños "grupos de formulario" (*form groups*) para gestionar un conjunto fijo de campos con nombre (como un objeto).

Cada grupo de formulario funciona como un formulario normal y gestiona de forma independiente la validación, los errores, el estado del formulario, etc.

Sin embargo, cuando necesitamos gestionar una lista dinámica de elementos, recurrimos al "array de formulario" (*form array*), que es un array de grupos de formularios. Piense en un array de formulario como el equivalente reactivo de un array estándar de JavaScript. A diferencia de una simple lista de datos, un array de formulario rastrea el ciclo de vida y el estado de validación de la colección en su conjunto. Si un solo control dentro del array no es válido, todo el array se marca como no válido.

En los Formularios Reactivos tradicionales, una de las técnicas de formularios de Angular más utilizadas durante muchos años, gestionar una lista dinámica de grupos de formularios requería una clase especializada llamada `FormArray`. Tenía que llamar manualmente a métodos como `.push()` o `.removeAt()` para añadir o eliminar controles y mantener la interfaz de usuario sincronizada.

Con los formularios de señales, el enfoque es mucho más simple. No necesitamos una clase contenedora. En su lugar, simplemente definimos un array en nuestro `initialState`. El formulario reconoce automáticamente el array y asigna cada elemento a un grupo anidado de controles.

Ahora, analizando nuestro código, cuando los usuarios necesitan proporcionar un número arbitrario de imágenes, una estructura de formulario estática no será suficiente. En su lugar, inicializamos nuestro estado con un array `images` vacío (de cadenas), de la siguiente manera:

```typescript
const initialState = { text: '', images: [] as { image: string }[] // <== cast as array of strings }
```

Aunque no es estrictamente necesario, puede definir alternativamente un tipo formal para mayor claridad y reutilización. Si bien el moldeo en línea (*inline casting*) es rápido, un tipo dedicado como `ImageFormState` proporciona un autocompletado superior y garantiza estructuras de datos coherentes en toda su aplicación:

```typescript
type ImageFormState = { text: string; images: { image: string }[]; } const initialState: ImageFormState = { text: '', images: [] }
```

Tras inicializar el estado, ahora necesitamos algunas formas de añadir o eliminar imágenes del array. En la clase del componente, podemos añadir métodos para manipular este array, y al utilizar el método `update` en la señal, Angular gestiona la reactividad de forma eficiente. Por lo tanto, añadamos dos nuevos métodos a la clase del componente para añadir y eliminar imágenes del array:

```typescript
addImage(): void { const images = this.form.images(); images.value.update((img) => [...img, { image: '' }]); } removeImage(indexToRemove: number) { const images = this.form.images(); images.value.update( (img) => img.filter((p, index) => index !== indexToRemove) ); }
```

Entrando en más detalle:

- `addImage()`: Añade un nuevo objeto vacío al array. Tan pronto como actualizamos la interfaz de usuario para manejar un array de cargadores, este método activa instantáneamente la aparición de un nuevo cargador de archivos en la UI.
- `removeImage()`: Filtra el array por índice para eliminar una imagen de referencia específica por su posición (`indexToRemove`).

Ahora necesitamos actualizar `GeminiImageService` para manejar un array de imágenes. Para ello, actualicemos el tipo `Prompt`:

```typescript
export type Prompt = { text: string, images: { image: string }[] // <== }
```

De esta forma, desde la UI, ahora podemos pasar un array de cadenas, una por cada imagen que seleccionamos del ordenador. En el siguiente script, vemos cómo debemos actualizar la función `contentResource` para recuperar el array de imágenes del prompt utilizando `params.images` y convertirlas en un array de objetos `inlineData`:

```typescript
contentResource = resource<string | undefined, Prompt>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params.text) return undefined // 1. Convert images into an array of inlineData objects const images = params.images.map((img) => ({ inlineData: { mimeType: "image/png", data: img.image.split(',')[1] } })); // 2. Create the prompt // By using the spread operator (`...images`), we dynamically // inject as many image parts as the user has uploaded // into the final payload sent to generateContent. const prompt = [ params.text, ...images ]; // 3. Pass the prompt to Gemini const response = await ai.models.generateContent({ model: 'gemini-3-pro-image-preview', contents: prompt, config: { abortSignal }, }); // 4. Output (the image) return `data:image/png;base64,${response.data}`; }, });
```

Esta lógica de cargador actualizada gestiona la transformación de nuestros datos "Multimodales":

- **Conversión de imágenes**: Primero, iteramos sobre las imágenes subidas por el usuario. El SDK de Gemini requiere que los datos de las imágenes estén formateados como objetos `inlineData`. Tenga en cuenta que utilizamos `.split(',')[1]` para eliminar el prefijo `data:image/png;base64,` de la cadena de origen, ya que la API espera solo los bytes Base64 sin procesar.
- **Construcción de la carga útil**: Este es el núcleo de la implementación multimodal. Creamos un único array de prompt que combina la instrucción de texto del usuario con los objetos de imagen formateados. Al utilizar el operador de propagación de JavaScript (`...images`), inyectamos dinámicamente cada imagen en la solicitud, independientemente de si el usuario subió un archivo o cinco.

Llegados a este punto, hemos gestionado la lógica del array de imágenes en la clase del componente y en el servicio. Sin embargo, todavía tenemos que crear la interfaz de usuario para poder seleccionar realmente múltiples archivos de nuestro ordenador. La versión actual del modelo Gemini 3 Pro Image Preview le permite mezclar hasta 14 imágenes de referencia. Estas 14 imágenes pueden incluir lo siguiente: hasta 6 imágenes de objetos con alta fidelidad para incluir en la imagen final, y hasta 5 imágenes de humanos para mantener la coherencia del personaje. Consulte la documentación para ver si los modelos más nuevos tienen limitaciones diferentes: [https://ai.google.dev/gemini-api](https://ai.google.dev/gemini-api).

Dado que hemos preparado el formulario para manejar un array de imágenes, lo que debemos hacer ahora es simplemente iterar sobre este array con un bloque `@for` y mostrar un array de componentes cargadores:

```html
@for(img of form.images; track img) { <app-upload-file [formField]="img.image" accept="image/*" /> }
```

Luego queremos mejorar nuestra interfaz de usuario un poco más, para que muestre el componente cargador inicialmente, pero cuando se seleccione una imagen, muestre su vista previa y un botón REMOVE para eliminarla si ya no es necesaria:

```html
<form (submit)="generate($event)"> ... @for(img of form.images; track img) { <div class="my-3"> @if (img.image().value()) { <div class="flex gap-3 justify-between items-center"> <img [src]="img.image().value()" alt="preview" class="h-24 rounded border"> <button type="button" (click)="removeImage($index)" class="text-red-500 cursor-pointer text-center" > Remove </button> </div> } @else { <app-upload-file [formField]="img.image" accept="image/*"/> } </div> } <button class="secondary" type="button" (click)="addImage()" >Add image</button> ... </form>
```

Aquí, el HTML utiliza el bloque `@for` para iterar sobre el array del formulario, pero también podemos proporcionar una interfaz de usuario de dos estados para cada elemento de la lista:

- **Estado vacío**: Muestra el componente `app-upload-file` para permitir al usuario elegir una imagen.
- **Estado de vista previa**: Muestra una miniatura de la imagen junto con un botón Remove para dar al usuario control total sobre sus referencias.

Además, justo debajo del formulario, insertamos un botón ADD IMAGE para insertar un nuevo elemento en el array, y luego aparece un nuevo componente `UploadFile`.

Para probar la aplicación, ahora podemos intentar combinar dos imágenes en una:

1. Escriba un prompt, por ejemplo:
   ```text
   A realistic action figure inside a collector's window box packaging. The figure should have the face of the man in the attached image, dressed in professional snowboard gear and holding a snowboard. On the box, print the name 'Fabio Biondi' in bold letters, with the subtitle 'Winter Version' below it. The image should be in a high-quality toy photography style and appear in landscape.
   ```
2. Haga clic en el botón ADD IMAGE y seleccione la fotografía de una persona.
3. Haga clic en ADD IMAGE nuevamente y seleccione una tabla de snowboard, un objeto u otra cosa.
4. Haga clic en GENERATE IMAGE.

El resultado se puede ver aquí:

*(Figura 5.12: Combinar imágenes)*

Al subir una foto de una cara y una foto de una tabla de snowboard, y luego proporcionar un prompt descriptivo sobre una "figura de acción en una caja de coleccionista", Gemini realiza una "transferencia de estilo" y una "composición". Toma la identidad de la Imagen A, el objeto de la Imagen B y el contexto (la caja de juguetes) del texto para crear una salida única, cohesiva y de alta calidad.

Volviendo al ejemplo de comercio electrónico que mencionamos en la sección anterior, otra posibilidad es permitir a los usuarios introducir su foto y seleccionar un producto de la tienda para que puedan probárselo.

En el panel de control, puede seleccionar y combinar dos imágenes de su ordenador, una de una persona y la otra de un objeto, como una gorra, una camiseta o unas gafas. Luego podría crear un prompt multimodal pasando dos imágenes y el siguiente texto a la API de Gemini: *Edit the image to make the girl wear glasses*:

*(Figura 5.13: Combinar múltiples imágenes)*

En un sitio de comercio electrónico real, el usuario podría subir fácilmente su foto y probarse el producto que está viendo actualmente en el sitio, sin necesidad de escribir manualmente el prompt. En su lugar, eso sería gestionado directamente por la aplicación, que tomaría las dos fotos (persona y producto) y enviaría una solicitud a Gemini para generar la nueva imagen, pasando un prompt específico decidido por nosotros los desarrolladores.

#### Configuración de opciones de imagen

Gemini normalmente decide la resolución o el formato de la imagen (horizontal o vertical) en función del prompt o de sus decisiones internas, y a menudo esta vía es más que suficiente para satisfacer las solicitudes más comunes. Pero ¿qué pasa si queremos estar seguros de que la imagen generada sea específicamente en formato vertical u horizontal? ¿O tener más control sobre la resolución?

Podemos solicitarlo directamente en el prompt, tal como hice al final del anterior: "Create a landscape picture". La mayoría de las veces, esto funcionará. Pero para un mayor control, puede definir algunas propiedades directamente en la configuración del método `generateContent`.

Si bien la configuración predeterminada es excelente para pruebas, una aplicación profesional a menudo requiere dimensiones específicas o mayor calidad para su uso en producción. El SDK de Gemini nos permite pasar un objeto `imageConfig` dentro de nuestra configuración de solicitud, de la siguiente manera:

```typescript
const response = await ai.models.generateContent({ model: 'gemini-3-pro-image-preview', contents: prompt, config: { abortSignal, imageConfig: { aspectRatio: "1:1", imageSize: "4K" } }, });
```

Dependiendo de su interfaz de usuario, ya sea una aplicación móvil o un panel de escritorio, es posible que desee diferentes proporciones (`aspectRatio`):

- `1:1`: Perfecto para fotos de perfil o cuadros de redes sociales.
- `16:9`: Ideal para paisajes cinematográficos o banners principales.
- `9:16`: Ideal para formato vertical.
- `3:4`: Ideal para fotografía de estilo retrato.

No todos los formatos están disponibles y a menudo se añaden o modifican según el modelo utilizado, por lo que recomiendo consultar la documentación de la API de Gemini para mantenerse al día.

También podemos definir la resolución de la imagen. Al establecer `imageSize` en `4K`, le indica al modelo que maximice el detalle y la densidad de píxeles de la salida generada. Esto es particularmente útil para el ejemplo de la figura de acción que construimos anteriormente, donde leer el texto en la caja requiere una gran claridad.

Para recapitular, en este punto hemos construido con éxito un sofisticado puente de IA, incluyendo las siguientes capas:

- **Capa de UI**: Usamos formularios de señales de Angular para capturar texto y múltiples archivos de imagen de forma reactiva.
- **Capa de Estado**: Utilizamos la API Resource de Angular para gestionar el ciclo de vida de nuestras llamadas asíncronas de IA, incluida la cancelación automática.
- **Capa de IA**: Dominamos los prompts multimodales, combinando varias imágenes de referencia en un único resultado sintetizado de alta calidad.

Sin embargo, antes de terminar, quiero añadir un cuarto punto:

- **Capa de Servicio**: Implementar un proveedor funcional para mantener nuestra configuración de API flexible y limpia.

Hagamos esto en la siguiente sección.

---

### Sección 4: Entornos y Proveedores Funcionales

Codificar secretos directamente en el código es un "mal olor de código" (*code smell*) que dificulta el mantenimiento e imposibilita la seguridad. En esta sección, nos alejamos de codificar información sensible directamente dentro de nuestros servicios. Adoptaremos una arquitectura profesional combinando los entornos de Angular para gestionar la configuración y los proveedores funcionales para gestionar la inicialización. Este enfoque dual es esencial para el desarrollo moderno, asegurando que su aplicación no solo sea segura y flexible en las diferentes etapas de desarrollo, sino también modular y desacoplada, facilitando su prueba y escalabilidad.

#### Entornos

Los entornos de Angular le permiten centralizar detalles de configuración críticos, como claves de API, endpoints de backend y banderas de funciones (*feature flags*), en una sola ubicación. En tiempo de compilación, Angular puede intercambiar automáticamente los archivos de configuración según su objetivo (por ejemplo, desarrollo frente a producción), asegurando que los ajustes correctos lleguen siempre a las manos adecuadas.

Piense en los entornos como una bóveda de configuración consciente del contexto para su aplicación. En un flujo de trabajo profesional, su aplicación se comporta de manera diferente según dónde se esté ejecutando. Por ejemplo, su máquina de desarrollo local podría usar una clave de API de "pruebas" (*sandbox*) y apuntar a una base de datos local, mientras que su sitio de producción en vivo requiere claves de seguridad estrictas y endpoints de servidor de alto rendimiento.

En esta sección, utilizamos los archivos de entorno de Angular como una forma de suministrar valores de configuración. En aplicaciones del mundo real, estos valores también pueden provenir de la configuración del lado del servidor u otras fuentes seguras.

Las versiones modernas de Angular le permiten crear entornos utilizando la CLI de Angular:

```bash
npx ng generate environments
```

Este comando genera una nueva carpeta llamada `environments` que contiene dos archivos:

*(Figura 5.14: Comando generate environments)*

Los dos archivos son:

- `environment.ts`: Utilizado para compilaciones de producción.
- `environment.development.ts`: Utilizado para desarrollo local.

Ahora que la estructura está en su lugar, debemos completarla. Para que este sistema funcione, tenemos que definir la misma estructura de objeto de configuración en ambos archivos.

Por ejemplo, definiremos una propiedad `apiKey` tanto en `environment.development.ts` como en `environment.ts`, pero les asignaremos valores diferentes. Podríamos usar una clave gratuita de 'sandbox' para el desarrollo local y una clave de pago de 'producción' para el sitio en vivo. Esta configuración permite que Angular intercambie sin problemas las credenciales subyacentes durante el proceso de compilación sin que tengamos que tocar la lógica del componente.

Para el propósito del libro, podemos usar la misma clave de API en desarrollo y producción, por lo que podemos copiar el siguiente código en ambos archivos, `environment.ts` y `environment.development.ts`:

```typescript
export const environment = { apiKey: 'YOUR_API_KEY' };
```

Ahora podemos importar el objeto `environment` en los archivos donde necesitamos usar la clave de API (por ejemplo, un componente o un servicio). Es muy importante que la importación se realice estrictamente mediante la ruta genérica `../../environments/environment.ts`. Si codifica el archivo de desarrollo directamente, su aplicación nunca cambiará al modo de producción cuando la despliegue.

Quizás se pregunte: "Si importo el archivo genérico, ¿cómo sabe Angular cuándo usar las variables de desarrollo o de producción?" La magia reside en el archivo de configuración `angular.json`, disponible en la raíz del proyecto. Bajo el objeto `build.configurations.development`, hay un array `fileReplacements`. Esto le indica a la CLI de Angular que reemplace físicamente el contenido de un archivo con otro cuando la aplicación se ejecuta en modo de desarrollo.

Para garantizar que Angular utilice la configuración correcta para diferentes escenarios, debemos indicarle a la CLI qué archivo intercambiar durante el proceso de compilación. Si bien queremos utilizar la configuración de desarrollo de forma predeterminada, configuramos una estrategia de reemplazo de archivos para nuestras compilaciones de producción.

En su archivo `angular.json`, localice la sección `configurations`. Verá cómo se le indica a Angular que reemplace el archivo de entorno genérico por el específico de producción cuando ejecuta una compilación:

```json
development: { "fileReplacements": [ { "replace": "src/environments/environment.ts", "with": "src/environments/environment.development.ts" } ] }
```

Por lo tanto, cuando crea una compilación ejecutando `npm run build` (modo de producción), utilizará la importación que realmente usamos en nuestro código, que es `environment.ts`. Cuando ejecuta `npm start` (modo de desarrollo), Angular utiliza la configuración de desarrollo, intercambiando efectivamente `environment.development.ts`.

Finalmente, podemos abrir nuestro `GeminiImageService` y reemplazar la cadena literal con nuestra clave de API por la referencia a nuestra variable de entorno:

```typescript
import { environment } from '../../environments/environment'; // ... const ai = new GoogleGenAI({ apiKey: environment.apiKey });
```

Aunque estemos utilizando archivos de entorno, Angular es un framework del lado del cliente. Durante el proceso de compilación, el contenido del archivo `environment.ts` se compila en los paquetes JavaScript enviados al navegador del usuario.

Cualquiera que visite su sitio puede simplemente hacer clic en Ver código fuente o consultar la pestaña Red (*Network*) para encontrar su clave de API. Una vez que la tengan, pueden usar su cuota de Gemini y potencialmente incurrir en costes en su cuenta de Google Cloud.

Esto no supone un problema si la aplicación se crea para proyectos pequeños e internos utilizados únicamente por personal de confianza. Sin embargo, puede convertirse en un gran riesgo si nuestra clave de API se hace pública para los usuarios de un sitio.

Si desea asegurarse de que la clave de API no sea visible para nadie, debe llamar a Gemini a través de un proxy del lado del servidor (como backends de Node.js o Java o una Firebase Cloud Function). De esta forma, la clave de API permanece oculta en su servidor y el cliente solo se comunica con su endpoint seguro.

¡Pero no se preocupe, porque le mostraremos algunas estrategias en los siguientes capítulos!

Con nuestros archivos de entorno ahora configurados, tenemos un hogar centralizado para nuestras claves de API. Hemos resuelto el problema de dónde almacenar los datos, pero aún debemos resolver cómo acceder a ellos.

Simplemente importar `environment.ts` directamente en nuestros servicios funciona la mayor parte del tiempo, pero crea una dependencia rígida que dificulta las pruebas y la creación de bibliotecas. Para desacoplar nuestra configuración de nuestra lógica y lograr una verdadera limpieza arquitectónica, combinaremos nuestros nuevos entornos con un potente patrón de Angular: los proveedores funcionales.

#### Proveedores funcionales

Ahora avanzamos hacia una arquitectura más modular y profesional mediante la creación de un proveedor funcional (*functional provider*). Este patrón es el estándar de oro para las aplicaciones modernas de Angular, permitiéndonos configurar servicios globales en el nivel raíz.

En el desarrollo moderno de Angular (v15+), el framework ha cambiado hacia APIs funcionales. Del mismo modo que usamos `provideRouter` o `provideHttpClient`, crear nuestra propia función `provideGemini` es una forma profesional de gestionar configuraciones globales:

- **Desacoplamiento y escalabilidad**: Al utilizar un proveedor funcional, separamos la creación de la instancia de `GoogleGenAI` de su uso. Nuestro `GeminiService` ya no necesita saber de dónde proviene la clave de API; simplemente le pide al sistema de inyección de dependencias, por ejemplo, una instancia de `GEMINI_AI`.
- **Listo para bibliotecas**: Si alguna vez decide empaquetar su lógica de IA en una biblioteca reutilizable de Angular, este es el patrón estándar. Permite que la aplicación consumidora configure su biblioteca en el nivel raíz (`app.config.ts`) mientras mantiene la lógica interna del servicio limpia y privada.

A continuación se muestra una guía paso a paso para mostrarle cómo la implementación de este patrón de proveedor desacopla su lógica de IA de su configuración.

##### Creación del token de inyección

Dado que `GoogleGenAI` es una clase externa, no podemos simplemente inyectarla utilizando el motor de DI de la misma manera que lo hacemos con los servicios estándar de Angular. En su lugar, utilizamos un `InjectionToken`.

Piense en un `InjectionToken` como una "clave de búsqueda" en un directorio masivo. En el mundo de JavaScript, donde los tipos se borran en tiempo de ejecución, el token proporciona una identidad única y permanente que el sistema de DI de Angular puede usar para localizar y entregar la instancia correcta del SDK a sus servicios o componentes.

Por lo tanto, cree un nuevo archivo `services/gemini.provider.ts` y añada el siguiente código justo debajo de las importaciones:

```typescript
import { InjectionToken } from '@angular/core'; import { GoogleGenAI } from '@google/generative-ai'; /** A unique token to provide the GoogleGenAI instance. This also allows us to swap the implementation or mock it during testing. */ export const GEMINI_AI = new InjectionToken('Google GenAI instance');
```

Al definir el token de inyección en un archivo compartido, creamos una única fuente de verdad para toda la aplicación.

##### Definición de la función proveedora

A continuación, creamos una función llamada `provideGemini`, que toma un objeto de configuración (que contiene nuestra clave de API) y devuelve `EnvironmentProviders`:

```typescript
import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core'; import { GoogleGenAI } from '@google/genai'; export const GEMINI_AI = new InjectionToken<GoogleGenAI>('Google GenAI instance'); // 1. The type for the configuration object export interface GeminiProvider { apiKey: string; } // 2. The provider definition export function provideGemini(config: GeminiProvider): EnvironmentProviders { return makeEnvironmentProviders([ { provide: GEMINI_AI, useFactory: () => new GoogleGenAI({ apiKey: config.apiKey }) } ]); }
```

Desglosemos la mecánica de esta función:

- Usamos `makeEnvironmentProviders` para envolver nuestra lógica, que es la forma estándar de exponer proveedores en aplicaciones modernas independientes de Angular.
- Dentro de la definición del proveedor, no podemos simplemente usar `useClass` porque `GoogleGenAI` es una biblioteca de terceros que requiere una clave de API en su constructor. El sistema de inyección de dependencias de Angular no sabe cómo suministrar esa clave automáticamente.
- En su lugar, utilizamos `useFactory`. Esto le dice a Angular: "No intentes crear esta clase tú mismo. En su lugar, ejecuta esta función específica para generar la instancia". Este enfoque de fábrica nos otorga un control total, lo que nos permite pasar manualmente la `apiKey` desde nuestro objeto de configuración al constructor de `GoogleGenAI` antes de entregar la instancia terminada de vuelta a Angular.

##### Registro en la raíz

Ahora pasamos a `app.config.ts`. Este es el punto de entrada global de su aplicación Angular. Al añadir nuestra nueva función `provideGemini` al array `providers`, hacemos que la instancia de Gemini esté disponible para cada componente y servicio en toda la aplicación:

```typescript
export const appConfig: ApplicationConfig = { providers: [ // ... other providers here provideGemini({ apiKey: 'YOUR API KEY' }) ] };
```

Debido a que diseñamos nuestro proveedor para que acepte un objeto de configuración, tenemos total flexibilidad sobre cómo pasamos la clave de API.

Si estuviera distribuyendo este código como una biblioteca pública, los desarrolladores podrían pasar sus claves manualmente como una cadena. Sin embargo, para nuestra aplicación, queremos aprovechar la arquitectura que acabamos de construir. Pasaremos la variable `environment.apiKey` directamente al proveedor:

```typescript
export const appConfig: ApplicationConfig = { providers: [ // ... other providers provideGemini({ apiKey: environment.apiKey }) ] };
```

Si nuestra clave de API es la misma tanto para desarrollo como para producción, podríamos insertarla directamente en el método `provideGemini`:

```typescript
provideGemini({ apiKey: 'YOUR_API_KEY' })
```

Sin embargo, la combinación de nuestro proveedor funcional personalizado, `provideGemini`, y las variables de entorno, tal como hicimos, proporciona una mayor flexibilidad.

Esta configuración asegura que Angular inyecte automáticamente la credencial correcta, intercambiando las claves (desarrollo o producción) según su objetivo de compilación, sin necesidad de que modifique el código.

##### Consumo limpio

La belleza del enfoque del proveedor funcional es que nuestros servicios ya no necesitan importar `environment.ts` ni codificar claves directamente. Simplemente solicitan el token.

De hecho, ahora podemos abrir `GeminiImageService` y eliminar la siguiente línea:

```typescript
// REMOVE // const ai = new GoogleGenAI({ apiKey: YOUR_API_KEY });
```

Y luego podemos inyectar nuestro nuevo token:

```typescript
export class GeminiImageService { ai = inject(GEMINI_AI); // <== //...
```

A continuación, en la propiedad `contentResource`, también debemos actualizar la referencia a la propiedad de `ai` a `this.ai`, ya que ahora es una propiedad de la clase:

```typescript
// BEFORE // const response = await ai.models.generateContent({ // AFTER const response = await this.ai.models.generateContent({
```

Eso es todo. Ahora la aplicación funcionará exactamente igual que antes, pero utilizando un enfoque moderno y robusto adecuado para aplicaciones empresariales.

Al utilizar un Proveedor Funcional personalizado, `provideGemini`, protege a sus desarrolladores de la complejidad de inicializar el SDK. Además, si Google cambia alguna vez la forma en que se instancia la clase `GoogleGenAI` (por ejemplo, añadiendo un nuevo parámetro de autenticación), solo tendrá que cambiarlo en un único archivo, el proveedor, en lugar de buscar en cada servicio de su proyecto.

Para finalizar, aquí puede ver el código fuente completo de `app.config.ts`:

```typescript
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core'; import { provideRouter } from '@angular/router'; import { environment } from '../environments/environment'; import { routes } from './app.routes'; import { provideGemini } from './services/gemini/gemini.provider'; export const appConfig: ApplicationConfig = { providers: [ provideBrowserGlobalErrorListeners(), provideRouter(routes), provideGemini({ apiKey: environment.apiKey }) ] };
```

Y a continuación se muestra el código fuente final de `GeminiImageService`:

```typescript
import { inject, Injectable, resource, signal } from '@angular/core'; import { GEMINI_AI } from './gemini.provider'; export type Prompt = { text: string, images: { base64: string }[] } @Injectable({ providedIn: 'root' }) export class GeminiImageService { ai = inject(GEMINI_AI); // <== prompt = signal<Prompt>({ text: '', images: [] }); setPrompt(data: Prompt) { this.prompt.set(data) } contentResource = resource<string | undefined, Prompt>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params.text) return undefined const images = params.images.map((image) => ({ inlineData: { mimeType: "image/png", data: image.base64.split(',')[1] } })); const prompt = [ params.text, ...images ]; // reference to the injection const response = await this.ai.models.generateContent({ model: 'gemini-3-pro-image-preview', contents: prompt, config: { abortSignal }, }); return `data:image/png;base64,${response.data}`; }, }); }
```

Al combinar los entornos de Angular con proveedores funcionales, hemos elevado nuestra aplicación desde un simple prototipo hasta una arquitectura de nivel profesional. Esta configuración garantiza que su integración de IA no solo sea segura y configurable, sino que también esté completamente desacoplada de la implementación subyacente, lo que facilita su mantenimiento y escalabilidad a medida que su proyecto crece.

Sin embargo, ir más allá del texto hacia el ámbito de las imágenes de alta resolución introduce un nuevo conjunto de obstáculos logísticos. Generar y procesar datos visuales requiere muchos más recursos y tiempo que la simple manipulación de cadenas, especialmente cuando se buscan resoluciones de primera calidad. Para construir una aplicación que siga siendo receptiva y financieramente sostenible, debemos pasar de una mentalidad de "priorizar funcionalidades" a una centrada en la optimización. Analicemos algunas estrategias críticas para equilibrar coste y rendimiento.

---

### Sección 5: Optimización para Escala y Rendimiento

Las imágenes son mucho más "caras" que el texto porque requieren que el modelo procese una enorme cantidad de datos contextuales simultáneamente. En el mundo de la IA de Gemini, dejamos de hablar de bytes y comenzamos a hablar de tokens.

Al utilizar los modelos Gemini 3 Pro Image Preview, cada imagen que envía como entrada se convierte en un coste fijo de 560 tokens (este valor puede cambiar en versiones futuras). Esto significa que enviar una sola imagen equivale aproximadamente a enviar unas pocas páginas de texto. Sin embargo, el verdadero cambio de costes se produce cuando el modelo genera una imagen para usted.

Mientras que la salida de texto tiene un precio estándar, la generación de imágenes es significativamente más cara, alcanzando a menudo los $120 por millón de tokens. Para poner esto en perspectiva, generar una imagen 4K de alta resolución consume aproximadamente 2.000 tokens por salida, lo que resulta en un coste de aproximadamente $0.24 por imagen. En contraste, una imagen estándar de 1K o 2K consume alrededor de 1.120 tokens, costando alrededor de $0.134.

Debido a que los modelos de IA como Gemini 3 Pro se publican a menudo en modos de "Vista previa" (*Preview*), sus precios, límites de velocidad y consumo de tokens están sujetos a cambios. Un modelo que actualmente está optimizado para la velocidad puede ver ajustados sus precios una vez que alcance una versión "Estable".

Antes de escalar su aplicación Angular a producción, debe adquirir el hábito de consultar la documentación oficial de Google Gemini para conocer las tarifas más actuales. Depender de cifras desactualizadas puede provocar sorpresas inesperadas en la facturación, especialmente cuando su aplicación comience a procesar miles de blobs 4K de alta fidelidad. Supervise siempre su uso a través de Google Cloud Console para asegurarse de que su flujo de trabajo de procesamiento de imágenes siga siendo tan rentable como de alto rendimiento.

A medida que pasamos de prompts de texto simples al procesamiento de medios de nivel profesional, las limitaciones de los formatos de datos web tradicionales se hacen evidentes. Elegir la forma correcta de representar nuestras imágenes es lo que separa un prototipo de una aplicación lista para producción. Esto nos lleva a una decisión arquitectónica crítica: elegir entre cadenas Base64 y blobs.

#### Cadena Base64 vs blob

Como se mencionó, hemos pasado de manejar pequeñas miniaturas de 200 KB a procesar imágenes 4K de alta resolución, vídeos de varios minutos y conjuntos de datos masivos. En este entorno de alta exigencia, la forma en que decidimos transportar los datos puede crear un cuello de botella de rendimiento masivo debido a un fenómeno conocido como la sobrecarga de Base64 (*base64 overhead*).

Esta sobrecarga se deriva de cómo funciona Base64: representa datos binarios utilizando solo 64 caracteres imprimibles para garantizar que se puedan enviar a través de protocolos basados en texto. Para lograr esto, el proceso de codificación reempaqueta cada 3 bytes de datos reales (24 bits) en 4 caracteres separados (6 bits cada uno). Debido a que básicamente está utilizando cuatro "contenedores" para llevar el peso de tres, el tamaño de su archivo crece exactamente un tercio.

Este aumento del 33% significa que una imagen de alta fidelidad de 10 MB se infla instantáneamente a una cadena de 13,3 MB. Esta sobrecarga no es solo una preocupación teórica; satura la memoria del navegador, infla los costes de salida en la nube y frecuentemente desencadena errores de "Payload Too Large" en las puertas de enlace de API.

Al pasar a los Blobs y a la API File, dejamos de tratar las imágenes como texto inflado y comenzamos a tratarlas como entidades binarias puras y eficientes, garantizando que nuestra aplicación Angular siga siendo eficiente incluso cuando maneje cargas útiles multimodales pesadas.

El siguiente código representa un cambio de alto rendimiento en la forma en que manejamos los prompts de IA multimodales, y representa solo una pequeña actualización del `GeminiImageService` que creamos anteriormente en este capítulo. En lugar de empujar datos de imagen pesados directamente a la solicitud, estamos implementando un patrón de dos etapas de "Subir y luego Referenciar" (*Upload then Reference*):

```typescript
contentResource = resource<string | undefined, Prompt>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params.text) return undefined; // Upload images as blobs const uploadedFiles = await Promise.all( params.images.map((img) => { const blob = this.base64ToBlob(img.image); const mimeType = blob.type; return this.ai.files.upload({ file: blob, config: { mimeType }, }); }), ); // Build prompt with uploaded file references const prompt = [ params.text, ...uploadedFiles.map((f) => ({ fileData: { mimeType: f.mimeType, fileUri: f.uri, }, })), ]; const response = await this.ai.models.generateContent({ // No changes from base64 version }) }, })
```

Desglosemos el código:

- Dentro de la función `map`, tomamos las cadenas Base64 sin procesar de nuestro estado y las pasamos a través de `base64ToBlob`. Esta función personalizada transforma el "texto disfrazado de imagen" nuevamente en su verdadera forma binaria. Al hacer esto, preparamos los datos para una subida de archivos estándar, que es mucho más ligera para la red.
- Utilizamos `Promise.all` para activar múltiples subidas simultáneamente y admitir prompts multimodales con múltiples imágenes.
- Llamamos a `this.ai.files.upload` para cada imagen. Esto permite que Gemini obtenga la imagen directamente de su propia nube interna cada vez que la referencia, haciendo que sus solicitudes reales a la API sean significativamente más rápidas y estables.
- Enviamos la imagen a un Almacenamiento de Archivos (*File Storage*) dedicado en lugar de enviarla al Modelo de Inferencia.
- La API procesa el Blob binario y recupera un objeto de metadatos que contiene un URI (un enlace permanente al archivo en la nube de la IA).

Una vez que los archivos están almacenados de forma segura en la nube, la forma en que construimos la solicitud final cambia por completo. En lugar de construir un array masivo que contenga megabytes de datos de imagen sin procesar, simplemente ensamblamos un array de prompt liviano que apunta a esas referencias alojadas en la nube, incluyendo:

- El texto del usuario.
- Una lista de objetos `fileData` que contienen únicamente el `mimeType` y el `fileUri`.

La carga útil que eventualmente enviamos a `generateContent` es ahora de solo unos pocos kilobytes de texto, independientemente de si las imágenes son de 1 MB o de 50 MB.

La función `base64ToBlob` elimina los metadatos basados en texto de una Data URL para decodificar la cadena Base64 subyacente en caracteres binarios sin procesar. La siguiente función empaqueta estos caracteres en un `Uint8Array` para crear un Blob nativo del navegador, reconstruyendo eficazmente un archivo real a partir de una cadena de texto:

```typescript
private base64ToBlob(base64: string): Blob { const [header, data] = base64.split(','); const mimeType = header.split(':')[1].split(';')[0]; const byteCharacters = atob(data); const byteArray = new Uint8Array(byteCharacters.length); for (let i = 0; i < byteCharacters.length; i++) { byteArray[i] = byteCharacters.charCodeAt(i); } return new Blob([byteArray], { type: mimeType }); }
```

Por tanto, si necesita enviar a Gemini muchas imágenes de alta resolución, la alternativa recién ilustrada es una excelente opción.

#### Manejo de imágenes en frontend vs backend

Al construir aplicaciones impulsadas por IA, una de las decisiones arquitectónicas más críticas es dónde debe ocurrir el "trabajo pesado" del procesamiento de imágenes. El manejo de imágenes en el frontend, como se ve en nuestro `GeminiImageService` de Angular, es ideal para experiencias interactivas en tiempo real en las que el usuario proporciona el contenido.

Al convertir imágenes a Blobs directamente en el navegador, minimiza la latencia y reduce la carga en sus propios servidores. Este enfoque es perfecto para interfaces de "estilo chat" en las que el usuario espera una respuesta inmediata y la aplicación actúa como un cliente ligero que orquesta el flujo entre los archivos locales del usuario y la API de Gemini.

Sin embargo, debe cambiar al manejo de imágenes en el backend cuando la seguridad, la persistencia o las transformaciones complejas son la prioridad. Si su aplicación requiere una validación rigurosa de imágenes, marcas de agua o almacenamiento permanente en una base de datos privada antes de que la IA siquiera la vea, un servicio de backend es esencial.

Centralizar estas tareas en el servidor le permite proteger sus claves de API de manera más efectiva (hablaremos sobre seguridad en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16)) e implementar estrategias de almacenamiento en caché sofisticadas que evitan que la misma imagen se procese (y se facture) varias veces.

En resumen: prefiera el frontend para la velocidad y los flujos de trabajo centrados en el usuario, pero apóyese en el backend para la seguridad de nivel empresarial y la gestión de datos a largo plazo.

#### Lista de verificación previa a la producción

Si bien hemos construido un panel de generación de imágenes funcional y de alto rendimiento, la transición de un laboratorio creativo a un entorno en vivo requiere una capa final de escrutinio. Utilice la siguiente lista de verificación para asegurarse de que su implementación esté lista para usuarios reales:

- **Seguridad y gestión de claves**: Asegúrese de que las claves de API se trasladen fuera del frontend y se ubiquen en un backend o proxy seguro (nuevamente, exploraremos la seguridad en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16)).
- **Validación de entradas**: Implemente comprobaciones estrictas de tamaño de archivo y tipo MIME en el componente `UploadFile` para evitar problemas de memoria y rechazos de la API.
- **Manejo eficiente de datos**: Evalúe el cambio de cadenas Base64 a blobs para el procesamiento de imágenes.
- **Frontend vs Backend**: Determine el entorno óptimo para el procesamiento de imágenes. Utilice el manejo en el frontend para interacciones en tiempo real centradas en el usuario y para minimizar la carga del servidor. Por el contrario, haga la transición al manejo en el backend cuando su flujo de trabajo requiera seguridad de nivel empresarial para las claves de API, almacenamiento persistente o transformaciones complejas del lado del servidor, como marcas de agua y almacenamiento en caché centralizado.
- **Protecciones de costes**: Configure cuotas de uso en Google Cloud Console para evitar facturaciones inesperadas, especialmente al generar contenido 4K de alta resolución.
- **Fallos elegantes**: Asegúrese de que la UI distinga entre diferentes tipos de errores (por ejemplo, "Error de red" frente a "Bloqueado por filtro de seguridad") para guiar al usuario eficazmente.
- **Limpieza de recursos**: Verifique que `abortSignal` se pase correctamente a todas las peticiones de IA para evitar procesos fantasma y tokens desperdiciados cuando los usuarios navegan hacia otra vista.

#### El arte iterativo del prompting

Por último, a medida que experimenta con el panel de control que hemos creado, es vital recordar que la IA generativa es un proceso, no una transacción única. Es raro que la primera imagen generada coincida perfectamente con su visión creativa. Lograr el resultado deseado, ya sea una variación de producto específica o un renderizado 3D complejo, requiere un bucle iterativo de pruebas y refinamiento. Si el resultado no es del todo correcto, trátelo como retroalimentación:

- **Ajuste el prompt**: Sea más descriptivo sobre la iluminación, el estilo o la perspectiva.
- **Actualice las referencias**: A veces, un ángulo diferente en las imágenes subidas puede proporcionar al modelo mejores "pistas" contextuales.
- **Refine los parámetros**: Experimente con diferentes relaciones de aspecto o configuraciones del modelo para ver cómo influyen en el resultado creativo.

Consulte siempre las secciones específicas sobre imágenes de la documentación de la API de Gemini ([https://ai.google.dev/gemini-api](https://ai.google.dev/gemini-api)). Estos recursos se actualizan frecuentemente con técnicas especializadas de ingeniería de prompts, proporcionando información valiosa sobre cómo estructurar sus descripciones para lograr la más alta fidelidad y precisión creativa con modelos como Nano Banana.

No se desanime por los "fallos" iniciales. Aprender a comunicarse con modelos como Nano Banana es una habilidad que mejora con la práctica.

El panel de control que ha construido está diseñado para ser su patio de recreo. Utilícelo para experimentar libremente y descubrir las combinaciones precisas de texto y datos visuales que dan vida a sus ideas.

---

### Sección 6: Resumen

En este capítulo, convertimos con éxito nuestro chat basado en texto en una suite creativa multimodal. Al combinar los formularios de señales de Angular con el modelo Nano Banana, construimos un espacio de trabajo capaz de interpretar tanto el texto como el contexto visual para generar recursos de alta fidelidad.

De manera crucial, consolidamos la arquitectura de la aplicación. Implementamos la API Resource para manejar los estados asíncronos con elegancia y utilizamos proveedores funcionales con entornos para desacoplar nuestra configuración. Esto asegura que nuestra aplicación no sea solo una demostración, sino una base escalable y lista para producción.

Ahora que dominamos las imágenes estáticas, es hora de poner las cosas en movimiento. En el próximo capítulo, presentaremos Google VEO, la tecnología de generación de vídeo líder de Google, y aprenderemos cómo transformar nuestros prompts estáticos en secuencias cinematográficas.

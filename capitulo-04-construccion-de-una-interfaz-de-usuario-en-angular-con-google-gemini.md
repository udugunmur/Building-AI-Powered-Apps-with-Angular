# Parte 2: Integración de la IA en Angular

## Capítulo 4: Creación de una Interfaz de Usuario en Angular con Google Gemini

En el capítulo anterior, exploramos las capacidades básicas de la API de Gemini utilizando scripts independientes de Node.js. Para hacer que nuestra aplicación sea accesible e interactiva, necesitamos un framework frontend moderno, robusto y escalable. Para ello, Angular encaja a la perfección.

Angular es un framework frontend, creado por Google, utilizado principalmente para construir aplicaciones cliente de página única (*Single Page Applications* o SPAs) utilizando HTML y TypeScript. Este framework de JavaScript prioriza la escalabilidad y la consistencia. Su arquitectura basada en componentes proporciona la estructura necesaria para mantener nuestro código organizado a medida que la aplicación crece, mientras que su integración nativa con TypeScript amplía la seguridad de tipos.

Más allá de la estructura, Angular ofrece una clara ventaja a través de su completo ecosistema. Al proporcionar herramientas esenciales listas para usar, como enrutamiento, formularios, un cliente HTTP e inyección de dependencias, elimina la necesidad de configuraciones fragmentadas y nos permite concentrarnos por completo en el desarrollo de funcionalidades.

En este capítulo, cerramos la brecha con la experimentación centrándonos en la construcción de una interfaz de usuario interactiva que permite a los usuarios comunicarse con la IA directamente desde el navegador. Paso a paso, evolucionaremos un prompt simple basado en texto hacia una experiencia completamente multimodal capaz de manejar imágenes y documentos, demostrando cómo la arquitectura de Angular se combina de forma natural con las capacidades de IA de Gemini.

Aprenderá a estructurar un proyecto Angular moderno desde cero, aprovechando los últimos avances arquitectónicos y las herramientas de vanguardia introducidas en Angular 21, incluido el nuevo manejo de formularios basado en señales (*signal-based forms*), el enfoque funcional para las comunicaciones HTTP y la sintaxis de plantillas mejorada.

Algunas características de este libro no están disponibles actualmente en versiones anteriores de Angular, por lo que le recomendamos crear un nuevo proyecto con la última versión disponible del framework.

En este capítulo, cubriremos los siguientes temas:

- Creación de un proyecto Angular moderno
- Uso de signal forms
- Inyección de dependencias en Angular
- Prompts multimodales

---

### Sección 1: Creación de un Proyecto Angular Moderno

Vamos a inicializar nuestro primer proyecto de Angular. Utilizaremos la CLI (Interfaz de Línea de Comandos) de Angular para estructurar nuestro espacio de trabajo. Esta herramienta automatiza la parte pesada de la configuración, permitiéndonos concentrarnos en escribir código de inmediato.

Existen varias formas de crear un proyecto:

El primer enfoque consiste en abrir el terminal e instalar la CLI globalmente:

```bash
npm install -g @angular/cli@latest
```

De esta forma, puede acceder al comando `ng` desde cualquier carpeta de su ordenador y crear un nuevo proyecto utilizando simplemente la siguiente sintaxis:

```bash
ng new [PROJECT_NAME]
```

El segundo enfoque es mi favorito y el que utilizaremos también en este capítulo. Para este enfoque, ejecute la CLI utilizando el comando `npx`:

```bash
npx -p @angular/cli@latest ng new angular-ai -S
```

Esta instrucción le dice a `npx` que descargue y ejecute temporalmente la última versión de la CLI de Angular sin instalarla globalmente en su máquina. Esto garantiza que estemos utilizando las herramientas más actualizadas disponibles. Veamos este comando en detalle:

- `npx -p @angular/cli@latest`: Descarga y ejecuta la última versión de la CLI de Angular. También puede especificar una versión usando `@x.x.x` en lugar de `latest`.
- `ng new`: Inicializa un nuevo espacio de trabajo de Angular.
- `angular-ai`: El nombre de nuestro proyecto (y el directorio resultante). Por supuesto, puede elegir el nombre que prefiera.
- `-S`: Este parámetro evita la creación de archivos de prueba (es decir, `filename.spec.ts`). Si bien omitir las pruebas simplifica nuestra exploración inicial, es importante destacar que las pruebas son un pilar fundamental del desarrollo profesional en Angular. Utilizamos el parámetro `-S` aquí estrictamente para agilizar el flujo de aprendizaje y centrarnos en los conceptos arquitectónicos del framework.

Una vez ejecutado este comando, la CLI le guiará a través de un asistente de configuración interactivo para personalizar el proyecto. Para los fines de este capítulo, realizaremos las siguientes selecciones específicas para alinearnos con nuestro stack moderno:

- **Formato de hoja de estilos (Stylesheet Format)**: Use las teclas de flecha para seleccionar **Tailwind CSS** y presione Enter para confirmar. Esto nos permite diseñar nuestra interfaz de usuario rápidamente utilizando clases de utilidad de Tailwind sin salir de nuestro HTML. En el momento de escribir este libro, la versión actual de Tailwind es la versión 4.

*(Figura 4.1: Selector de formato de hoja de estilos)*

- **Renderizado del lado del servidor (Server-Side Rendering - SSR)**: Seleccione **No**.
- **Herramientas de IA (AI Tooling)**: Seleccione la herramienta de IA que esté utilizando en su editor. Este paso crítico configura nuestro espacio de trabajo con directrices arquitectónicas y mejores prácticas optimizadas específicamente para LLMs. Al incrustar este contexto directamente en la estructura del proyecto, nos aseguramos de que su editor (es decir, Visual Studio Code, WebStorm, etc.) y los asistentes de código de IA, ya sean Gemini, ChatGPT, Cursor u otros, puedan analizar nuestro código base de manera más efectiva, lo que se traduce en sugerencias de mayor calidad y una generación de código más precisa. Como este libro se centra en Gemini, seleccione la opción `gemini`. No obstante, más allá de esto, puede seleccionar otra opción o no elegir ninguna.

*(Figura 4.2: Selector de herramienta de IA)*

Tras el proceso de instalación, podemos acceder a la carpeta del proyecto (`cd angular-ai`) y ejecutarlo mediante `npm start`. A continuación, se creará un servidor web, habitualmente en el puerto 4200, y podrá ver una vista previa de la aplicación predeterminada simplemente abriendo [http://localhost:4200](http://localhost:4200/) en su navegador:

*(Figura 4.3: Página predeterminada de Angular)*

Cada vez que realizamos un cambio en nuestro código fuente, la aplicación se actualiza automáticamente en el navegador.

A continuación, desarrollaremos una aplicación Angular diseñada para enviar prompts a través de una interfaz fácil de usar. Este proyecto servirá como un entorno de pruebas práctico para las características modernas de Angular, utilizando el enrutador y la navegación.

#### Enrutador

Las aplicaciones del mundo real rara vez existen en una sola página. Requieren vistas distintas, como paneles de control, configuraciones y páginas de inicio de sesión, entre las que los usuarios puedan navegar sin problemas. Mientras que algunos frameworks dependen de bibliotecas de terceros para gestionar esto, Angular proporciona un enrutador potente e integrado, diseñado para manejar escenarios de navegación complejos de forma nativa.

Debemos dar dos pasos para implementar el enrutador: generar los componentes visuales que representan nuestras páginas y luego configurar el enrutador para asociar URLs a esos componentes.

Primero, creemos nuestros componentes de página, `home` y `ask`, ejecutándolos desde el terminal en la carpeta raíz de su proyecto:

```bash
npx ng g c pages/home --export-default
npx ng g c pages/ask --export-default
```

Estos comandos estructuran los componentes dentro del directorio `/src`, que sirve como centro neurálgico para todo el código fuente de Angular.

Tras esta operación, se crean dos componentes dentro de la carpeta `pages`, `ask` y `home`, cada uno de los cuales representa una página de la aplicación:

- `home`: La página de bienvenida.
- `ask`: La página que desarrollaremos en este capítulo, donde crearemos el formulario para gestionar prompts multimodales, entradas, subida de archivos y consultas a las APIs de Gemini.

Cada componente contiene un archivo HTML para su plantilla, un archivo TypeScript para la lógica de negocio y un archivo CSS para cualquier estilo CSS personalizado:

*(Figura 4.4: Estructura de carpetas con componentes enrutados)*

Hemos organizado estos componentes bajo un directorio `pages` para reflejar claramente su función como puntos de entrada principales de la aplicación. Aunque las convenciones de nomenclatura varían y algunos desarrolladores prefieren etiquetas como `views`, `features` o `routes`, la elección es en gran medida una cuestión de preferencia del equipo. El objetivo crítico es mantener una estructura coherente que haga que la arquitectura de su aplicación sea intuitiva y fácil de navegar.

Habrá observado también que añadimos la opción `--export-default` al crear los componentes; esta es una conveniencia moderna que nos permite importar estos componentes de forma más limpia al configurar nuestras rutas, especialmente en comparación con versiones antiguas de Angular.

Ahora es el momento de configurar el enrutador en `app.routes.ts`, asociando una URL con un componente específico:

```typescript
import { Routes } from '@angular/router'; export const routes: Routes = [ { path: 'home', loadComponent: () => import('./pages/home/home') }, { path: 'ask', loadComponent: () => import('./pages/ask/ask') }, { path: '', pathMatch: 'full', redirectTo: 'home' } ];
```

Aquí, creamos dos nuevas rutas, `/home` y `/ask`, cada una de las cuales cargará su componente respectivo. La última línea gestiona el caso predeterminado: cuando el usuario navega a la ruta principal, es decir, `"/"`, será redirigido automáticamente a `/home`.

Observe que no estamos importando los componentes en la parte superior del archivo. En su lugar, utilizamos la propiedad `loadComponent` con una importación dinámica. Esto implementa la **carga diferida (lazy loading)**, un patrón de rendimiento crítico que garantiza que el código de estas páginas solo sea descargado por el navegador cuando el usuario realmente navega hacia ellas, manteniendo rápido el inicio inicial de nuestra aplicación.

#### Barra de navegación

Llegados a este punto, hemos definido con éxito nuestras rutas. Sin embargo, la configuración del enrutador es inútil si el usuario no tiene una forma de navegar entre páginas. Actualmente, nuestros usuarios tendrían que escribir manualmente las URLs en la barra del navegador para cambiar de vista:

- `http://localhost:4200/home`
- `http://localhost:4200/ask`
- `http://localhost:4200` (redirige automáticamente a home)

Para solucionar esto, construiremos un componente de barra de navegación global. Lo ubicaremos en una carpeta `/core`, una convención habitual para servicios y componentes que se utilizan una vez y persisten durante todo el ciclo de vida de la aplicación. Para ello, introduzca este comando:

```bash
npx ng g c core/navbar
```

El comando crea tres archivos:

- `navbar.html`: La plantilla HTML del componente.
- `navbar.ts`: La clase TypeScript donde normalmente añadimos la lógica del componente.
- `navbar.css`: Un archivo donde podemos añadir CSS local personalizado utilizado por la plantilla.

Ahora abra el archivo HTML recién creado y cree el diseño de la barra de navegación. Utilizaremos un diseño Flexbox, empleando las utilidades proporcionadas por Tailwind CSS para posicionar y alinear nuestros botones horizontalmente. De manera crucial, utilizamos la directiva `routerLink` en lugar de los atributos estándar `href`. Esto asegura que Angular gestione la navegación internamente sin desencadenar una recarga completa de la página, preservando nuestro rendimiento de "aplicación de página única":

```html
<div class="flex justify-center gap-3 border-b py-3 bg-slate-100 h-18"> <button routerLink="/home">Home</button> <button routerLink="/ask">Ask</button> </div>
```

En un sitio web tradicional de múltiples páginas, hacer clic en un enlace desencadena una recarga completa de la página: el navegador solicita un nuevo documento HTML al servidor, descarta el estado actual de JavaScript y reinicializa toda la página.

En una aplicación de página única (SPA), la navegación se gestiona íntegramente en el cliente: solo cambia la vista mientras la aplicación permanece cargada, lo que da lugar a una navegación más rápida, un estado preservado y una experiencia de usuario más fluida.

Aunque aparecen como atributos en su HTML, las **directivas** son en realidad clases de TypeScript que añaden comportamiento adicional a los elementos de sus aplicaciones. En este caso, la directiva `RouterLink` intercepta el evento de clic para evitar que el navegador recargue la página, permitiendo la navegación fluida típica de una SPA.

Dado que estamos utilizando la arquitectura moderna de componentes independientes (*standalone components*) de Angular, nuestro componente es autónomo. No conoce el enrutador automáticamente. Debemos importar explícitamente `RouterLink` en el array `imports` del componente para que esté disponible en la plantilla. Por tanto, debemos actualizar la lógica del componente importando la directiva `RouterLink`, de la siguiente manera:

```typescript
import { Component } from '@angular/core'; import { RouterLink } from '@angular/router'; // <== @Component({ selector: 'app-navbar', imports: [RouterLink], // <== templateUrl: './navbar.html', styleUrl: './navbar.css', }) export class Navbar { }
```

Con nuestra barra de navegación lista, necesitamos integrarla en el componente raíz de nuestra aplicación. Queremos que la barra de navegación permanezca fija en la parte superior, mientras que el contenido inferior cambie según la ruta actual.

Abra la plantilla principal de la aplicación. Suele estar disponible en la raíz de la carpeta `src`, llamada `app.html`. Por defecto, este archivo contiene contenido de marcador de posición proporcionado por la CLI de Angular; debe eliminar todo el código existente en este archivo antes de continuar.

Una vez despejado, añada el componente `<app-navbar>` en la parte superior de la plantilla HTML. Debajo de él, colocamos el componente `<router-outlet>`:

```html
<app-navbar /> <router-outlet />
```

El componente `<router-outlet>` actúa como un marcador de posición dinámico. Angular intercambiará el contenido de este elemento específico por el componente que coincida con la URL activa (por ejemplo, Home, Ask, etc.).

Por último, conecte todo en la lógica del componente raíz. Necesitamos importar tanto nuestro nuevo componente `Navbar` como el componente `RouterOutlet` proporcionado por el framework, para que puedan utilizarse en la plantilla del componente raíz, `app.html`:

```typescript
import { Component } from '@angular/core'; import { RouterOutlet } from '@angular/router'; // <== import { Navbar } from './core/navbar/navbar'; @Component({ selector: 'app-root', imports: [RouterOutlet, Navbar], // <== templateUrl: './app.html', styleUrl: './app.css' }) export class App {}
```

#### Estilos globales

Si bien Angular fomenta el aislamiento de componentes, aún necesitamos un lenguaje visual unificado para garantizar que nuestra aplicación tenga un aspecto coherente, especialmente para botones o campos de entrada que se utilizan varias veces en nuestras plantillas HTML.

Por lo tanto, en lugar de repetir la misma larga lista de clases de utilidad CSS en múltiples componentes, podemos abstraer estos patrones en clases CSS globales.

Modificaremos nuestra hoja de estilos principal, `styles.css`, para definir algunos componentes base utilizando la directiva `@layer` de Tailwind. Esto nos permite utilizar etiquetas HTML estándar (como `<button>`) mientras seguimos aprovechando el motor de utilidades de Tailwind:

```css
@import "tailwindcss"; @layer components { button { @apply px-8 py-2 transition-all duration-200 rounded-full disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed; } button.primary { @apply bg-sky-600 hover:bg-sky-700 text-white; } button.secondary { @apply bg-slate-200 hover:bg-slate-300; } textarea { @apply w-full p-3 border border-gray-300 rounded-lg resize-y min-h-[100px]; } .file-input { @apply file:px-8 file:py-2 file:rounded-full file:bg-slate-100; } } @layer utilities { .page { @apply mx-auto max-w-5xl my-6 px-3; } }
```

A continuación se presentan más detalles sobre el CSS recién creado:

- **Variantes de botones**: Definimos un aspecto base para todos los botones (redondeados, efectos de transición) y clases específicas `.primary` y `.secondary`.
- **El contenedor de página**: La utilidad `.page` centra el contenido de la página con un ancho máximo (`max-w-5xl`), asegurando que nuestra app se vea bien en pantallas grandes sin estirarse indefinidamente.
- **Área de texto (Text Area)**: Diseñamos este elemento, aunque se utilizará más adelante en el capítulo, con un borde, relleno (*padding*) y una altura mínima.
- **Entrada de archivo (File Input)**: Esta clase aprovecha el modificador de pseudoelemento `file:` para estilizar el botón *Elegir archivo*, tradicionalmente difícil de personalizar. Aplica un relleno consistente, una forma redondeada de píldora y un fondo de pizarra suave para asegurar que el selector de archivos coincida con la estética del resto de los botones de la aplicación.

Ahora podemos aplicar nuestra clase `primary` a los botones de la plantilla de la barra de navegación (`navbar.html`):

```html
<button class="primary" routerLink="/home">Home</button> <button class="primary" routerLink="/ask">Ask</button>
```

A continuación, actualizamos el archivo `app.html`, envolviendo el componente `router-outlet` con la nueva clase `page`:

```html
<app-navbar /> <div class="page"> <router-outlet /> </div>
```

En la siguiente imagen, puede ver la versión actual de la interfaz de usuario, con los dos botones de la barra de navegación y, justo debajo, la carga del componente Home asociado a la ruta `/home`:

*(Figura 4.5: NavBar y RouterOutlet en acción)*

Con el proyecto estructurado, el enrutamiento configurado y una estructura de navegación básica en su lugar, ahora tenemos una base de Angular sólida y moderna sobre la cual construir. La aplicación está organizada, estilizada y lista para evolucionar más allá de las páginas estáticas. En la siguiente sección, nos centraremos en capturar la entrada del usuario mediante la introducción de la API Signal Forms de Angular, un enfoque reactivo y con seguridad de tipos que nos permite modelar el estado del formulario como datos, manteniendo la interfaz de usuario y la lógica de la aplicación perfectamente sincronizadas.

---

### Sección 2: Uso de Signal Forms

Para comunicarnos con Gemini, necesitamos una forma de capturar las preguntas del usuario. Para lograrlo, utilizaremos la moderna API Signal Forms (`@angular/forms/signals`). Este enfoque nos permite vincular las entradas del formulario directamente a nuestras señales de datos, manteniendo sincronizada nuestra única fuente de verdad sin tener que suscribirnos manualmente a los cambios de valor.

En primer lugar, abramos el archivo TypeScript de la página donde queremos insertar el formulario, `pages/ask/ask.ts`, y copiemos el siguiente código, que muestra la creación de un formulario basado en señales simple para gestionar un campo de entrada, texto, y manejar su validación:

```typescript
import { Component, signal } from '@angular/core'; import { JsonPipe } from '@angular/common'; import { FormField, form, required } from '@angular/forms/signals'; const initialState = { text: '' }; @Component({ selector: 'app-ask', imports: [JsonPipe, FormField], templateUrl: './ask.html', styleUrl: './ask.css', }) export default class Ask { protected readonly data = signal(initialState); protected readonly form = form(this.data, (p) => { required(p.text, { message: 'Text is required' }) }); }
```

Aquí vemos lo concisos que son los formularios con señales.

Comenzamos utilizando una señal estándar (`data`) que contiene nuestro estado inicial. Luego pasamos esta señal a la función `form()` como primer argumento.

El segundo argumento de `form()` es una Fábrica de Esquemas (*Schema Factory*). En lugar de definir validadores en la clase o en el HTML, los definimos aquí en una retrollamada (*callback*) con seguridad de tipos. Aplicamos `required()` al campo de texto, asegurando que el usuario no pueda enviar un prompt vacío. También importamos el `JsonPipe` y la directiva `FormField` en la propiedad `imports` del decorador, ya que utilizaremos estas características en la plantilla HTML.

Tras definir la estructura del formulario, creemos la interfaz donde los usuarios escribirán sus prompts. Abra `ask.html`, la plantilla HTML de la página, y reemplace el código actual con lo siguiente para crear un formulario simple que contenga un área de texto y un botón para enviar el formulario:

```html
<form> <textarea [formField]="form.text" placeholder="Ask..." class="border p-2 rounded" ></textarea> <button type="submit" class="primary" [disabled]="form().invalid()">Submit</button> <pre class="mt-4">{{ data() | json }}</pre> </form>
```

Si bien el uso de `{{ data() | json }}` es una forma conveniente de depurar el estado de su formulario en tiempo real, puede provocar cuellos de botella en el rendimiento, especialmente a medida que crece su modelo de datos. Utilice esta técnica estrictamente para la depuración temporal.

En el HTML, observe la directiva `[formField]`. Vincula el elemento HTML directamente a un campo específico en nuestro objeto de formulario de señales. También utilizamos el estado de la señal del formulario (`form().invalid()`) para deshabilitar de forma reactiva el botón Submit si la entrada está vacía.

Sin embargo, simplemente deshabilitar el botón Submit no es suficiente; también debemos informar al usuario cuando un campo es obligatorio o contiene errores. Exploremos cómo gestionar y mostrar estos errores de validación utilizando formularios de señales.

#### Visualización de errores de validación

Un botón Submit deshabilitado evita que se envíen datos erróneos, pero no le dice al usuario por qué no puede continuar. Para mejorar la experiencia del usuario, necesitamos mostrar los mensajes de validación explícitamente.

En el HTML, utilizamos la sintaxis moderna de Flujo de Control (*Control Flow*) de Angular (`@for`) para iterar a través de los errores del campo de texto y mostrarlos:

```html
<!-- textarea --> <ul class="text-red-500 mt-2"> @for (error of form.text().errors(); track $index) { <li>{{ error.message }}</li> } </ul> <!-- submit button -->
```

¿Cómo funciona el sistema de errores? La señal del campo `text()` proporcionada por la biblioteca no solo almacena el valor; también mantiene estados, y al llamar a `form.text().errors()`, obtenemos un array reactivo de problemas de validación (como "Text is required").

Dado que los formularios se basan en señales, tan pronto como el usuario escribe un carácter válido, la señal de errores se actualiza, la lista se vacía y el mensaje de error desaparece del DOM al instante.

#### Restablecimiento del estado

Otra incorporación que queremos hacer a nuestro formulario es la capacidad de restablecimiento. En los formularios tradicionales, reiniciar a menudo significaba borrar manualmente los valores de entrada HTML. Con las señales, simplemente manipulamos la fuente de datos y el formulario refleja ese cambio automáticamente.

En primer lugar, añadimos el siguiente método `reset()` a la clase del componente:

```typescript
reset() { this.data.set(initialState); }
```

Este método reinicia todo el formulario actualizando la señal subyacente que representa el estado del formulario. Al restablecer la señal a su `initialState` original, todos los campos vinculados al formulario se borran automáticamente y vuelven a sus valores predeterminados. Debido a que los formularios de señales derivan su estado directamente de esta señal, no se requiere manipulación manual del DOM; en su lugar, la interfaz de usuario se actualiza reactivamente tan pronto como cambia la señal.

A continuación, añadimos un botón Reset junto al botón Submit:

```html
<div class="flex gap-2 mt-4"> <button type="button" class="secondary" (click)="reset()">Reset</button> <button type="submit" class="primary" [disabled]="form().invalid()" >Submit</button> </div>
```

#### Envío del formulario

En el desarrollo web estándar, enviar un formulario desencadena una actualización del navegador. Este es el comportamiento predeterminado de la web. Sin embargo, en una SPA de Angular, una recarga es destructiva. Borra nuestra memoria, restablece nuestras señales y reinicializa la aplicación. Queremos permanecer dentro de la sesión actual.

Por lo tanto, primero debemos gestionar la lógica de envío vinculando un escuchador (*listener*) al evento `(submit)`:

```html
<form (submit)="ask($event)">
```

Este escuchador invoca el método `ask` del componente, permitiéndonos procesar la entrada del usuario dentro de nuestra lógica de TypeScript. De manera crucial, pasamos el evento nativo del DOM, representado por `$event`, directamente a este método, lo cual será útil para prevenir el comportamiento predeterminado del formulario.

A continuación, añadimos el nuevo método `ask()` a la clase TypeScript:

```typescript
ask(event: Event) { event.preventDefault(); console.log(this.data()); }
```

`event.preventDefault()` es la línea más crítica. Le dice al navegador: "No realices tu acción predeterminada (recargar la página). Deja que nuestro código TypeScript gestione esta interacción en su lugar".

Después de eso, obtenemos el valor del formulario e invocamos la API de Gemini. Como estamos usando señales, no necesitamos leer el DOM ni consultar elementos de entrada. Simplemente llamamos a nuestra señal (`this.data()`) como una función para desenvolver su valor actual. Un simple `console.log` muestra el contenido del formulario `{ text: '...' }`.

Para asegurarse de no haber omitido ningún paso, puede ver el código completo de la clase del componente Ask aquí:

```typescript
import { Component, signal } from '@angular/core'; import { JsonPipe } from '@angular/common'; import { FormField, form, required } from '@angular/forms/signals'; const initialState = { text: '' }; @Component({ selector: 'app-ask', imports: [JsonPipe, FormField], templateUrl: './ask.html', styleUrl: './ask.css', }) export default class Ask { protected readonly data = signal(initialState); protected readonly form = form(this.data, (p) => { required(p.text, { message: 'text is required' }) }); ask(event: Event) { event.preventDefault(); console.log('Form submitted', this.data()); } reset() { this.data.set(initialState); } }
```

Observando nuevamente nuestra interfaz de usuario, puede ver que el texto introducido en el área de texto, por ejemplo, "What is...", también es visible en el objeto JSON debajo del formulario, y siempre están sincronizados (¡no olvide eliminarlo en producción, ya que se utiliza únicamente con fines de prueba!):

*(Figura 4.6: Formulario con señales)*

Con los formularios de señales, hemos visto cómo Angular nos permite modelar el estado del formulario como datos reactivos en lugar de lógica imperativa del DOM. Al vincular las entradas directamente a las señales, gestionar la validación de forma declarativa y reaccionar automáticamente a los cambios de estado, hemos construido un formulario conciso, con seguridad de tipos y fácil de razonar.

Sin embargo, con el manejo de la entrada del usuario en su lugar, ahora nos enfrentamos a una decisión arquitectónica: ¿dónde debe residir la lógica de la aplicación para comunicarse con Gemini? En lugar de sobrecargar nuestro componente, aprovecharemos esta oportunidad para explorar el sistema de inyección de dependencias de Angular. Crearemos un servicio dedicado para gestionar la invocación de la API, manteniendo nuestra capa de UI limpia y mantenible.

---

### Sección 3: Inyección de Dependencias en Angular

Con nuestra interfaz de usuario de formulario en su lugar, necesitamos una forma de transmitir esos datos a la IA. Específicamente, necesitamos invocar la API de Gemini tras el envío.

Si bien es técnicamente posible escribir esta lógica directamente dentro del componente, Angular fomenta un patrón arquitectónico más limpio: **servicios**. Al delegar la comunicación de la API a un servicio dedicado, que es esencialmente una clase TypeScript especializada e inyectable, mantenemos nuestra aplicación organizada, comprobable y mantenible a medida que crece.

Esto nos lleva a una pregunta arquitectónica fundamental: "¿Por qué molestarse en crear un archivo separado para un servicio? ¿Por qué no invocar simplemente la API de Gemini directamente dentro del código de nuestro componente?" Bueno, un componente tiene un trabajo muy específico: la interacción. Debe centrarse en renderizar el HTML, capturar los clics del usuario y mostrar animaciones.

Un servicio tiene un trabajo diferente: la lógica de negocio. Gestiona la obtención de datos, los cálculos y la administración del estado.

Al delegar las llamadas a la API de Gemini a un `GeminiService` personalizado, nos aseguramos de que nuestro componente siga siendo ligero y enfocado exclusivamente en la interfaz de usuario.

Además, al extraerlo en un servicio, creamos una fachada (*facade*) reutilizable. Cualquier componente de nuestra aplicación puede utilizar el mismo `GeminiService` para comunicarse con la IA sin tener que reescribir una sola línea de código de la API.

En arquitectura de software, una **fachada** es una interfaz simplificada que oculta la complejidad de un sistema subyacente. En este caso, el servicio abstrae los detalles de la interacción con la API de Gemini, como la construcción de peticiones, el manejo de errores y la gestión del estado, exponiendo una API limpia y fácil de usar para el resto de la aplicación. Los componentes no necesitan saber cómo funciona la interacción con la IA; solo necesitan llamar a los métodos del servicio.

Esto nos lleva a una de las características más potentes de Angular: la **inyección de dependencias (DI)**. La DI es un patrón de diseño en el que una clase no instancia sus propias dependencias. En su lugar, esos objetos son suministrados por un sistema externo. En Angular, esta tarea es gestionada por el **inyector**, un mecanismo especializado dentro del framework que localiza, crea y entrega las dependencias necesarias exactamente cuando su clase las necesita. Este enfoque desacopla los componentes de las implementaciones concretas, mejora la capacidad de prueba y facilita el intercambio y la reutilización de lógica en toda la aplicación. En lugar de instanciar servicios manualmente, simplemente declaramos lo que necesitamos y dejamos que Angular suministre la instancia correcta.

Pongamos esta teoría en práctica. Crearemos un nuevo servicio para gestionar la comunicación con nuestra API, registrándolo en el inyector raíz de la aplicación para que esté disponible globalmente:

```typescript
import { Injectable } from '@angular/core'; @Injectable({ providedIn: 'root' }) export class GeminiService { // your logic here }
```

Si bien es perfectamente posible crear archivos de servicios manualmente, la forma más eficiente de generar un nuevo servicio es utilizando la Interfaz de Línea de Comandos (CLI) de Angular. Desde su terminal, ejecute: `ng generate service [SERVICE_NAME]`.

Cuando decoramos una clase con `@Injectable({ providedIn: 'root' })`, le damos a Angular dos instrucciones específicas sobre cómo manejar este servicio:

- **Actúa como un Singleton**: Angular creará una sola instancia de este servicio para toda la aplicación. Tanto si inyecta `GeminiService` en la página Home, la Navbar o la página Settings, todos compartirán exactamente el mismo objeto y el mismo estado. Esto es crucial para mantener un historial o conexión coherente con la API. Existen excepciones y casos especiales a través de los cuales podemos crear diferentes instancias del mismo servicio, pero por ahora mantengamos las cosas simples.
- **Proporciona disponibilidad global y tree-shaking**: Esta sintaxis registra el servicio en el nivel más alto (el inyector raíz), por lo que está disponible globalmente y podemos inyectarlo en todas partes. Registrar el servicio en el inyector raíz lo hace disponible globalmente sin requerir otras configuraciones. Al mismo tiempo, permite que el sistema de compilación de Angular aplique *tree-shaking* al servicio. El *tree-shaking* es una optimización en tiempo de compilación en la que el código no utilizado se elimina del paquete JavaScript final. Si un servicio nunca se inyecta ni se referencia en ninguna parte de la aplicación, no se incluirá en la compilación de producción, lo que reduce el tamaño del paquete y mejora el rendimiento de carga.

Ahora que hemos creado nuestro servicio, ¿cómo podemos utilizarlo en un componente de Angular? En la mayoría de los demás lenguajes, cuando la clase A necesita la clase B, debemos crear manualmente una instancia:

```typescript
service = new GeminiService();
```

En Angular, invertimos este control. No creamos el servicio; lo solicitamos utilizando la función `inject`:

```typescript
service = inject(GeminiService);
```

A estas alturas, debería comprender qué es la inyección de dependencias, cómo gestiona Angular las instancias de servicio y por qué `providedIn: 'root'` es tan útil para los singletons y el tree-shaking.

En las siguientes subsecciones, profundizaremos en estos conceptos: exploraremos cómo crear e inyectar servicios personalizados, gestionar el estado e implementar fachadas reutilizables para simplificar interacciones complejas. Esto sentará las bases para construir aplicaciones Angular más mantenibles y escalables.

#### Creación del servicio Gemini

Para crear un servicio que invoque la API de Gemini en un escenario imperativo, podríamos crear un método que luego sea invocado por un componente, y el flujo de trabajo se parecería al descrito en los comentarios del siguiente fragmento:

```typescript
// pseudo code async ask() { // 1. Set pending state to 'true' // 2. Cancel previous requests if still in pending states. // 3. Make the HTTP request invoking the API // A. ==> if succeed, save the result into a state // B. ==> if fails, handle errors and save into a state // 4. Set pending state to false // 5. Display states in the HTML template }
```

Sin embargo, aunque es eficaz, esto requiere una gran cantidad de código repetitivo (*boilerplate*) para gestionar el estado de la petición, el estado pendiente y los errores. Tienes que decirle a la aplicación cómo cambiar y qué hacer paso a paso.

El patrón reactivo moderno nos permite pasar a un enfoque declarativo utilizando señales y la **API Resource**. Podemos simplemente definir una relación que diga: "Este recurso de datos depende de esta señal de prompt". Así, cuando una señal cambia, Angular se encarga automáticamente del resto: cambia el estado de carga, realiza la llamada, gestiona las condiciones de carrera, los errores y entrega el resultado.

Primero, creemos un servicio que contenga una señal y un método que nos permita actualizar su valor:

```typescript
import { Injectable } from '@angular/core'; @Injectable({ providedIn: 'root' }) export class GeminiService { prompt = signal(''); setPrompt(prompt: string) { this.prompt.set(prompt) } // Resource // input: a string (our prompt) // output: string (the Gemini response) or undefined contentResource = resource<string | undefined, string>({ params: () => this.prompt(), loader: async ({ params }) => { // 1. params: the prompt value // 2. fetch // 3. return data }, }); }
```

Dentro del servicio, implementamos un flujo reactivo para gestionar la interacción:

- **El disparador (señal prompt)**: Almacenamos la entrada del usuario en una señal modificable. Cuando se envía el formulario, la interfaz de usuario invoca `setPrompt`, actualizando este valor.
- **El puente (contentResource)**: Aquí es donde reside la lógica. Definimos un recurso que rastrea nuestra señal de prompt mediante la función `params`.
- **La acción (loader)**: Cada vez que la señal de prompt se actualiza, el recurso se marca automáticamente como obsoleto y ejecuta la función `loader`. Aquí es donde usamos el SDK para enviar el prompt a Gemini y esperar la respuesta.

Al vincular la llamada al SDK directamente al cambio de señal, evitamos la gestión manual de suscripciones. Angular gestiona los tiempos por nosotros.

Ahora la estructura del servicio está lista. Pero antes de definir la lógica del servicio, definimos una constante que almacena el cliente de `GoogleGenAI`, autenticado a través de nuestra clave de API, de la siguiente manera:

```typescript
const ai = new GoogleGenAI({ apiKey: 'YOUR_API_KEY' }); @Injectable({ ... }) { ... }
```

Asegúrese de que el SDK de Gemini esté presente en el archivo `package.json` de su proyecto. Si aún no lo ha hecho dentro de este proyecto específico de Angular, debe instalar la biblioteca a través de npm:

```bash
npm install @google/genai
```

> ¡No utilice este código en producción!
>
> Codificar una clave de API directamente en el código es un riesgo de seguridad crítico, ya que expone sus credenciales a cualquiera mediante la inspección del navegador y las filtra permanentemente en su historial de Git. Este enfoque directo es estrictamente para el estudio local; exponer claves públicamente puede conducir a accesos no autorizados y al agotamiento de las cuotas de IA.
>
> Haremos la transición a arquitecturas seguras más adelante en el libro, culminando en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16), donde implementamos proxies backend y estrategias de resguardo de claves (*vaulting*) para mantener sus credenciales completamente ocultas de la capa del lado del cliente.

La función cargadora (`loader`) de `contentResource` es una función asíncrona que recibe el valor de la petición. Añadiremos aquí la llamada al SDK de GoogleGenAI para enviar los datos al modelo.

Llegados a este punto, podemos completar nuestro `GeminiService` conectándolo a la API de Gemini. El servicio tomará el valor del formulario, pasado aquí a través de la propiedad `params`, y lo utilizará como prompt para la generación de contenido. No profundizaremos en los detalles de cómo funciona Gemini en sí, ya que eso se cubrió en los Capítulos 2 y 3; en su lugar, nos centraremos en cómo integrarlo limpiamente dentro de Angular.

El siguiente código demuestra cómo definir el servicio: creamos una señal reactiva para almacenar el prompt, un método setter para actualizarlo y un recurso que carga automáticamente contenido desde la API de Gemini cada vez que el prompt cambia. Esta estructura mantiene la lógica de la API encapsulada en el servicio al tiempo que facilita que los componentes accedan al contenido generado:

```typescript
import { Injectable, resource, signal } from '@angular/core'; import { GoogleGenAI } from '@google/genai'; const ai = new GoogleGenAI({ apiKey: 'YOUR_API_KEY' }); @Injectable({ providedIn: 'root' }) export class GeminiService { prompt = signal(''); setPrompt(prompt: string) { this.prompt.set(prompt) } contentResource = resource<string | undefined, string>({ params: () => this.prompt(), loader: async ({ params }) => { const response = await ai.models.generateContent({ model: "gemini-3-pro-preview", contents: params, }); return response.text }, }); }
```

La belleza de la API Resource radica en que `contentResource` no es simplemente una cadena. Es un objeto que contiene señales, tales como `.value()`, `.isLoading()` o `.error()`, que se actualizan automáticamente cuando es necesario:

- `value()`: Contiene el resultado de nuestra operación asíncrona.
- `isLoading()`: `true` mientras la operación está pendiente; de lo contrario, es `false`.
- `error()`: Una respuesta de error HTTP, completada en caso de fallos.

Ahora, cada vez que llamamos al método `setPrompt` pasando una nueva cadena, se realizará una llamada a la API de Gemini, y el resultado se obtendrá del LLM y se guardará en el objeto de recurso.

Pero no es suficiente. Todavía tenemos que hacer algunas mejoras. En primer lugar, si el prompt es una cadena vacía, la llamada se seguirá realizando, aunque no sea necesaria. Podemos gestionar este caso validando el prompt, por ejemplo, comprobando si es una cadena vacía y evitando la llamada devolviendo `undefined`:

```typescript
loader: async ({ params }) => { if (!params) return undefined // <== const response = await ai.models.generateContent({ // ... }
```

Además, ¿qué sucede si el usuario envía el formulario antes de que se complete la petición anterior? La llamada actual permanecerá activa y, en paralelo, se realizará una nueva llamada a las APIs de Gemini. Si queremos que la petición anterior se cancele en su lugar, podemos utilizar la propiedad `abortSignal`, como se muestra aquí:

```typescript
loader: async ({ params, abortSignal }) => { if (!params) return undefined const response = await ai.models.generateContent({ model: "gemini-3-pro-preview", contents: params, config: { abortSignal } }); return response.text },
```

Para finalizar, y para evitar perder piezas de código, eche un vistazo rápido al servicio en su totalidad:

```typescript
import { Injectable, resource, signal } from '@angular/core'; import { GoogleGenAI } from '@google/genai'; const ai = new GoogleGenAI({ apiKey: 'YOUR_API_KEY' }); @Injectable({ providedIn: 'root' }) export class GeminiService { prompt = signal(''); setPrompt(prompt: string) { this.prompt.set(prompt) } contentResource = resource<string | undefined, string>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params) return undefined const response = await ai.models.generateContent({ model: "gemini-3-pro-preview", contents: params, config: { abortSignal } }); return response.text }, }); }
```

Antes de implementar el servicio, debemos abordar una diferencia arquitectónica crítica entre los scripts de Node.js que escribimos en los Capítulos 2 y 3 y la aplicación Angular que estamos construyendo ahora.

#### ¿Dónde se ejecuta el código?

- **En Node.js (lado del servidor)**: Su código se ejecuta en un servidor que usted controla. Cuando utiliza la clave de API o `process.env.API_KEY` en sus scripts, esa clave permanece en la memoria del servidor. El usuario envía una petición a su servidor, su servidor se comunica con Gemini y solo el resultado se devuelve al usuario. El usuario nunca ve la clave.
- **En Angular (lado del cliente)**: Su código se descarga y ejecuta directamente en el navegador del usuario, por lo que es visible para él. Al hacer esto, le está entregando efectivamente toda su información al usuario. Cualquier persona que visite su sitio web puede ver y utilizar su clave de API de Gemini en sus propias aplicaciones.

En una aplicación de producción real, rara vez debería hacer esto. La práctica estándar es mantener el SDK de Gemini en un servidor backend (como el que construimos en Node.js anteriormente, o creando alguna API REST que el frontend pueda consumir) y hacer que su aplicación Angular le pida a su servidor que se comunique con Gemini. Esto crea un "proxy" que oculta la clave.

El SDK de Gemini también es compatible con Java, Go, C#, Python y la API REST, por lo que puede construir el backend con su tecnología preferida y crear endpoints para su aplicación frontend.

A partir del [Capítulo 7](https://subscription.packtpub.com/book/web-development/9781806383498/10), evolucionaremos nuestros proyectos hacia un entorno *full-stack* completo. Por ahora, sin embargo, nuestro objetivo principal es dominar la interfaz de usuario. Para mantener nuestro flujo de trabajo ágil y concentrarnos puramente en la mecánica de Angular, evitaremos temporalmente la complejidad del backend y nos conectaremos directamente desde el cliente.

#### Trabajo en la interfaz de usuario

Con nuestro `GeminiService` totalmente equipado para gestionar la obtención de datos, ahora podemos implementar el servicio en la interfaz de usuario. Para ello, volvemos al componente Ask, donde el servicio actuará como puente entre la entrada del usuario y la API de Gemini.

Primero, inyectamos el servicio para que sea accesible a nuestro componente:

```typescript
protected readonly geminiService = inject(GeminiService);
```

A continuación, conectamos la interacción del usuario. Cuando se envía el formulario, interceptamos el evento para evitar una recarga de la página y pasamos el valor actual del área de texto al servicio. Esto desencadena el flujo reactivo que construimos en la sección anterior:

```typescript
ask(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data().text); }
```

Al llamar a `setPrompt`, actualizamos la señal dentro de nuestro servicio. Debido a que nuestro `contentResource` está observando esa señal, invoca automáticamente la API de Gemini y almacena el resultado:

*(Figura 4.7: Invocación de la API de Gemini)*

En esta etapa, los datos se están recuperando y almacenando en el objeto `contentResource`, pero el usuario aún no puede verlos. Para crear una experiencia de usuario robusta, debemos gestionar los tres estados posibles de una petición asíncrona: carga, error y éxito.

Podemos acceder a estos estados directamente a través de las propiedades expuestas por el Resource de Angular:

- **Carga (Loading)**: Utilice `isLoading()` para mostrar información mientras la petición está pendiente.
- **Error**: Utilice `error()` para gestionar con elegancia los fallos de la API.
- **Éxito (Success)**: Muestre `value()` cuando los datos estén listos.

Veamos ahora cómo integrarlos en la plantilla HTML del componente:

En primer lugar, queremos mostrar un mensaje de carga mientras la llamada está pendiente, utilizando la propiedad `isLoading` del Resource:

```html
@if (geminiService.contentResource.isLoading()) { <div>Loading...</div> }
```

Aquí está el resultado:

*(Figura 4.8: Mensaje de carga)*

En segundo lugar, queremos mostrar un mensaje de error si la petición HTTP falla, utilizando la señal `.error()`, o mostrar el resultado, `.value()`:

```html
@if (geminiService.contentResource.error()?.message) { <div class="bg-red-100 text-red-800 rounded mt-4 p-4"> Gemini Error </div> } @else { <div class="mt-4"> {{geminiService.contentResource.value()}} </div> }
```

Aquí puede ver el resultado de una llamada al LLM donde preguntamos: *¿Qué es Angular?*:

*(Figura 4.9: Respuesta del LLM en formato Markdown)*

En caso de errores, como haber alcanzado la cuota máxima de la API o errores de comunicación, se mostrará una alerta:

*(Figura 4.10: Respuesta de error del LLM)*

#### Manejo de mensajes de error

En una aplicación web estándar, un error puede significar simplemente una consulta fallida a la base de datos. En un contexto de IA, los fallos son más matizados, abarcando desde el agotamiento de cuotas y bloqueos por filtros de seguridad hasta problemas transitorios de red o estructuras de prompt no válidas.

Actualmente, nuestra interfaz de usuario utiliza un mensaje genérico de `Gemini Error`. Si bien esto evita que la aplicación se bloquee, no proporciona orientación al usuario y complica la depuración. Para mejorar la experiencia del usuario, podemos implementar una señal calculada (*computed signal*) que analice la respuesta de error sin procesar y la asocie a una cadena legible para el ser humano.

En el componente Ask, podemos perfeccionar la lógica de errores para extraer detalles específicos de la respuesta del SDK:

```typescript
protected readonly errorMessage = computed(() => { const error = this.geminiService.contentResource.error(); if (!error?.message) return null; // AI SDKs often return a stringified JSON object // containing a detailed reason try { const parsed = JSON.parse(error.message); return parsed?.error?.message || error.message; } catch { // If it's not JSON, return the raw message or a fallback return error.message; } });
```

Al envolver la lógica en una señal calculada, la interfaz de usuario solo se actualizará cuando el `contentResource.error` subyacente cambie realmente.

Debido a que los SDKs de IA frecuentemente encapsulan errores JSON estructurados dentro de un mensaje de error estándar basado en cadenas, la lógica intenta analizar esa cadena para extraer la "razón" específica proporcionada por el modelo, como un límite de cuota o una infracción de seguridad. Esto se envuelve en un bloque `try-catch` para recurrir al texto de error sin procesar si la respuesta no está en un formato estructurado, evitando así que la aplicación muestre estados de error vacíos o defectuosos.

Por lo tanto, ahora podemos actualizar la plantilla HTML para mostrar este error específico:

```html
@if (errorMessage()) { <div class="bg-red-100 text-red-800 rounded mt-4 p-4"> {{ errorMessage() }} </div> } @else { <div class="mt-4"> {{geminiService.contentResource.value()}} </div> }
```

Para simular un error, ahora podemos introducir una clave de API incorrecta en nuestro código fuente e intentar realizar una solicitud presionando el botón Submit para recibir un error detallado:

*(Figura 4.11: Respuesta de error detallada del LLM)*

Si bien este patrón mejora significativamente la robustez de su aplicación, no incluiremos este análisis exhaustivo de errores en cada ejemplo posterior.

Para mantener el enfoque en la integración central de la IA y los patrones arquitectónicos sin complicar en exceso los fragmentos de código, utilizaremos un manejo de errores más simple en adelante.

Siéntase libre de trasladar esta lógica refinada a sus propios proyectos de producción para asegurarse de que sus usuarios no queden desinformados cuando un modelo falle.

#### Markdown

Mirando hacia atrás a la Figura 4.9, donde puede ver varios símbolos como `**`, `#` y `---`, el resultado a menudo se devuelve en formato Markdown.

Markdown es un lenguaje de marcado ligero utilizado para formatear texto plano. Utiliza caracteres simples, como asteriscos (`*`) para cursiva o negrita, almohadillas (`#`) para encabezados y corchetes (`[]`) para enlaces, para añadir estructura y estilo sin requerir código complejo o un editor visual. Básicamente, le permite escribir texto fácil de leer que puede convertirse rápidamente en HTML limpio u otros formatos de documentos.

Podemos elegir uno de varios paquetes de npm que transforman Markdown en HTML. En el [Capítulo 2](https://subscription.packtpub.com/book/web-development/9781806383498/3), utilizamos `markdown-it`. En este capítulo, utilizaremos `marked` para demostrar que cualquier biblioteca de transformación de Markdown a HTML puede funcionar bien.

Por lo tanto, primero tenemos que instalar el paquete:

```bash
npm i marked
```

A continuación, podemos importar `marked` en la clase del componente Ask:

```typescript
import { marked } from 'marked';
```

Para integrar esta biblioteca en nuestro flujo reactivo, podemos utilizar una señal calculada de Angular (`computed`), que es una señal que depende del valor de otra señal y se actualiza automáticamente cada vez que esta última cambia:

```typescript
protected readonly markdown = computed(() => { const value = this.geminiService.contentResource.value(); // transform "value" only when has a content, // otherwise returns an empty string return value ? marked.parse(value as string) : ''; });
```

Utilizando `computed`, definimos una propiedad `markdown` que depende del valor de nuestro recurso. De esta forma, Angular rastrea automáticamente esta dependencia: cada vez que la API devuelve una nueva cadena, esta señal calculada activará la biblioteca `marked` para analizarla en HTML.

Luego, con nuestra cadena HTML lista, necesitamos actualizar la plantilla. Si utilizáramos una interpolación estándar (`{{ markdown() }}`), Angular escaparía las etiquetas HTML, mostrando el código sin procesar al usuario en lugar del texto formateado. Para renderizar los elementos HTML correctamente, debemos vincularnos a la propiedad nativa del DOM `innerHTML`.

Si bien `innerHTML` es potente, puede introducir vulnerabilidades de seguridad si el contenido no se desinfecta adecuadamente. Exploraremos este tema con mucha mayor profundidad en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16), donde cubrimos estrategias de seguridad avanzadas y mejores prácticas para proteger su aplicación. Recomendamos encarecidamente revisar ese capítulo para asegurarse de que sus implementaciones de IA sigan siendo seguras.

Aquí está la implementación actualizada:

```html
<!-- Before --> <!-- <div class="mt-4"> {{geminiService.contentResource.value()}} </div> --> <!-- Now --> <div [innerHTML]="markdown()" class="mt-4"></div>
```

Ahora aquí está el resultado en formato HTML:

*(Figura 4.12: Respuesta del LLM en formato HTML)*

Para concluir esta sección, aquí está el código completo de la clase del componente Ask:

```typescript
import { Component, inject, signal, computed } from '@angular/core'; import { JsonPipe } from '@angular/common'; import { FormField, form, required } from '@angular/forms/signals'; import { GeminiService } from '../../services/gemini.service'; import { marked } from 'marked'; const initialState = { text: '' }; @Component({ selector: 'app-ask', imports: [JsonPipe, FormField], templateUrl: './ask.html', styleUrl: './ask.css', }) export default class Ask { protected readonly geminiService = inject(GeminiService); protected readonly data = signal(initialState); protected readonly markdown = computed(() => { const value = this.geminiService.contentResource.value(); return value ? marked.parse(value as string) : ''; }); protected readonly form = form(this.data, (p) => { required(p.text, { message: 'Text is required' }) }); ask(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data().text); } reset() { this.data.set(initialState); } }
```

Y aquí está el código de la plantilla HTML:

```html
<form (submit)="ask($event)"> <textarea [formField]="form.text" placeholder="Ask..."></textarea> @if (geminiService.contentResource.isLoading()) { <div>Loading...</div> } <ul class="text-red-500 mt-2"> @for (error of form.text().errors(); track $index) { <li>{{ error.message }}</li> } </ul> <div class="flex gap-2 mt-4"> <button type="button" class="secondary" (click)="reset()">Reset</button> <button type="submit" class="primary" [disabled]="form().invalid()">Submit</button> </div> @if (geminiService.contentResource.error()?.message) { <div class="bg-red-100 text-red-800 rounded mt-4 p-4"> Gemini Error </div> } @else { <div [innerHTML]="markdown()" class="mt-4 "></div> } <pre class="mt-4">{{ data() | json }}</pre> </form>
```

Como puede ver, al extraer nuestra lógica de API en el `GeminiService`, hemos aplicado con éxito el patrón de inyección de dependencias de Angular. Nuestro componente es ahora austero y se centra exclusivamente en la interfaz de usuario, mientras que la compleja lógica de obtención de datos reside en un servicio reutilizable y comprobable. Esta separación de responsabilidades es el sello distintivo de una aplicación profesional de Angular.

Sin embargo, hasta este punto, nuestra conversación con la IA se ha limitado a texto plano. Solo estamos arañando la superficie de lo que el modelo puede hacer. Gemini es un modelo multimodal y no solo lee; también puede "ver". En la siguiente sección, ampliaremos nuestro servicio para manejar entradas de archivos, permitiendo a los usuarios enviar fotos junto con sus prompts para una experiencia más rica e interactiva.

---

### Sección 4: Prompts Multimodales

Hasta ahora, nuestra interacción con Gemini ha sido puramente conversacional: enviamos texto y recibimos texto. Si bien es potente, esto solo araña la superficie de lo que el modelo puede hacer.

La arquitectura de Gemini es nativamente multimodal. Esto significa que no solo "lee" palabras; tiene la capacidad de "ver" imágenes, "ver" vídeos y "leer" documentos complejos como PDFs. Procesa estos diferentes tipos de información simultáneamente, permitiendo a los usuarios hacer preguntas como *"Transcribe (o resume) todo el vídeo"*, *"Describe la imagen adjunta"* o *"Resume la tabla financiera de este PDF"*.

Para desbloquear este potencial en nuestra aplicación, necesitamos hacer evolucionar nuestra interfaz. Un simple cuadro de texto ya no es suficiente. En esta sección, actualizaremos nuestro formulario para aceptar subidas de archivos, convirtiendo medios binarios en un formato que la IA pueda entender y analizar.

#### Creación del componente de entrada de archivos

Para mejorar nuestra interfaz de usuario, podríamos simplemente colocar un `<input type="file">` estándar debajo de nuestra área de texto. Sin embargo, aunque un componente simple funciona para el paso básico de datos, permanece aislado del ciclo de vida del formulario. Si utilizáramos un componente simple, el formulario padre no tendría forma de saber si el usuario ha tocado el campo, si el archivo es válido o si el formulario está "sucio" (*dirty*). Tendríamos que conectar manualmente escuchadores de eventos y lógica de validación cada vez que lo utilizáramos.

En su lugar, queremos crear algo más sofisticado: un componente de subida de archivos reutilizable que podamos incorporar a cualquier formulario dentro de nuestra aplicación. Para hacer esto, construiremos un control de formulario personalizado. Al adherirse a los estándares de formularios de Angular, nuestro componente actuará exactamente como una entrada HTML nativa. Se integrará a la perfección, trabajando con la API de formularios de Angular para comunicar automáticamente su valor y estado de validez al formulario padre. Esto convierte a nuestro cargador en un bloque de construcción listo para usar (*plug-and-play*).

Para comenzar, generemos el componente utilizando la CLI de Angular:

```bash
npx ng g c shared/upload-file --flat -s -t
```

El componente será bastante simple, habilitando plantillas en línea (`-t`) y estilos en línea (`-s`). Dado que solo generamos un archivo para este componente, `upload-file.ts`, que contendrá todo (HTML, CSS y TS), ya no necesitaremos una carpeta que contenga los archivos del componente, y por eso utilizamos la opción `--flat`.

La carpeta `/shared` ahora contiene el archivo `upload-file.ts`:

*(Figura 4.13: Estructura de la carpeta /shared)*

En versiones anteriores de Angular, la creación de un control de formulario personalizado implicaba implementar la conocida interfaz `ControlValueAccessor` (CVA), un patrón a menudo criticado por su elevado código repetitivo y complejidad. Sin embargo, en esta era moderna de Angular, esa complejidad se ha abstraído. Ahora utilizamos la interfaz `FormValueControl`.

Aquí encontrará el código completo del componente `upload-file.ts`:

```typescript
import { Component, model, input } from '@angular/core'; import { FormValueControl } from '@angular/forms/signals'; @Component({ selector: 'app-upload-file', template: ` <div> <input type="file" class="file-input" (change)="onFileSelected($event)" [accept]="accept()" /> </div> `, }) export class UploadFile implements FormValueControl<string> { value = model('') accept = input<string>() reader = new FileReader(); constructor() { this.reader.onload = this.setData.bind(this); } onFileSelected(event: any) { const file: File = event.target.files[0]; if (file) { this.reader.readAsDataURL(file); } } async setData() { const dataUrl = this.reader.result as string; this.value.set(dataUrl) }; }
```

Desglosemos cómo este componente conecta la entrada de archivo nativa con nuestro formulario de Angular:

- **El modelo de valor (value model)**: Usamos la señal `model()` para almacenar la cadena Base64 del archivo subido. Esto actúa como un enlace bidireccional; cuando actualizamos esta señal, el cambio se propaga automáticamente al formulario padre.
- **Configuración mediante entradas (inputs)**: Definimos una señal de entrada `accept` (por ejemplo, `image/*`). Esto nos permite restringir los tipos de archivo que el usuario puede seleccionar, pasando la configuración directamente a la entrada HTML nativa.
- **Lector de archivos (File reader)**: Instanciamos un `FileReader` nativo de JavaScript. Esta utilidad es necesaria para convertir el objeto de archivo binario del navegador en una cadena de texto Base64 que nuestra API pueda manejar.
- **Vinculación de contexto (Context binding)**: En el constructor, vinculamos el método `setData` a la instancia de la clase actual (`this`). Esto asegura que cuando la retrollamada se ejecute más tarde, todavía tenga acceso a las propiedades de nuestro componente.
- **Manejo de la selección**: El método `onFileSelected` se activa inmediatamente cuando el usuario elige un archivo. Recupera el objeto de archivo del evento del DOM.
- **Lectura de los datos**: Si existe un archivo, llamamos a `readAsDataURL`. Esta es una operación asíncrona que lee el contenido del archivo.
- **Procesamiento del resultado**: Una vez completada la lectura, se dispara la retrollamada `setData`.
- **Actualización del estado**: Finalmente, extraemos la cadena de resultado (la URL Base64) y la escribimos en nuestra señal `value`. Como se trata de un modelo, el formulario padre recibe una notificación instantánea del nuevo valor.

Ahora que hemos creado el componente `UploadFile`, podemos usarlo dentro de nuestro formulario como si fuera una entrada HTML nativa. Regrese a la clase del componente Ask y añada la propiedad `image` al estado inicial:

```typescript
const initialState = { text: '', image: '' };
```

Esta nueva propiedad almacenará la imagen seleccionada en formato Base64.

A continuación, importe e inserte el componente en la propiedad `imports` del decorador `@Component`:

```typescript
import { UploadFile } from '../../shared/upload-file'; //... @Component({ imports: [JsonPipe, FormField, UploadFile], // ...
```

Ahora, utilice el nuevo componente en la plantilla HTML (`ask.html`), justo debajo del área de texto, como si fuera una entrada HTML nativa:

```html
<app-upload-file [formField]="form.image" />
```

La diferencia respecto a un elemento de entrada con `type="text"` es que, en lugar de escribir texto, nuestro componente `app-upload-file` contiene un elemento `input` con `type="file"`, que nos permite seleccionar un archivo de nuestro ordenador, convertirlo a formato Base64 y guardarlo automáticamente como una propiedad del formulario. Dado que en este ejemplo queremos permitir la selección de cualquier tipo de archivo, no utilizamos la propiedad `accept`, aunque nuestro componente la admita. En otros casos, puede resultar útil limitar la carga a solo imágenes, solo vídeos, etc.

Finalmente, en el método `ask`, invocado justo después del envío del formulario, podemos pasar el objeto de datos completo, que contendrá automáticamente el texto y la nueva propiedad `image`:

```typescript
ask(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data()); }
```

Llegados a este punto, podemos escribir un prompt y seleccionar un archivo de nuestro disco local. Como puede ver en la siguiente imagen, una vez que hemos seleccionado un archivo de nuestro ordenador, la tubería json (`json pipe`) que insertamos debajo del formulario en las secciones anteriores nos mostrará la propiedad `image` completada con la cadena del archivo en formato Base64:

- `data().text`: El texto de nuestro prompt.
- `data().image`: El contenido del archivo seleccionado en formato Base64.

*(Figura 4.14: Formulario con control de entrada de archivo)*

Si el documento seleccionado es muy grande, el navegador podría bloquearse debido al `JsonPipe`. Si esto sucede, elimínelo de la plantilla o coméntelo.

#### Manejo de multimodalidad en el servicio

Llegados a este punto, tendrá algunos errores de compilación de TypeScript que le notificarán sobre tipos no coincidentes entre el tipo de datos enviado por el componente al método `setPrompt` del servicio.

De hecho, actualmente invocamos el método `setPrompt` del servicio desde nuestro componente Ask utilizando esta sentencia:

```typescript
this.geminiService.setPrompt(this.data());
```

El problema es que `this.data()` contiene ahora un objeto con las propiedades `text` e `image`, que es, sin embargo, incompatible con el tipo aceptado actualmente por el método `setPrompt`, una cadena simple:

```typescript
// GeminiService // ... setPrompt(prompt: string) { // string is incompatible with this.data() this.prompt.set(prompt) } // ...
```

Por tanto, necesitamos modificar nuestro servicio tanto para aceptar el nuevo prompt multimodal como para llamar a la API de Gemini, que ahora tendrá que comprobar si hay un archivo adjunto y luego enviarlo a Gemini.

Primero, creamos un nuevo tipo llamado `Prompt`, que representa la estructura del nuevo objeto enviado al método `setPrompt`. También inicializamos la señal `prompt` con un objeto que contiene cadenas vacías asignadas a las propiedades `text` e `image`:

```typescript
export type Prompt = { text: string, image: string } // <== @Injectable({ providedIn: 'root' }) export class GeminiService { prompt = signal({ text: '', image: '' }); // <== setPrompt(data: Prompt) { // <== this.prompt.set(data) } contentResource = // ... missing part }
```

También necesitamos actualizar los parámetros de tipo genérico del recurso para indicar que ahora recibirá una propiedad del tipo `Prompt`:

```typescript
// Before // contentResource = resource<string | undefined, string>({ // After contentResource = resource<string | undefined, Prompt>({
```

Ahora, necesitamos actualizar la función `loader` dentro de nuestro `contentResource`. En lugar de enviar únicamente una cadena, modificaremos la lógica para gestionar un prompt multimodal.

Utilizando un array del tipo `ContentListUnion`, reestructuraremos la carga útil para incluir la propiedad de texto como base. Luego, añadimos una comprobación condicional: si se adjunta un archivo, incluimos sus datos en el array `contents` también. Esta actualización asegura que los datos estén correctamente "empaquetados" antes de pasarse al SDK de Gemini para su procesamiento:

```typescript
loader: async ({ params, abortSignal }) => { if (!params.text) return undefined // 1. Create the contents array const contents: ContentListUnion = [ { text: params.text } ]; // 2. Check if there is an attachment if (params.image) { // Extract the data and the mimetype froom the base64 string // 3. Split the Data URL into metadata (0) and raw data (1) const dataUrlParts = params.image.split(',') // 4. Extract the MIME type (e.g., 'image/png') from metadata const mimeType = dataUrlParts[0].match(/:(.*?);/)![1] // 5. Ensure the data parts exist if ( dataUrlParts) { // 6. Add the file content to the payload contents.push({ inlineData: { // The raw base64 string content data: dataUrlParts[1], // The extracted MIME type mimeType, }, }); } } }
```

A continuación, podemos probar la aplicación seleccionando una imagen, un vídeo o un PDF y pidiéndole al LLM que lo analice. Por ejemplo, seleccioné una imagen de un folleto para un evento y envié el prompt *Describe the image*. Este es el resultado:

*(Figura 4.15: Respuesta del LLM tras el análisis de imagen)*

Llegados a este punto, le mostramos el script completo del archivo `gemini.service.ts`:

```typescript
import { Injectable, resource, signal } from '@angular/core'; import { ContentListUnion, GoogleGenAI } from '@google/genai'; const ai = new GoogleGenAI({ apiKey: 'YOUR_API_KEY' }); export type Prompt = { text: string, image: string } @Injectable({ providedIn: 'root' }) export class GeminiService { prompt = signal({ text: '', image: '' }); setPrompt(data: Prompt) { this.prompt.set(data) } contentResource = resource<string | undefined, Prompt>({ params: () => this.prompt(), loader: async ({ params, abortSignal }) => { if (!params.text) return undefined const contents: ContentListUnion = [ { text: params.text } ]; if (params.image) { const dataUrlParts = params.image.split(',') const mimeType = dataUrlParts[0].match(/:(.*?);/)![1] if (dataUrlParts) { contents.push({ inlineData: { data: dataUrlParts[1], mimeType, }, }); } } const response = await ai.models.generateContent({ model: "gemini-3-pro-preview", contents, config: { abortSignal } }); return response.text }, }); }
```

Si bien la implementación actual gestiona correctamente la transformación técnica de una Data URL al formato requerido por el SDK de IA, carece de las comprobaciones defensivas necesarias para una aplicación de nivel de producción. En un flujo de trabajo multimodal, el frontend actúa como la primera línea de defensa; sin validación, los usuarios podrían enviar inadvertidamente archivos sobredimensionados que superen los límites de la API o formatos de archivo no compatibles, lo que desencadena un consumo innecesario de cuota y fallos en la API.

Para hacer que esta lógica sea más robusta, debe implementar comprobaciones estrictas antes de que comience el proceso de extracción. Esto incluye asegurarse de que el tamaño de la carga útil cumpla con las restricciones específicas de la API de Gemini y verificar que el `mimeType` coincida con los formatos permitidos (como imágenes y PDFs), funcionalidad que ya admite nuestro componente `UploadFile` y que podemos aplicar simplemente de la siguiente manera:

```html
<app-upload-file [formField]="form.image" accept="image/*,application/pdf" />
```

Si bien mantenemos este ejemplo centrado en la transformación de datos por motivos de claridad, recuerde siempre que en un escenario del mundo real debe combinar esto con una estrategia de retorno temprano o de manejo de errores que rechace las entradas no válidas antes de que lleguen a la capa de red.

Y aquí está la versión final del componente `ask.html`:

```html
<form (submit)="ask($event)"> <textarea [formField]="form.text" placeholder="Ask..."></textarea> <app-upload-file [formField]="form.image" /> @if (geminiService.contentResource.isLoading()) { <div>Loading...</div> } <ul class="text-red-500 mt-2"> @for (error of form.text().errors(); track $index) { <li>{{ error.message }}</li> } </ul> <div class="flex gap-2 mt-4"> <button type="button" class="secondary" (click)="reset()">Reset</button> <button type="submit" class="primary" [disabled]="form().invalid()">Submit</button> </div> @if (geminiService.contentResource.error()?.message) { <div class="bg-red-100 text-red-800 rounded mt-4 p-4 "> {{ errorMessage() }} </div> } @else { <div [innerHTML]="markdown()" class="mt-4 "></div> } <pre class="mt-4">{{ data() | json }}</pre> </form>
```

Como ya se mencionó, `innerHTML` puede introducir vulnerabilidades de seguridad si el contenido no se desinfecta adecuadamente. Exploraremos este tema con mucha mayor profundidad en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16).

Y finalmente, el código completo de la clase del componente, `ask.ts`:

```typescript
import { Component, inject, signal, computed } from '@angular/core'; import { JsonPipe } from '@angular/common'; import { FormField, form, required } from '@angular/forms/signals'; import { GeminiService } from '../../services/gemini.service'; import { marked } from 'marked'; import { UploadFile } from '../../shared/upload-file'; const initialState = { text: '', image: '' }; @Component({ selector: 'app-ask', imports: [JsonPipe, FormField, UploadFile], templateUrl: './ask.html', styleUrl: './ask.css', }) export default class Ask { protected readonly geminiService = inject(GeminiService); protected readonly data = signal(initialState); protected readonly markdown = computed(() => { // IMPORTANT: exposes to XSS vulnerabilities. // See [chapter 12](https://subscription.packtpub.com/book/web-development/9781806383498/16) for more details const value = this.geminiService.contentResource.value(); return value ? marked.parse(value as string, { breaks: true }) : ''; }); protected readonly form = form(this.data, (p) => { required(p.text, { message:'Prompt is required' }) }); ask(event: Event) { event.preventDefault(); this.geminiService.setPrompt(this.data()); } reset() { this.data.set(initialState); } }
```

Al refactorizar nuestro servicio para manejar objetos estructurados y prompts multimodales en lugar de cadenas simples, hemos creado una base más flexible. Nuestra arquitectura ahora puede gestionar sin problemas cargas útiles complejas, combinando texto, imágenes y potencialmente otros tipos de datos en el futuro sin romper el flujo reactivo de la aplicación.

---

### Sección 5: Resumen

En este capítulo, sentamos las bases para construir interfaces de usuario impulsadas por IA con Angular y Google Gemini. Comenzando desde una configuración moderna de Angular, exploramos cómo las señales, la API Resource y la Inyección de Dependencias permiten una forma limpia y declarativa de integrar modelos de lenguaje grandes en aplicaciones frontend. Evolucionamos progresivamente la interfaz de usuario desde prompts de texto simples hasta interacciones completamente multimodales, manejando imágenes, documentos y otros tipos de medios mientras manteníamos los componentes ligeros y los servicios reutilizables.

Al final del capítulo, Gemini ya no es solo una API externa, sino una parte fundamental de la arquitectura de la aplicación, perfectamente integrada en el modelo reactivo de Angular.

Aunque ya se ha mencionado, es importante señalar que nuestro recorrido hasta ahora se ha centrado estrictamente en la integración técnica de Gemini dentro del ecosistema de Angular. Para mantener la curva de aprendizaje accesible y concentrarnos en los objetivos centrales del capítulo, hemos omitido intencionadamente varios aspectos fundamentales requeridos para hacer la transición de una aplicación a un entorno listo para producción.

Temas como la resistencia a errores y la seguridad se han pospuesto para evitar abrumarle con demasiados conceptos a la vez. Abordaremos estos estándares críticos de producción en detalle más adelante en el libro, específicamente en el [Capítulo 12](https://subscription.packtpub.com/book/web-development/9781806383498/16), donde profundizaremos en la protección de sus claves de API y el blindaje de sus flujos de trabajo de IA.

En el próximo capítulo, pasaremos del análisis a la generación, comenzando a trabajar con la creación de imágenes mediante las APIs de Nano Banana. Esto introducirá nuevos desafíos y oportunidades arquitectónicas, a medida que exploramos cómo diseñar interfaces de Angular que no solo consuman la salida de la IA, sino que también creen activamente contenido visual enriquecido a través de modelos generativos.

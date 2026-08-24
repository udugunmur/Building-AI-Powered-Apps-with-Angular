# Parte 3: Construcción de Aplicaciones de IA con Angular y Genkit

## Capítulo 8: Construcción de un MCP con Node, Genkit y Angular

En el capítulo anterior, analizamos la orquestación de IA con Genkit frente a las llamadas directas a la API. Ahora, nos centraremos en cómo los desarrolladores frontend interactúan con agentes inteligentes y herramientas de IA descubiertas dinámicamente en tiempo real.

Imagine una IA como un cerebro en un frasco: brillante pero aislado. Para realizar tareas útiles como consultar el clima o reservar vuelos, necesita conexiones seguras con herramientas y datos externos. El Protocolo de Contexto de Modelo (*Model Context Protocol* o MCP) es el adaptador universal para esto. Es un estándar abierto que permite la comunicación segura entre aplicaciones de IA y cualquier herramienta, base de datos o servicio externo.

¿Pero cómo se asegura de que su herramienta de IA cumpla con estos estándares? Este capítulo le guiará en la construcción de una infraestructura robusta y estandarizada. Utilizaremos Angular SSR para el frontend y un servidor Node.js con Express como servidor MCP, todo orquestado por Genkit. Profundizaremos en la arquitectura y filosofía de MCP, luego configuraremos un entorno de Genkit para manejar las peticiones del protocolo. Finalmente, examinaremos cómo interactúa el frontend de Angular con el backend de Node.js Express y cubriremos las mejores prácticas de seguridad.

Al final, comprenderá cómo crear aplicaciones sofisticadas impulsadas por IA e integrar con confianza MCP en sus proyectos.

Por lo tanto, en este capítulo cubriremos los siguientes temas:

- Comprensión del Protocolo de Contexto de Modelo
- Exploración de capacidades y negociación de MCP
- Construcción de un servidor MCP con Node.js, Express y Genkit
- Uso de MCP Inspector para probar nuestro servidor MCP
- Integración del frontend de Angular con el backend de MCP
- Cumplimiento de MCP y mejores prácticas

---

### Sección 1: Comprensión del Protocolo de Contexto de Modelo

Para comprender plenamente el valor de MCP, primero debemos analizar el problema que resuelve. Tradicionalmente, conectar un LLM a datos propietarios requería construir pipelines específicos para cada fuente de datos individual. Si deseaba que su asistente accediera a un repositorio de GitHub, una base de datos PostgreSQL y Slack, tenía que escribir tres integraciones independientes. Si luego decidía cambiar el modelo de IA o la aplicación cliente, a menudo tenía que empezar de nuevo. Este enfoque fragmentado se conoce como el problema "$m \times n$", donde "$m$" es el número de clientes de IA y "$n$" es el número de servicios de datos.

MCP elimina esta complejidad introduciendo un protocolo estandarizado. Piense en MCP como una "lingua franca" que permite a cualquier aplicación cliente (como un IDE, una aplicación de chat o un editor de código) hablar con cualquier servidor de datos sin que las dos partes necesiten conocerse íntimamente de antemano.

La arquitectura se basa en tres pilares fundamentales: el Cliente MCP (*MCP Client*), el Servidor Anfitrión MCP (*MCP Host*) y el Servidor MCP (*MCP Server*):

- El **Cliente MCP (*MCP Client*)** es la interfaz a través de la cual interactúa el usuario. En nuestro caso, podría ser la aplicación frontend de Angular o una herramienta como VSCode. El cliente es responsable de mantener la conexión y enviar las solicitudes del usuario.
- El **Servidor Anfitrión MCP (*MCP Host*)** es el entorno que ejecuta el cliente y gestiona el ciclo de vida de las conexiones.
- Finalmente, el **Servidor MCP (*MCP Server*)** es donde reside la "magia". Es el componente que expone datos y funcionalidades (herramientas) al modelo.

*(Figura 8.1: Diagrama de MCP)*

Un aspecto crucial de MCP es el concepto de protocolo de transporte. Es agnóstico a la comunicación y tradicionalmente define dos métodos principales para el intercambio de mensajes: Stdio y SSE (*Server-Sent Events*):

- El transporte **Stdio** es ideal para procesos locales, donde el cliente inicia el servidor como un subproceso y se comunica a través de la entrada y salida estándar. Esto es perfecto para herramientas de línea de comandos o integraciones de escritorio locales. Sin embargo, para los desarrolladores web, la narrativa ha evolucionado.
- El uso de **Server-Sent Events (SSE)** permite establecer una conexión HTTP unidireccional y persistente desde el servidor hacia el cliente, ideal para la transmisión de datos en tiempo real. En una arquitectura web moderna, donde el servidor puede estar en un entorno de nube distribuido y el cliente en un navegador, SSE ofrece un mecanismo ligero para enviar actualizaciones continuas sin la sobrecarga del sondeo continuo.

Sin embargo, el ecosistema ha introducido recientemente un estándar más robusto: el transporte de flujo HTTP (*HTTP Stream Transport*). Mientras que SSE gestionaba el flujo de datos del servidor al cliente, a menudo requería un mecanismo separado (como HTTP POST) para que el cliente respondiera. El transporte de flujo HTTP unifica esta interacción. Está diseñado como el sucesor moderno y flexible de SSE puro, capaz de manejar tanto la transmisión continua como las respuestas por lotes sin problemas dentro del mismo contexto de sesión. Los principales clientes (como VS Code) ahora priorizan este transporte, usándolo para gestionar el ciclo de vida bidireccional completo de una conexión remota de manera más confiable que los flujos SSE independientes. Representa la madurez del protocolo, cerrando la brecha entre el simple registro de eventos y la lógica de aplicaciones remotas dúplex completa.

Además de los transportes, MCP define rigurosamente roles y capacidades. Un servidor no solo responde, sino que "publica" lo que puede hacer. A través de un mecanismo de negociación inicial, el servidor informa al cliente sobre los recursos que posee, los prompts que puede manejar y, lo más importante, las herramientas que puede ejecutar. Esta auto-descripción es lo que hace que el sistema sea dinámico: el cliente no tiene que estar codificado de forma fija para saber que existe una función `search_product`; la descubre consultando al servidor en el momento de la conexión.

Comprender esta arquitectura es fundamental porque cambia nuestro rol como desarrolladores frontend. Ya no solo estamos construyendo interfaces visuales; estamos construyendo nodos de una red inteligente. Esta interacción dinámica se ve facilitada por un robusto sistema de capacidades y negociación, que ahora exploraremos con más detalle.

---

### Sección 2: Exploración de Capacidades y Negociación de MCP

El poder de MCP radica en su capacidad para establecer un "contrato" estandarizado entre un cliente (como un IDE o una interfaz de chat de IA) y un servidor (el servicio de backend). Este contrato no es estático; se define dinámicamente a través de capacidades (*capabilities*). Al anunciar capacidades específicas, un servidor MCP esencialmente le dice al cliente: "Aquí están las formas específicas en que puedes interactuar conmigo". Para aclarar, el servidor declara explícitamente su oferta funcional, lo que permite a los clientes comprender y utilizar las funcionalidades específicas del servidor.

Las cuatro capacidades principales cumplen funciones bien diferenciadas:

- **Herramientas (*Tools*)**: Representan la capa de "acción". Cuando un servidor anuncia herramientas, transforma al LLM de un generador de texto pasivo en un agente activo. El servidor expone funciones ejecutables —como consultar una base de datos SQL, redimensionar una imagen o crear una incidencia en GitHub— que el cliente puede invocar en nombre del usuario.
- **Recursos (*Resources*)**: Representan la capa de "contexto". A diferencia de las herramientas, que realizan acciones, los recursos proporcionan datos para que el LLM los lea. Esta capacidad permite que el servidor transmita el contenido de archivos, registros del sistema o métricas en vivo directamente a la ventana de contexto del modelo, brindando a la IA la información de fondo necesaria para responder preguntas con precisión.
- **Prompts**: Estandarizan los flujos de trabajo de los usuarios. Un servidor puede ofrecer Prompts (plantillas) al cliente, creando efectivamente una biblioteca de comandos de barra inclinada (*slash commands*) o acciones rápidas reutilizables. Esto asegura que los usuarios no tengan que elaborar manualmente una ingeniería de prompts compleja para tareas comunes; simplemente seleccionan una plantilla previamente validada proporcionada por el servidor.
- **Muestreo (*Sampling*)**: Esta capacidad invierte el flujo típico. Normalmente, el cliente solicita datos al servidor. Con Sampling, el servidor puede pedirle al cliente (que mantiene la conexión con el LLM) que genere contenido. Esto es crucial para flujos con "intervención humana en el bucle" (*human-in-the-loop*) o agentes complejos donde el servidor necesita que la IA analice los datos que acaba de recuperar antes de continuar.

*(Figura 8.2: Capacidades de MCP)*

El protocolo de enlace (*handshake*) es el paso fundamental de esta coordinación. Cuando MCP inicializa una conexión, va más allá de simplemente abrir un socket intercambiando un mensaje de inicialización JSON-RPC. Durante este intercambio, el servidor envía un objeto de capacidades, un manifiesto estructurado que define exactamente qué características, como herramientas o recursos específicos, admite el servidor. Esta negociación permite que los clientes sigan siendo genéricos, ya que no requieren lógica codificada de forma fija para cada herramienta específica. En su lugar, adaptan su interfaz y comportamiento en tiempo real según las funciones declaradas por el servidor, lo que hace que el sistema sea altamente modular y preparado para el futuro. Ahora, con una comprensión clara de las capacidades de MCP y el proceso de negociación que establece el contrato operativo entre el cliente y el servidor, estamos listos para poner en práctica esta teoría.

---

### Sección 3: Construcción de un Servidor MCP con Node.js, Express y Genkit

Ahora pongámonos manos a la obra. Construiremos una aplicación Express que actúe como un servidor MCP, utilizando Genkit para gestionar la lógica de negocio. MCP ofrece una capa de comunicación estandarizada y Genkit proporciona un marco potente para aprovecharla.

Para comenzar, inicialice un nuevo proyecto npm ejecutando `npm init -y` en su terminal. Este comando crea automáticamente un archivo `package.json` con la configuración predeterminada. Dado que estamos usando TypeScript, también necesitará instalar las dependencias necesarias:

```bash
npm install genkit genkitx-mcp @modelcontextprotocol/sdk
npm install express @types/express
npm install -D typescript tsx @types/node
```

Aquí hay una breve explicación de las dependencias:

- `genkit`: La biblioteca principal del framework Genkit utilizada para crear aplicaciones impulsadas por IA.
- `genkitx-mcp`: Un plugin que integra Genkit con MCP.
- `@modelcontextprotocol/sdk`: El SDK oficial para implementar servidores y clientes MCP.
- `express`: Un framework de aplicaciones web minimalista y flexible para Node.js utilizado para alojar el servidor.
- `@types/express`: Proporciona definiciones de tipos para Express, lo que permite el autocompletado y la comprobación de tipos.
- `typescript` / `tsx` / `@types/node`: Herramientas de desarrollo para ejecutar y comprobar tipos de TypeScript en Node.

Este proyecto se ejecuta en Express, un framework de aplicaciones web minimalista para Node.js, para alojar el servidor MCP y gestionar las peticiones HTTP entrantes.

Ahora, recorramos el archivo `index.ts` paso a paso, explicando cada parte a medida que la encontramos.

Primero, comenzamos importando los módulos necesarios:

```typescript
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import express, { type Request, type Response } from 'express';
import { genkit, z } from 'genkit';
import { mcpServer } from 'genkitx-mcp';
```

Aquí incorporamos cuatro módulos esenciales:

- `StreamableHTTPServerTransport` del SDK de MCP, que es responsable de gestionar la comunicación basada en HTTP entre nuestro servidor y los clientes.
- `express` para crear el propio servidor web, junto con sus tipos `Request` y `Response`.
- `genkit` y `z` (Zod), la biblioteca de validación de esquemas de Genkit, que son fundamentales para definir nuestro marco de IA y estructuras de datos.
- `mcpServer` de `genkitx-mcp`, un plugin que nos ayuda a crear el servidor compatible con MCP.

A continuación, inicializamos la instancia de Genkit:

```typescript
const ai = genkit({
  plugins: [googleAI({ apiKey: 'ENV_VARIABLE_HERE' })],
});
```

Esta línea inicializa la instancia de Genkit. En un entorno de producción, normalmente también incluiría varios plugins aquí para modelos de IA específicos (como Gemini de Google) u otras integraciones que su aplicación pueda necesitar.

Ahora, definamos una herramienta utilizando Genkit:

En el siguiente código se utiliza `defineTool()`. Es una API de Genkit diseñada para crear funciones atómicas y reutilizables que realizan tareas específicas. Las herramientas suelen ser invocadas por modelos de IA durante su proceso de razonamiento, por ejemplo, cuando un modelo necesita obtener datos, realizar cálculos o interactuar con servicios externos. Las herramientas deben ser operaciones enfocadas y deterministas con entradas y salidas claras. Son perfectas para acciones como leer archivos, consultar bases de datos o llamar a APIs. En el contexto de MCP, las herramientas expuestas a través de un servidor MCP pasan a estar disponibles para que los modelos de IA las utilicen como parte de su conjunto de herramientas de resolución de problemas.

```typescript
ai.defineTool(
  {
    name: 'readPdfFromGoogleStorageBucket',
    description: 'Reads a PDF file from a Google Cloud Storage bucket',
    inputSchema: z.object({
      fileName: z.string().describe('The path to the file in the bucket'),
    }),
    outputSchema: z.string(),
  },

  async ({ fileName }) => {
    // Implementation to read from GCS would go here
    // For this example, we'll return a mock response
    return `Content of ${fileName}`;
  }
);
```

Aquí, usamos `ai.defineTool()` para crear una herramienta reutilizable llamada `readPdfFromGoogleStorageBucket`. Esto demuestra el diseño basado en esquemas de Genkit:

- **Esquema de entrada (*Input schema*)**: Usamos Zod (`z.object`) para definir y validar el parámetro de entrada requerido `fileName`. El método `.describe()` agrega documentación, lo que ayuda a los modelos de IA a comprender cómo utilizar la herramienta correctamente.
- **Esquema de salida (*Output schema*)**: Especificamos que la herramienta devolverá una cadena.
- **Implementación**: La función asíncrona recibe la entrada validada. En una aplicación del mundo real, esta función interactuaría con Google Cloud Storage para leer el PDF. Para este ejemplo, devuelve una respuesta simulada (*mock*).

Esta herramienta `readPdfFromGoogleStorageBucket` estará disponible para cualquier modelo de IA o cliente conectado a través de nuestro servidor MCP, lo que les permitirá solicitar contenido PDF de los buckets de Google Cloud Storage.

A continuación, creamos el servidor MCP:

```typescript
// Create MCP server using genkitx-mcp plugin.
// It automatically discovers tools defined on 'ai'
const mcp = mcpServer(ai, { name: 'pdf-reader', version: '0.0.1' });
```

La función `mcpServer()` del plugin `genkitx-mcp` crea una instancia de servidor compatible con MCP. El servidor descubre y expone automáticamente todas las herramientas definidas en nuestra instancia de Genkit, haciéndolas accesibles a través de MCP. El servidor está configurado con un nombre (`"pdf-reader"`) y una versión (`"0.0.1"`) para su identificación.

Luego, configuramos la aplicación Express.js:

```typescript
const app = express();
```

Esta línea inicializa nuestra aplicación Express.js, que servirá como servidor web para nuestra funcionalidad MCP.

Ahora, veamos el endpoint único para la comunicación MCP:

```typescript
// Single endpoint for MCP Streamable HTTP transport
// In a real app you should use `try/catch` for resilient, 500-level error handling.
app.all('/mcp', async (req: Request, res: Response) => {
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on('close', () => {
    transport.close();
  });

  await mcp.server!.connect(transport);
  await transport.handleRequest(req, res, req.body);
});
```

Toda la comunicación de MCP se gestiona a través del endpoint `/mcp`. Aquí hay un desglose de cómo funciona:

- **Capa de transporte**: Para cada petición entrante, se crea un nuevo `StreamableHTTPServerTransport`. Este componente es crucial para manejar la comunicación bidireccional y continua en la que se basa MCP.
- **Gestión de recursos**: Para evitar fugas de memoria, se añade un listener al evento `res.on('close')`. Esto asegura que la capa de transporte se cierre y limpie adecuadamente tan pronto como se complete la respuesta HTTP.
- **Procesamiento de peticiones**: El servidor MCP utiliza este transporte para conectarse y procesar la petición entrante. Maneja todas las tareas necesarias, como invocar herramientas y devolver resultados, todo de acuerdo con el estándar MCP.

Finalmente, con `npx tsx index.ts`, podemos iniciar el servidor MCP:

```typescript
app.listen(3000, () => {
  console.log(`MCP server listening on http://localhost:3000`);
});
```

Esta línea le indica a nuestra aplicación Express que comience a escuchar peticiones HTTP entrantes en el puerto 3000. Una vez en ejecución, los clientes MCP (como Google Antigravity, IDEs con soporte MCP o aplicaciones personalizadas) pueden conectarse e invocar la herramienta `readPdfFromGoogleStorageBucket` a través de la interfaz estandarizada de MCP.

Esta arquitectura permite que los modelos de IA interactúen sin problemas con sus herramientas personalizadas sin necesidad de comprender los detalles de implementación subyacentes; en su lugar, simplemente se comunican a través del protocolo MCP. Para comprender cómo probar sus herramientas dentro de este marco, veamos cómo podemos utilizar MCP Inspector para probar nuestro servidor MCP.

---

### Sección 4: Uso de MCP Inspector para Probar Nuestro Servidor MCP

Si MCP es el idioma, MCP Inspector es el corrector ortográfico, la guía gramatical y la herramienta de examen de práctica, todo en uno. Es un programa visual y sencillo que permite a los desarrolladores probar sus herramientas compatibles con MCP en un entorno seguro y controlado. En lugar de conectar una IA en vivo, el desarrollador utiliza Inspector para actuar como la IA. Esto les permite ver exactamente cómo se comportará su herramienta, detectar errores y corregir problemas de antemano.

*(Figura 8.3: Interfaz de @modelcontextprotocol/inspector)*

Examinemos los componentes clave de esta interfaz tras seleccionar la opción Streamable HTTP:

- **Campo URL (flecha superior izquierda)**: Aquí es donde introduce la URL del servidor MCP que desea inspeccionar. La URL está configurada en `http://localhost:3000/mcp`, lo que indica que el inspector está configurado para conectarse a un servidor MCP local que se ejecuta en el puerto 3000. Esto es crucial para establecer la conexión con el sistema que desea monitorizar o depurar.
- **Pestaña Auth (flecha superior derecha)**: En esta pestaña se configuran los detalles de autenticación necesarios para conectarse al servidor MCP. Si su servidor MCP requiere credenciales (como un nombre de usuario y contraseña o una clave de API), las introduce aquí. Esto garantiza un acceso seguro al servidor, especialmente en entornos de producción donde el acceso no autorizado podría representar un riesgo.
- **Estado Connected (flecha inferior izquierda)**: Este indicador muestra el estado de conexión actual con el servidor MCP. Indica claramente `Connected` y probablemente esté acompañado de un punto verde o una señal visual similar, lo que significa que MCP Inspector ha establecido con éxito una conexión con el servidor especificado en el campo URL. Este estado es vital para confirmar que el inspector está recibiendo datos activamente y puede interactuar con el servidor MCP.

El inspector le permite profundizar en los detalles de cada función. Puede inspeccionar su "esquema" (*schema*), el modelo que le indica a la IA qué hace la herramienta, qué información necesita para funcionar y qué tipo de respuesta esperar. Esto asegura que no haya malentendidos entre la IA y la herramienta.

La característica más potente es que puede ejecutar manualmente cualquier función, introduciendo diferentes datos para ver qué sucede. ¿Desea ver si su herramienta de conversión de moneda maneja los decimales correctamente, o qué hace cuando introduce texto en lugar de un número? El inspector le permite probar estos escenarios y ver la respuesta sin procesar al instante, lo que facilita el diagnóstico y la corrección de errores.

Comenzar es increíblemente sencillo. No necesita instalar ningún software pesado; puede ejecutar el siguiente comando desde una nueva terminal para iniciar Inspector en su navegador web:

```bash
npx @modelcontextprotocol/inspector
```

El servidor principal debe seguir ejecutándose en la primera terminal. Este comando descarga temporalmente la versión más reciente de Inspector y la abre, lista para que se conecte a su servidor local o remoto.

Al proporcionar este entorno de prueba seguro y fácil de usar, MCP Inspector ayuda a garantizar que cuando finalmente conectemos nuestra IA con el mundo exterior, pueda hacerlo de manera confiable, predecible y segura. Es un paso crucial para construir no solo una IA más potente, sino también una más confiable.

Ahora podemos probar el servidor MCP para verificar que todo funcione correctamente:

1. En la interfaz principal, busque la sección **Tools**. Dentro de esta sección, busque `readPdfFromGoogleStorageBucket`.
2. Una vez que haya seleccionado `readPdfFromGoogleStorageBucket`, verá un campo etiquetado como `filename*`. Puede insertar el nombre del archivo allí.
3. Haga clic en el botón **Run Tool**.
4. Después de ejecutar la herramienta, la sección **Tool Result** debería mostrar `Success` seguido de `Content of my-pdf-path`. Esto indica que la herramienta se ejecutó con éxito.

*(Figura 8.4: Prueba del servidor MCP)*

Excelente, la respuesta es la esperada. Ahora podemos implementar el lado de Angular para conectarlo con el servidor MCP.

---

### Sección 5: Integración del Frontend de Angular con el Backend de MCP

Llegados a este punto, podemos aprovechar lo que ya aprendimos en el capítulo anterior, que es llamar a un endpoint en el servidor Angular desde nuestra UI. Luego, el lado del servidor se comunicará con el MCP. Esto garantiza la seguridad del sistema porque no expondremos información confidencial como la dirección de nuestro servidor MCP o el nombre de la herramienta que se llamará para leer PDFs de nuestro bucket en la nube.

Primero, es necesario instalar la biblioteca dedicada con el comando:

```bash
npm i @modelcontextprotocol/sdk
```

A continuación viene la implementación. Hay dos implementaciones, ambas utilizando Angular: una para la UI y la otra para el servidor.

Aquí está la implementación del componente Angular, que demuestra cómo realizar condicionalmente una petición HTTP según el valor de una señal:

```typescript
fileName = signal<string>('');

resource = httpResource(() =>
  this.fileName().length
    ? {
        url: '/api/read-pdf',
        method: 'POST',
        body: { fileName: this.fileName() },
      }
    : undefined
);
```

Este código define una señal `fileName` que contiene un valor de tipo string, inicializado como una cadena vacía. El `resource` es un `httpResource` que crea dinámicamente una configuración de petición HTTP: específicamente, si la señal `fileName` tiene una longitud mayor que cero, construye una petición POST a `/api/read-pdf` con un cuerpo que contiene el nombre del archivo; de lo contrario, se evalúa como `undefined`, lo que significa que no se realizará ninguna petición HTTP.

La implementación del lado del servidor MCP se demuestra en este archivo `server.ts`. Esta configuración permite que el cliente interactúe con el servidor para operaciones como la lectura de archivos PDF:

```typescript
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const app = express(); // already present
app.use(express.json());

const transport = new StreamableHTTPClientTransport(
  new URL('http://localhost:3000/mcp')
);

// Wait for a client connection before processing.
const client = new Client({
  name: 'mcp-client',
  version: '1.0.0',
});

await client.connect(transport);

app.post('/api/read-pdf', async (req, res) => {
  const { fileName } = req.body;
  // Always validate fileName before calling tools to prevent errors.
  if (!fileName) {
    return res.status(400).json({ error: "fileName is required" });
  }
  const result = await client.callTool({
    name: 'readPdfFromGoogleStorageBucket',
    arguments: { fileName },
  });
  res.json(result);
});
```

Este código configura un servidor Express.js para interactuar con el cliente MCP. Comienza importando `Client` y `StreamableHTTPClientTransport` de la biblioteca `@modelcontextprotocol/sdk`, que son componentes necesarios para establecer la comunicación con un servicio MCP. La aplicación Express, ya inicializada como `app`, está configurada para analizar las peticiones JSON entrantes usando `app.use(express.json())`.

Luego se crea una instancia de `StreamableHTTPClientTransport`, especificando la URL `http://localhost:3000/mcp` como el endpoint para el servicio MCP. A continuación, se instancia un nuevo `Client` con el nombre `mcp-client` y la versión `1.0.0`. Posteriormente, el cliente se conecta al servicio MCP utilizando el transporte configurado previamente.

Finalmente, el código define un endpoint POST `/api/read-pdf`, que maneja peticiones de forma asíncrona, extrae un `fileName` del cuerpo de la petición y luego usa el cliente MCP conectado para llamar a una herramienta llamada `readPdfFromGoogleStorageBucket` con el `fileName` proporcionado como argumento, antes de enviar el resultado de vuelta como una respuesta JSON.

Para garantizar que esta integración sea robusta y mantenible, es esencial seguir las pautas establecidas. Esto nos lleva a las consideraciones críticas para el cumplimiento de MCP y las mejores prácticas.

---

### Sección 6: Cumplimiento de MCP y Buenas Prácticas

Construir un sistema que funcione es solo la mitad de la batalla; construir un sistema que sea seguro, escalable y cumpla con los estándares es lo que distingue un prototipo de un producto profesional. Al trabajar con MCP y Express, hay varias consideraciones críticas a tener en cuenta para evitar errores comunes:

- **La seguridad es la prioridad absoluta**: Dado que el servidor MCP expone herramientas que pueden interactuar con el mundo real (bases de datos, sistemas de archivos, APIs externas), es fundamental implementar una validación de entrada rigurosa. Aunque Genkit y Zod proporcionan una primera capa de control de tipos de datos, nunca debemos confiar ciegamente en lo que el modelo "decide" enviar. Es una buena práctica implementar una capa de autorización que verifique si el usuario actual realmente tiene permiso para ejecutar esa herramienta específica. Además, las claves de API o las credenciales confidenciales nunca deben exponerse directamente a través de los recursos de MCP; estas deben permanecer confinadas al entorno del servidor (variables de entorno) y ser utilizadas internamente por las herramientas.
- **Gestión de errores y alucinaciones**: Los modelos de lenguaje a veces pueden "inventar" llamadas a herramientas inexistentes o pasar parámetros incorrectos. Un servidor MCP robusto debe interceptar estos casos. Si se solicita una herramienta inexistente, el servidor debe responder con un error estandarizado, permitiendo que el modelo (o cliente) se corrija a sí mismo en lugar de bloquear todo el proceso de Node.js. El uso de bloques `try-catch` granulares dentro de las definiciones de herramientas en Genkit es esencial para mantener la estabilidad.
- **Rendimiento y escalabilidad**: Debemos recordar que Express ejecuta código de servidor para cada petición. Es aconsejable configurar tiempos de espera (*timeouts*) adecuados y gestionar desconexiones limpias de clientes. Si la aplicación necesita escalar a través de múltiples instancias de servidor, la gestión de la memoria del estado de la conversación se vuelve compleja. MCP está diseñado para ser lo más *stateless* posible, pero si su herramienta requiere mantener el contexto a través de múltiples llamadas, deberá confiar en una base de datos externa o en una caché distribuida en lugar de en la memoria local del servidor.
- **Cumplimiento de la especificación MCP para garantizar la interoperabilidad**: El protocolo está evolucionando. Es importante seguir las actualizaciones de la especificación oficial y utilizar SDKs mantenidos por la comunidad o los creadores del protocolo. Asegúrese de implementar correctamente los métodos obligatorios del protocolo y gestionar adecuadamente las versiones de la API. Un servidor con buen comportamiento respeta los contratos definidos, lo que garantiza que no solo pueda ser utilizado por su frontend de Angular, sino también en el futuro por otros clientes de IA que aún ni siquiera ha imaginado. Adoptar estas mejores prácticas no es burocracia técnica; es la inversión que garantiza que su arquitectura sea resiliente, segura y esté lista para el ecosistema de IA del mañana.

---

### Sección 7: Resumen

En este capítulo, hemos recorrido un territorio nuevo y fascinante, cerrando la brecha entre el desarrollo frontend tradicional y las arquitecturas modernas de agentes de IA. Comenzamos desglosando el concepto del Protocolo de Contexto de Modelo (*Model Context Protocol*), comprendiendo cómo actúa como un estándar universal, como un puerto USB, para conectar modelos de IA a herramientas y datos propietarios, resolviendo así el problema de la fragmentación en la integración.

Luego pusimos la teoría en práctica, configurando un servidor Express impulsado por Genkit. Aprendió que Express no es solo para servir el HTML de Angular, sino que puede actuar como un anfitrión sofisticado para servicios de IA. Finalmente, cerramos el círculo integrando el frontend, creando una interfaz reactiva capaz de manejar flujos de datos asíncronos e interacciones complejas, teniendo siempre presentes las mejores prácticas de seguridad y cumplimiento normativo para garantizar que nuestras aplicaciones no solo sean inteligentes, sino también robustas y seguras.

Ahora posee las habilidades para construir un sistema verdaderamente integrado donde la IA actúa como un operador capaz dentro de su infraestructura de software. Este capítulo marca un punto de inflexión: ya no solo está "usando" IA, la está "arquitecturando".

En el próximo capítulo, aprovechará esta sólida base para explorar escenarios aún más avanzados, como el uso de la Generación Aumentada por Recuperación (*Retrieval-Augmented Generation* o RAG), una técnica de IA que combina LLMs con bases de conocimiento externas para proporcionar respuestas más precisas y actualizadas. Esto incluirá ejemplos de integración con bases de datos como Firestore para gestionar y recuperar información de manera efectiva.

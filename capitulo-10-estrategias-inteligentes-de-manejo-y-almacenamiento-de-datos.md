# Parte 3: Construcción de Aplicaciones de IA con Angular y Genkit

## Capítulo 10: Estrategias Inteligentes de Manejo y Almacenamiento de Datos

En este capítulo, analizaremos la gestión eficaz de los datos generados y consumidos por su aplicación de IA. La capacidad de una aplicación de IA para funcionar de manera óptima, escalar y ofrecer resultados precisos depende en gran medida de la solidez de sus estrategias de gestión y almacenamiento de datos.

Aquí, profundizaremos en cómo elegir las bases de datos más adecuadas, implementar técnicas eficientes de almacenamiento de datos y abordar cuestiones críticas relacionadas con la privacidad y la seguridad de los datos. Exploraremos varias opciones de bases de datos, incluidos los sistemas SQL y NoSQL, discutiremos las técnicas de modelado de datos más adecuadas para aplicaciones de IA y describiremos estrategias para optimizar los patrones de acceso a los datos, garantizando así un alto rendimiento y escalabilidad.

Al final de este capítulo, comprenderá cómo optimizar el enfoque de datos de su aplicación de IA, enriquecido con consideraciones avanzadas y las mejores prácticas de la industria.

Por lo tanto, en este capítulo cubriremos los siguientes temas:

- Elección de la base de datos adecuada: SQL vs. NoSQL
- Modelado de datos para aplicaciones de IA
- Implementación de estrategias de almacenamiento de datos

---

### Sección 1: Elección de la Base de Datos Adecuada: SQL vs. NoSQL

La selección de la base de datos es una decisión clave que puede afectar significativamente el rendimiento, la escalabilidad, la flexibilidad y el coste de su aplicación de IA. No existe una solución única para todos los casos: la mejor opción depende de los requisitos específicos de su proyecto, los datos que pretende gestionar y los patrones de acceso previstos. En esta sección, analizaremos las bases de datos relacionales (SQL) y no relacionales (NoSQL), explorando sus puntos fuertes, casos de uso y consideraciones clave para aplicaciones impulsadas por IA.

#### Bases de datos relacionales (SQL): Tradición y estructura

Las bases de datos relacionales, basadas en el modelo relacional, han sido la piedra angular de la gestión de datos durante décadas. Utilizan tablas predefinidas con esquemas rígidos para organizar los datos en filas y columnas. Las relaciones entre tablas se definen a través de claves primarias y foráneas, lo que garantiza la integridad referencial. SQL (*Structured Query Language*) es el lenguaje estándar para interactuar con estas bases de datos, lo que permite la definición, manipulación y consulta de datos.

Estas son algunas de las características y ventajas clave de las bases de datos relacionales:

- **Esquema rígido e integridad referencial**: Las bases de datos relacionales requieren que los datos se ajusten a un esquema predefinido, lo que ayuda a garantizar la coherencia en todos los registros. Las claves primarias y foráneas imponen relaciones entre tablas y ayudan a evitar registros no válidos o huérfanos, lo que puede ser particularmente útil en flujos de trabajo relacionados con la IA, donde los datos consistentes y bien vinculados respaldan un entrenamiento y análisis fiables. Por ejemplo, en un sistema de recomendación, las compras se pueden asociar de forma coherente con usuarios válidos y recomendaciones de productos.
- **Transacciones ACID para la coherencia**: Las bases de datos SQL siguen los principios ACID (atomicidad, consistencia, aislamiento y durabilidad), que ayudan a garantizar que los datos sigan siendo fiables incluso durante operaciones simultáneas o fallos del sistema. Esto es importante al gestionar datos como metadatos de modelos, conjuntos de datos etiquetados o comentarios de usuarios, donde la precisión y la integridad son fundamentales.
- **El poder expresivo de SQL**: SQL proporciona una forma declarativa y estandarizada de trabajar con datos. Su compatibilidad con combinaciones (*joins*), agregaciones, filtrado y agrupamiento lo hace ideal para tareas de preparación de datos, incluida la extracción y transformación de características. Estas capacidades permiten dar forma a los datos en los formatos utilizados habitualmente por los modelos de aprendizaje automático.
- **Escalabilidad vertical y sus implicaciones**: Las bases de datos relacionales suelen escalar aumentando los recursos de un único servidor, como la CPU, la memoria o la capacidad de almacenamiento. En la Figura 10.1, podemos ver este escalado vertical en las bases de datos, donde su estado inicial se mejora agregando más CPU, almacenamiento (SSD/HDD) y RAM. El resultado es una máquina de base de datos más potente y escalada con mayores capacidades de memoria, computación y E/S:

*(Figura 10.1: Escalado vertical)*

Este enfoque puede funcionar bien para cargas de trabajo moderadas o casos de uso que dependen del acceso de baja latencia a una única instancia de base de datos. Sin embargo, se vuelve menos práctico a medida que crecen los volúmenes de datos, particularmente en sistemas de IA a gran escala, ya que los costes de escalado aumentan y eventualmente se aplican los límites de hardware. Dicho esto, para casos de uso como el almacenamiento de metadatos de modelos, datos de configuración, registros de auditoría o conjuntos de datos de tamaño pequeño a mediano que requieren una coherencia estricta, una base de datos SQL escalada verticalmente suele ser suficiente y relativamente sencilla de operar.

#### Ejemplos comunes de bases de datos SQL

Aquí hay algunos ejemplos comunes de bases de datos SQL:

- **PostgreSQL**: Una potente base de datos relacional de código abierto conocida por su solidez, extensibilidad y cumplimiento de los estándares SQL. Excelente para cargas de trabajo complejas y almacenamiento de datos geoespaciales o JSONB.
- **MySQL**: Otra base de datos relacional de código abierto muy popular, conocida por su facilidad de uso y rendimiento. Ampliamente utilizada en aplicaciones web.
- **Oracle Database**: Una base de datos comercial líder en el mercado conocida por sus capacidades empresariales, escalabilidad y fiabilidad.
- **Microsoft SQL Server**: La solución de base de datos de Microsoft, con un sólido ecosistema de herramientas e integración con otros productos de Microsoft.

#### Escenarios de IA donde SQL sobresale

En los sistemas de IA, SQL se utiliza a menudo en almacenes de características (*feature stores*) para gestionar metadatos, definiciones de esquemas, lógica de cálculo y referencias a datos sin procesar, así como para almacenar características relacionales estructuradas, como datos demográficos de los usuarios. Esto respalda el control de versiones y la recuperación tanto para el entrenamiento del modelo como para la inferencia.

SQL también se utiliza habitualmente en flujos de trabajo de auditoría y gobernanza, donde los requisitos de trazabilidad y coherencia lo hacen adecuado para almacenar registros de entrenamiento, versiones de modelos, ajustes de configuración y registros de decisiones. Estas capacidades ayudan a respaldar las necesidades de cumplimiento normativo, análisis e informes.

Además, SQL frecuentemente sustenta aplicaciones OLTP que incorporan funcionalidad de IA, proporcionando datos coherentes y actualizados para escenarios en tiempo real, como la generación de recomendaciones basadas en la actividad activa del usuario, sin sacrificar la integridad de los datos ni la estabilidad del sistema.

Utilice SQL cuando la estructura de sus datos sea estable y cuando las relaciones entre entidades sean complejas y vitales. Si no puede permitirse perder un solo registro, o si la coherencia de los datos tiene una prioridad más alta que la latencia de escritura absoluta, permanezca en el mundo relacional. Las herramientas de administración consolidadas de SQL son potentes y encontrar desarrolladores experimentados es sencillo.

#### Bases de datos no relacionales (NoSQL): Flexibilidad y escalabilidad horizontal

Las bases de datos NoSQL (*Not Only SQL*) surgieron en respuesta a las limitaciones de las bases de datos relacionales, particularmente en torno a la escalabilidad horizontal, la flexibilidad del esquema y el trabajo con grandes cantidades de datos no estructurados o semiestructurados. En lugar de seguir estrictamente el modelo relacional y las garantías ACID completas, los sistemas NoSQL utilizan diseños alternativos que favorecen la flexibilidad y el funcionamiento distribuido. Como resultado, muchas bases de datos NoSQL priorizan la disponibilidad y la tolerancia a particiones sobre la consistencia estricta, lo que normalmente resulta en la aceptación de la consistencia eventual.

Las bases de datos NoSQL se agrupan comúnmente en varias categorías, cada una adecuada para diferentes modelos de datos y casos de uso, muchos de los cuales son relevantes para las cargas de trabajo de IA:

- **Bases de datos orientadas a documentos (*Document-oriented databases*)**, como MongoDB y Couchbase, almacenan datos como documentos de tipo JSON con esquemas flexibles. Este enfoque funciona bien para casos de uso de IA donde las estructuras de datos pueden variar, como el almacenamiento de salidas de modelos procedentes de análisis de sentimiento o extracción de entidades. También se utilizan habitualmente para registros y telemetría de sistemas de IA, comentarios de usuarios con campos opcionales y datos de entrenamiento preprocesados donde cada documento representa un único ejemplo de entrenamiento con su propio conjunto de características y etiquetas.
- **Bases de datos clave-valor (*Key-value databases*)**, incluidas Redis y DynamoDB, utilizan un modelo clave-valor simple optimizado para operaciones rápidas de lectura y escritura. Su baja latencia las hace útiles en canalizaciones de IA para tareas como el almacenamiento en caché de características o predicciones de modelos, el almacenamiento de recomendaciones precalculadas o el funcionamiento como un almacén de características en memoria. También son muy adecuadas para contadores y agregaciones ligeras utilizadas en sistemas en tiempo real.
- **Bases de datos de familias de columnas (*Column-family databases*)**, como Cassandra y HBase, están diseñadas para manejar conjuntos de datos muy grandes distribuidos en muchos nodos. Al organizar los datos por columnas, permiten un acceso eficiente a series de datos específicas, lo que resulta útil para datos de series temporales como lecturas de sensores o registros de clics (*clickstream*). A menudo se utilizan como backends de almacenamiento para análisis a gran escala y procesamiento de datos que respaldan modelos predictivos o de detección de anomalías.
- **Bases de datos de grafos (*Graph databases*)**, como Neo4j, están diseñadas para modelar y consultar relaciones entre entidades. Se utilizan en escenarios donde las conexiones entre puntos de datos son fundamentales, incluidos los sistemas de recomendación, la detección de fraudes y las aplicaciones de grafos de conocimiento que dependen del análisis basado en relaciones.

#### Escalabilidad horizontal y consistencia BASE

Las bases de datos NoSQL a menudo se diseñan teniendo en cuenta entornos distribuidos a gran escala. Una característica común es la escalabilidad horizontal, donde los datos se distribuyen entre múltiples máquinas en lugar de concentrarse en un solo servidor. Esto facilita la gestión de conjuntos de datos muy grandes y el soporte de cargas de trabajo de alto rendimiento, que son comunes en big data y sistemas de IA a gran escala.

Para respaldar este nivel de escalabilidad y rendimiento, muchas bases de datos NoSQL siguen el modelo BASE (*Basically Available, Soft State, Eventually Consistent*) en lugar de los estrictos principios ACID que mencionamos anteriormente. Esto supone un cambio desde diseños de un solo servidor y fuertemente consistentes hacia arquitecturas construidas para sistemas distribuidos. Como resultado, es posible que los datos no sean inmediatamente consistentes en todos los nodos, pero se vuelven consistentes con el tiempo.

Para muchos casos de uso de IA, esta compensación es razonable. Los flujos de trabajo de entrenamiento normalmente no dependen de una consistencia inmediata, ya que pequeños retrasos en la propagación de datos rara vez afectan a la calidad del modelo. Durante la inferencia, el énfasis en la alta disponibilidad y la baja latencia que ofrecen los sistemas orientados a BASE puede ser más importante que la consistencia estricta, lo que ayuda a satisfacer los requisitos en tiempo real de las aplicaciones modernas de IA.

*(Figura 10.2: Escalado horizontal)*

La Figura 10.2 ilustra el escalado horizontal, el proceso de transición de una base de datos desde un estado inicial de un solo nodo a un estado en clúster. Al agregar más nodos, la base de datos logra una mayor disponibilidad a través de la agrupación en clústeres.

#### Escenarios de IA donde NoSQL sobresale

En los sistemas de IA, las bases de datos NoSQL se utilizan a menudo en situaciones donde los modelos relacionales son menos convenientes, particularmente durante el desarrollo iterativo o a escalas mayores. Sus modelos de datos flexibles pueden ayudar a gestionar salidas variadas y de estructura flexible provenientes de tareas como el análisis de sentimientos, la extracción de entidades o la construcción de grafos de conocimiento. También se utilizan habitualmente para almacenar metadatos de imágenes y vídeos, donde las estructuras de datos pueden diferir según el contenido o los pasos de procesamiento. Esta flexibilidad puede ser útil cuando los esquemas cambian con el tiempo, respaldando la experimentación y el desarrollo incremental sin migraciones frecuentes.

Además de la estructura, los sistemas de IA frecuentemente necesitan manejar volúmenes de datos crecientes y flujos de datos continuos. Las arquitecturas NoSQL suelen estar diseñadas para escalar horizontalmente agregando nodos, lo que puede ayudar a acomodar conjuntos de datos en crecimiento y entradas continuas (*streaming*). Esto las hace adecuadas para almacenar grandes conjuntos de datos de entrenamiento o ingerir datos que se generan continuamente.

Los requisitos de rendimiento también juegan un papel importante. Muchos sistemas NoSQL están optimizados para patrones de acceso específicos, como búsquedas rápidas basadas en claves o recuperación de documentos. Estas características a menudo se aprovechan en almacenes de características o canalizaciones en tiempo real, donde las características se ingieren de fuentes como datos de secuencias de clics o sensores y deben recuperarse rápidamente durante la inferencia.

Finalmente, las bases de datos NoSQL se pueden utilizar para almacenar salidas de modelos generativos, como texto, imágenes o audio, donde tanto la estructura como el tamaño pueden variar entre registros.

No caiga en la trampa de usar NoSQL solo porque está de moda. Utilícelo si tiene un problema de escalabilidad específico (volumen de datos o tráfico) que una base de datos relacional no puede manejar, o si la naturaleza de sus datos es inherentemente no estructurada y polimórfica. A menudo, la mejor solución es una arquitectura políglota: SQL para datos centrales "convencionales" (usuarios, facturas) y NoSQL para datos de IA voluminosos y "calientes" (registros de conversaciones, vectores, cachés de inferencia).

Por lo tanto, las bases de datos NoSQL son cruciales para las aplicaciones de IA que requieren modelos de datos flexibles, escalabilidad horizontal extrema y operaciones de alto rendimiento para datos diversos, de rápida evolución y de gran volumen. La elección entre SQL y NoSQL para una aplicación de IA no siempre es binaria. A menudo, una arquitectura híbrida que combina diferentes tipos de bases de datos resulta ser la solución más eficaz.

#### Arquitecturas híbridas y persistencia políglota

En muchas aplicaciones de IA complejas, el mejor enfoque es utilizar una combinación de bases de datos, un concepto conocido como persistencia políglota (*polyglot persistence*). La persistencia políglota implica aprovechar diferentes tecnologías de bases de datos en la misma base de código, lo que permite que las aplicaciones de IA manejen diferentes requisitos de datos de manera eficiente. Esto significa que se elige la base de datos más adecuada para cada tipo de datos específico o requisito de la aplicación.

Por ejemplo, considere una arquitectura híbrida diseñada para un sistema de recomendación, que podría aprovechar los siguientes tipos de bases de datos:

- **Base de datos relacional (PostgreSQL)**: Almacena perfiles de usuario, historial de pedidos y metadatos de productos (nombre, categoría, precio). Estos datos están estructurados y requieren una fuerte consistencia.
- **Base de datos de documentos (MongoDB)**: Almacena las interacciones de los usuarios (clics, vistas, reseñas) y las recomendaciones generadas por los modelos. Estos datos pueden tener esquemas variables y requieren flexibilidad.
- **Base de datos de grafos (Neo4j)**: Modela la red de interacciones entre usuarios y productos ("los usuarios que compraron esto también compraron aquello") y las relaciones entre productos similares. Excelente para algoritmos de recomendación basados en grafos.
- **Almacenamiento de objetos (Google Cloud Storage / Amazon S3)**: Almacena modelos de IA entrenados, conjuntos de datos de entrenamiento sin procesar (imágenes, vídeos, documentos) y puntos de control (*checkpoints*) del modelo. Ideal para grandes volúmenes de datos no estructurados a bajo coste y alta durabilidad.

La clave para una arquitectura políglota exitosa es una definición clara del rol de cada base de datos, minimizando la duplicación innecesaria de datos y asegurando que los flujos de datos entre los sistemas estén bien definidos y automatizados.

#### ¿SQL o NoSQL?

La elección entre SQL y NoSQL depende de las necesidades de diseño de la aplicación específica. Las bases de datos relacionales ofrecen solidez, integridad y potentes capacidades de consulta para datos estructurados y relacionales. Las bases de datos NoSQL ofrecen flexibilidad, escalabilidad horizontal y alto rendimiento para varios tipos de datos no estructurados o semiestructurados y cargas de trabajo específicas. Una comprensión clara de sus requisitos de datos, patrones de acceso y objetivos de escalabilidad le guiará hacia la mejor combinación de tecnologías de bases de datos para su aplicación de IA.

Una vez tomada la decisión fundamental sobre la base de datos, el siguiente paso implica adaptar su enfoque al modelado de datos para satisfacer las demandas únicas de las aplicaciones de IA.

---

### Sección 2: Modelado de Datos para Aplicaciones de IA

El modelado de datos para IA es diferente del modelado tradicional, que generalmente se centraba en la normalización. El objetivo principal de la normalización era reducir la redundancia de datos, ahorrar espacio en disco y garantizar que cada dato existiera en un solo lugar. Sin embargo, en los sistemas de IA, mientras que el espacio en disco es ahora un coste marginal (unos pocos centavos por GB), el tiempo de cálculo, la latencia de red y la velocidad de respuesta al usuario se han convertido en los recursos más valiosos y costosos.

Esto es particularmente importante porque las aplicaciones de IA, especialmente aquellas que interactúan directamente con los usuarios (como chatbots o sistemas de recomendación en tiempo real), requieren respuestas casi instantáneas.

Este cambio significa que debemos repensar cómo abordamos las aplicaciones de IA, particularmente con respecto a la desnormalización y la privacidad en nuestras arquitecturas de datos.

#### De la normalización a la desnormalización estratégica

Para las aplicaciones de IA, optimizar la recuperación rápida de datos (optimización de lectura) es crucial. Cuando un usuario interactúa con una IA, como un chatbot, el sistema necesita acceder a todo el contexto relevante al instante. Este contexto puede incluir conversaciones pasadas, preferencias del usuario o historial de compras, todo lo cual se utiliza para personalizar la respuesta de la IA.

Si el sistema tuviera que combinar datos de muchas fuentes diferentes (por ejemplo, diferentes tablas SQL), la respuesta se ralentizaría significativamente. Esta lentitud, causada por múltiples peticiones, afectaría negativamente la experiencia del usuario, haciendo que la aplicación sea menos efectiva y más frustrante de usar.

Aquí es donde entra en juego la desnormalización.

La desnormalización es la práctica de duplicar deliberadamente datos o agruparlos para acelerar las operaciones de lectura. Por ejemplo, en lugar de tener tablas separadas de Usuarios y Pedidos, podemos optar por almacenar un resumen de los pedidos recientes (o los IDs de los pedidos más recientes) directamente dentro del documento del usuario en una base de datos NoSQL. Tomando otro ejemplo de un sistema de recomendación, podríamos incrustar las preferencias de productos del usuario o las categorías de productos más vistas directamente en el perfil del usuario.

La Figura 10.3 ilustra el concepto de desnormalización, mostrando cómo la información de tres tablas normalizadas independientes (Productos, Clientes y Pedidos) se puede combinar en una única tabla desnormalizada de Pedidos de Clientes para un rendimiento de consulta potencialmente más rápido.

*(Figura 10.3: Normalizado vs. desnormalizado)*

Sin embargo, esta elección introduce una nueva complejidad: cuando los datos originales cambian, deben actualizarse en múltiples lugares. Por ejemplo, si la dirección de envío de un usuario cambia y esa dirección se ha desnormalizado en varios documentos, es posible que todos estos documentos deban actualizarse. Esto significa gestionar la coherencia de los datos, que se puede implementar a través de transacciones distribuidas, mensajería asíncrona (consistencia eventual) o lógica de aplicación específica. Sin embargo, el aumento en la velocidad de generación de respuestas a menudo es tan significativo que justifica esta complejidad de escritura adicional. Es una elección arquitectónica calculada: reducimos drásticamente la latencia de lectura para millones de operaciones críticas orientadas al usuario, trasladando estratégicamente la complejidad a operaciones de escritura menos frecuentes.

#### Impulsar el rendimiento de la IA con datos de calidad

Para crear un buen sistema de IA, es vital trabajar estrechamente con científicos de datos para comprender sus necesidades específicas para los modelos de IA, como qué datos necesitan y cómo deben formatearse.

Un conjunto de datos de buena calidad debe tener las siguientes características principales:

- **Precisión (*Accuracy*)**: Los datos deben ser precisos y sin errores para garantizar un entrenamiento fiable del modelo.
- **Completitud (*Completeness*)**: Todos los puntos de datos necesarios deben estar presentes; no debe faltar información crucial para garantizar una comprensión integral del modelo.
- **Consistencia (*Consistency*)**: Los valores de los datos en todos los registros deben alinearse, libres de entradas conflictivas, manteniendo un conjunto de datos coherente y fiable.
- **Puntualidad (*Timeliness*)**: Los datos deben ser actuales y recientes, reflejando los cambios recientes.

Con una base de datos sólida establecida, es mejor comenzar poco a poco e iterar. Comience con una versión simple de su modelo de IA y mejórela gradualmente a medida que aprende del uso en el mundo real. Dado que los sistemas de IA evolucionan rápidamente, la flexibilidad es crucial. Diseñar estructuras de datos adaptables desde el principio le ayuda a responder a los requisitos cambiantes sin rediseños costosos.

Para respaldar esta flexibilidad, las bases de datos NoSQL pueden ser especialmente útiles, ya que permiten agregar nuevas características y atributos de datos sin cambios de esquema complejos. A medida que los sistemas de IA escalan y aumenta la demanda, también se debe prestar atención a la indexación eficiente y la distribución de datos para mantener el rendimiento.

Finalmente, a menudo resulta más eficaz utilizar múltiples tipos de bases de datos, cada una adecuada para un propósito específico. Por ejemplo:

- Una base de datos relacional para datos transaccionales centrales.
- Una base de datos de series temporales para registros y métricas.
- Una base de datos vectorial para búsquedas rápidas de similitud.

Juntos, estos enfoques garantizan que su sistema de IA esté impulsado por datos y sea adaptable.

Para escalar y monitorear los costes de los vectores, puede implementar presupuestos y alertas de Google Cloud para rastrear la sobrecarga de almacenamiento de los vectores de alta dimensión y asegurarse de que los costes de retención de datos se mantengan dentro de su presupuesto. Puede encontrar más información aquí: [https://cloud.google.com/firestore/enterprise/pricing](https://cloud.google.com/firestore/enterprise/pricing).

#### Diseño de base de datos orientado a consultas

En lugar de diseñar el modelo de datos basándose en entidades de dominio abstractas (como en el modelado relacional tradicional), diseñe basándose en las preguntas que su aplicación le hará a la base de datos. Esto significa invertir el proceso:

1. Diseñe la interfaz de usuario o defina las interacciones con su agente de IA.
2. Enumere todas las preguntas que su agente de IA, frontend o algoritmos necesitarán hacerle al sistema para funcionar. Por ejemplo:
   - "¿Quién es este usuario?"
   - "¿Qué compraron el año pasado?"
   - "¿Cuál es su producto favorito?"
   - "¿Cuáles son las recomendaciones personalizadas para X basadas en Y?"
   - "¿Cuál es el estado actual de esta conversación?"
   - "¿Qué datos necesito mostrar en el panel X?"
3. Asigne cada pregunta a una única consulta de base de datos. El objetivo es que cada requisito de lectura se satisfaga con una consulta eficiente que recupere todos los datos necesarios sin combinaciones complejas (*JOINs*) ni múltiples consultas. Si una pregunta requiere tres consultas diferentes o un JOIN costoso entre grandes conjuntos de datos, considere seriamente desnormalizar los datos para servirlos con una sola operación.

Este enfoque garantiza que la base de datos esté optimizada para las cargas de trabajo de lectura específicas de la IA para garantizar un buen rendimiento.

#### El cumplimiento normativo no es negociable para las aplicaciones de IA

Para gestionar datos confidenciales en aplicaciones de IA, un modelo de datos debe diseñarse con la privacidad en su núcleo. Para hacer eso, puede incorporar técnicas sólidas de transformación de datos como el enmascaramiento (*masking*) o la anonimización (*anonymization*):

- El **enmascaramiento (*Masking*)** implica reemplazar datos confidenciales con información realista pero falsa, como sustituir un número de tarjeta de crédito real por uno ficticio, manteniendo el formato y la integridad de los datos para las pruebas mientras se oculta el original.
- La **anonimización (*Anonymization*)** va un paso más allá al eliminar o cifrar los identificadores directos, lo que hace imposible vincular los datos con un individuo. Esto garantiza que la información personal sin procesar (PII) nunca se exponga, especialmente en entornos de entrenamiento o desarrollo. Solo algunos servicios, como el soporte al cliente, deben estar autorizados para acceder a PII, mientras que los científicos de datos trabajan con datos anonimizados.

También debe adoptar la **caducidad automática de datos (*automatic data expiration*)** para eliminar información obsoleta y reducir los costes de retención de datos. La caducidad automática de datos garantiza que los datos se eliminen o archiven automáticamente después de un período predefinido según su relevancia y los requisitos de cumplimiento normativo, minimizando el riesgo asociado con la retención de información confidencial antigua o innecesaria.

También es necesario sanear y refinar los datos que utilizamos en nuestros modelos. Los datos de calidad producirán resultados más satisfactorios y nos permitirán ser más eficientes a largo plazo.

---

### Sección 3: Implementación de Estrategias de Almacenamiento de Datos

Habiendo establecido las bases relacionales para los datos, ahora pasamos a la ingestión y el procesamiento. Imagine una empresa que utiliza un sistema de OCR (*Optical Character Recognition*) de documentos empresariales. La empresa recibe flujos continuos de documentos PDF (facturas, contratos, informes) subidos al almacenamiento en la nube, y el sistema debe reaccionar de inmediato, leyendo el contenido mediante tecnologías avanzadas de OCR, extrayendo información estructurada y poniéndola a disposición para búsquedas y análisis, todo ello minimizando los costes y maximizando el rendimiento.

Este es un ejemplo clásico donde las operaciones asíncronas son esenciales para crear una arquitectura sólida como una roca. La operación de OCR es lenta, pudiendo tardar segundos o incluso minutos para documentos largos, y también es costosa en términos de recursos computacionales. No podemos realizarla sincrónicamente mientras el usuario espera con un indicador de carga giratorio, ya que esto provocaría una mala experiencia de usuario y posibles tiempos de espera agotados (*timeouts*). El procesamiento asíncrono es mejor porque permite que la aplicación siga respondiendo al usuario mientras la tarea de OCR, que consume muchos recursos, se ejecuta en segundo plano.

#### La arquitectura orientada a eventos: Reactividad y desacoplamiento

La principal solución arquitectónica para este escenario es el modelo orientado a eventos (*event-driven*). En este modelo, los componentes del sistema no se comunican entre sí directamente llamándose unos a otros; en su lugar, emiten "eventos" y reaccionan a ellos.

La Figura 10.4 ilustra este flujo de trabajo:

1. Se sube un archivo a un bucket de Google Cloud Storage (GCS).
2. Esta subida activa un evento `ObjectFinalized`.
3. Una función sin servidor (*serverless function*) consume el evento y ejecuta la lógica definida.

*(Figura 10.4: Arquitectura orientada a eventos)*

Este diseño es extremadamente eficiente, consumiendo recursos solo cuando es necesario y luego reduciéndose a un estado de coste cero durante los períodos de inactividad. Esta asignación dinámica de recursos no solo optimiza los costes operativos, sino que también garantiza que el sistema esté listo para satisfacer demandas sustanciales. Por ejemplo, si llegan diez mil facturas al mismo tiempo, la arquitectura puede escalar sin problemas para procesar este gran volumen de datos sin interrupciones.

Tal escalabilidad es posible porque el consumidor mantiene un enfoque único: procesar el archivo entrante. Opera con total desinterés por el origen del archivo, ya sea que provenga de un usuario específico, de un proceso automatizado o de una aplicación diferente. Su interés principal es garantizar un manejo de datos consistente y fiable, independientemente de la fuente. Esta clara separación de responsabilidades mejora la solidez y la mantenibilidad de todo el sistema.

#### El núcleo inteligente: OCR de documentos empresariales

Para este caso de uso, la calidad de la extracción es el cuello de botella fundamental. Un aspecto crucial, que a menudo se pasa por alto, es la distinción entre documentos "digitales nativos" y "escaneos". Un PDF generado a partir de Word es digital nativo: el texto ya está allí, limpiamente codificado, lo que hace que la extracción sea sencilla. Por el contrario, la foto de un trozo de papel es un escaneo: son solo píxeles, lo que requiere un OCR computacionalmente intensivo y propenso a errores para convertir las imágenes en texto legible por máquina antes de que pueda comenzar cualquier extracción significativa. Esta diferencia inherente en la fuente afecta drásticamente la precisión y el esfuerzo de extracción.

Lo que debemos hacer es configurar el procesador de OCR para aprovechar el análisis de PDF nativo. Al habilitar esta opción (a menudo un simple indicador `enableNativePdfParsing` en la configuración de la solicitud), le indicamos al motor que primero busque texto digital incrustado. Si lo encuentra, la extracción es instantánea, 100% perfecta y computacionalmente económica. Si no lo encuentra (o si el documento es mixto), el sistema pasa automáticamente a la visión por computadora (*computer vision*). Esta única configuración puede reducir los costes de procesamiento y los errores en un orden de magnitud. No solo está "leyendo", está leyendo inteligentemente.

La Figura 10.5 ilustra un flujo de trabajo para el procesamiento inteligente de documentos, distinguiendo entre documentos digitales nativos y documentos escaneados o mixtos:

*(Figura 10.5: Flujo optimizado de OCR)*

Aquí podemos ver cómo un procesador OCR primero busca texto digital incrustado para una extracción rápida, perfecta y económica, y solo entonces recurre a la visión por computadora para el contenido escaneado, que es más lento y conlleva un mayor coste y potencial de errores.

Otra característica avanzada para aprovechar son las puntuaciones de calidad de imagen (*image quality scores*). En un sistema de producción, no todos los documentos son legibles. Algunas son fotos borrosas, otras son demasiado oscuras. En lugar de intentar extraer texto defectuoso a ciegas, nuestro sistema debe verificar la puntuación de calidad devuelta por el OCR. Si la puntuación está por debajo de un cierto umbral (por ejemplo, 0.3), el sistema debe interrumpir el flujo automático y "aparcar" el documento en una cola de revisión humana, notificando al usuario que la subida no es válida. Este es un diseño resistente que maneja los fallos como un ciudadano de primera clase del flujo de trabajo.

Además, para aplicaciones avanzadas que necesitan conservar el formato original (piense en un editor de documentos o un sistema que necesita reconstruir la estructura visual), habilitar la detección de estilo de fuente (`computeStyleInfo`) es vital. Esto le permite saber no solo "qué" está escrito, sino "cómo": ¿está en negrita? ¿Es un encabezado? ¿Está escrito a mano? Esta metainformación es valiosa para la comprensión semántica posterior del documento.

#### La caché persistente: Nunca lea el mismo documento dos veces

La regla de oro de la optimización es: el trabajo más rápido es el que no se hace. El OCR es costoso. Si un usuario sube el mismo documento dos veces por error, o si dos departamentos diferentes suben el mismo manual estándar, no deberíamos pagar dos veces para procesarlo y saturar el sistema. Aquí es donde entran en juego los conceptos de idempotencia y almacenamiento en caché a nivel de hash:

- La **idempotencia** ([https://en.wikipedia.org/wiki/Idempotence](https://en.wikipedia.org/wiki/Idempotence)) es un requisito para todas las APIs orientadas al cliente para garantizar resultados predecibles. Esto es particularmente crítico para las subidas y envíos basados en Angular, donde evita la ejecución de lógica de negocio duplicada a partir de peticiones secuenciales idénticas.
- El **almacenamiento en caché a nivel de hash** ([https://www.geeksforgeeks.org/dsa/applications-advantages-and-disadvantages-of-hash-data-structure/](https://www.geeksforgeeks.org/dsa/applications-advantages-and-disadvantages-of-hash-data-structure/)), por otro lado, implica generar una huella digital única (hash) de cada documento para identificar y recuperar rápidamente resultados procesados previamente y evitar nuevos cálculos.

Tan pronto como el archivo llega al bucket, incluso antes de llamar a la API de OCR, calculamos un hash criptográfico (como SHA-256) del contenido binario del archivo. Este hash es la huella digital única e inmutable del documento. Con esta técnica, puede verificar rápidamente si ya ha realizado una operación, convirtiendo una tarea lenta y costosa en una casi instantánea y económica. Este mecanismo de almacenamiento en caché no solo ahorra recursos, sino que también hace que su sistema sea más robusto al manejar los reintentos con elegancia.

En los sistemas distribuidos, los fallos son comunes; a veces, la misma solicitud puede llegar varias veces. Si sus operaciones no son idempotentes (lo que significa que se pueden repetir de forma segura sin cambiar el resultado más allá de la primera ejecución), podría terminar con datos duplicados o información corrupta.

#### Manejo de errores: Colas de mensajes no entregados

¿Qué sucede cuando un documento es "venenoso"? Imagine un archivo PDF dañado (cabecera válida, cuerpo truncado) que bloquea el analizador cada vez que intenta leerlo. En un sistema con una arquitectura deficiente, este evento se reintentaría infinitamente (tormenta de reintentos o *retry storm*), bloqueando recursos y llenando los registros de errores.

La mejor práctica es implementar una cola de mensajes no entregados (*Dead Letter Queue* o DLQ) ([https://aws.amazon.com/what-is/dead-letter-queue/](https://aws.amazon.com/what-is/dead-letter-queue/)). Configure su sistema de eventos para reintentar un fallo un número limitado de veces (por ejemplo, 5 veces con retroceso exponencial incremental: 1s, 2s, 4s, 8s, 16s). Si sigue fallando, el evento se elimina de la cola principal y se mueve a una cola especial, la DLQ. Ahora, un humano o un script de diagnóstico pueden examinar con calma estos mensajes fallidos para comprender la causa del error, como un error de código, un archivo dañado o una interrupción del servicio externo. Después de identificar el problema, pueden decidir si descartar permanentemente los mensajes o reinsertarlos en el flujo de procesamiento una vez que se resuelva el problema. Bueno, ahora es el momento de considerar la estrategia para almacenar los resultados del OCR, que son objetos JSON complejos y potencialmente muy grandes.

#### Estrategia de almacenamiento de resultados

Finalmente, ¿dónde ponemos el resultado? La salida de una lectura completa de OCR es un objeto JSON complejo y profundamente anidado que puede ser muy grande (desde cientos de KB hasta varios MB para documentos largos). Las bases de datos de documentos NoSQL (como Firestore o MongoDB) a menudo tienen un límite en el tamaño de un solo documento. Intentar forzar un libro escaneado completo en un solo documento de base de datos es un error de diseño común que conduce a fallos catastróficos en producción.

La estrategia correcta es el patrón de verificación de reclamos (*Claim Check* o *Offloading Pattern*):

1. Guarde el JSON completo y pesado en el almacenamiento de objetos (el mismo bucket de GCS, tal vez en una carpeta `/processed-json`), que está diseñado para archivos grandes y es muy económico.
2. En la base de datos (Firestore), guarde solo un documento "ligero" que contenga metadatos (autor, fecha, estado, puntuación de calidad, hash) y un puntero (la URL `gs://...`) al archivo JSON pesado en el almacenamiento.
3. Si necesita buscar contenido, consulte a un modelo LLM (por ejemplo, Gemini 3) agregando el JSON generado. Esto le permite realizar operaciones de búsqueda o análisis en los PDFs codificados.

Monitoree la distribución estadística de los datos que ingresan a la base de datos. Si su OCR siempre ha leído facturas con montos promedio de 100 € y de repente comienza a ver montos de 1.000.000 €, algo ha cambiado. Podría ser un error en el OCR (leyó una coma como un punto decimal) o podría ser un cambio en el negocio (*Concept Drift*). Un buen sistema de almacenamiento debe emitir alertas sobre estas anomalías estadísticas, no solo sobre errores técnicos (HTTP 500).

#### Seguridad, privacidad y cumplimiento en los datos de IA

A medida que aumenta el uso de datos y las regulaciones de privacidad como GDPR, CCPA e HIPAA establecen requisitos claros sobre cómo se maneja la información confidencial, la gestión de datos protegidos en aplicaciones de IA se convierte en una consideración de diseño importante. Los sistemas de IA a menudo dependen de conjuntos de datos grandes y diversos para el entrenamiento y la inferencia, lo que significa que pueden procesar PII u otros datos confidenciales a menos que se implementen controles. Sin las salvaguardas adecuadas, esto puede introducir riesgos operativos y de cumplimiento.

La prevención de pérdida de datos (*Data Loss Prevention* o DLP) se utiliza habitualmente para ayudar a abordar estas preocupaciones. En lugar de asumir que los datos entrantes están libres de contenido confidencial, los sistemas DLP tratan todas las entradas como potencialmente confidenciales y aplican comprobaciones automatizadas. En la práctica, esto significa escanear y procesar datos, particularmente contenido generado por procesos como OCR, antes de que se almacenen o utilicen. Este enfoque ayuda a reducir la probabilidad de que se retenga información confidencial innecesariamente.

Los servicios de DLP basados en la nube, como Google Cloud DLP, proporcionan herramientas para detectar una amplia gama de tipos de datos confidenciales. Estos servicios utilizan coincidencia de patrones y técnicas de aprendizaje automático para identificar elementos como números de tarjetas de crédito, números de identificación, direcciones de correo electrónico, números de teléfono y otras categorías de PII o datos confidenciales. El análisis consciente del contexto puede ayudar a reducir los falsos positivos y mejorar la precisión de la detección.

Una vez identificados, los datos confidenciales se pueden manejar utilizando diferentes técnicas de transformación, según los requisitos de la aplicación:

- **Redacción (*Redaction*)**: Los valores confidenciales se eliminan y se reemplazan con marcadores de posición (por ejemplo, `[REDACTED]`).
- **Enmascaramiento (*Masking*)**: Partes del valor confidencial se reemplazan con caracteres genéricos mientras se conserva parte de la estructura original (por ejemplo, `****-****-****-1234`).
- **Tokenización (*Tokenization*)**: Los valores confidenciales se reemplazan con tokens no confidenciales que no tienen una relación directa con los datos originales. A diferencia de la redacción o el enmascaramiento, la tokenización puede ser reversible bajo condiciones controladas, permitiendo el acceso autorizado a los valores originales cuando sea necesario. Este enfoque se utiliza a menudo en entornos de análisis o entrenamiento de IA para equilibrar la protección de datos con la usabilidad continua.

En la práctica, DLP se integra normalmente de forma directa en las canalizaciones de ingestión y preprocesamiento de datos. Las entradas como salidas de OCR, registros o contenido generado por el usuario son procesadas por sistemas DLP antes de ser almacenadas o utilizadas por componentes posteriores. Esto ayuda a limitar la cantidad de datos confidenciales retenidos y respalda los objetivos de seguridad y cumplimiento al reducir la exposición en caso de una violación de datos.

---

### Sección 4: Resumen

En este capítulo, dominamos las estrategias de manejo y almacenamiento de datos cruciales para las aplicaciones de IA. Aprendió a elegir entre bases de datos SQL y NoSQL según la estructura de datos, el volumen y los patrones de acceso, comprendiendo cómo la persistencia políglota a menudo produce resultados óptimos. Exploramos por qué la desnormalización estratégica y el diseño de bases de datos orientado a consultas son primordiales para optimizar las velocidades de lectura y ofrecer una experiencia de usuario fluida en sistemas de IA. También analizamos la importancia de una sólida gobernanza de datos, el cumplimiento normativo y la DLP proactiva, enfatizando técnicas como la redacción y la tokenización para el cumplimiento legal y la confianza. Ahora comprende cómo las arquitecturas orientadas a eventos, el OCR inteligente, el almacenamiento en caché persistente y las colas de mensajes no entregados construyen canalizaciones de datos eficientes, escalables y resilientes.

En el próximo capítulo, aprenderá estrategias de prueba y depuración para validar la calidad de los datos, la integridad del modelo y la resiliencia en todas las condiciones.

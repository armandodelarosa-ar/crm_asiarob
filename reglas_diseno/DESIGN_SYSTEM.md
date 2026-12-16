# Asia Robótica — Sistema de diseño y guía de evolución del frontend

> Guía de referencia para diseñadores, desarrolladores y asistentes de inteligencia artificial que incorporen nuevos módulos o modifiquen interfaces de la plataforma de Asignación de Servicios de Asia Robótica.

## 1. Propósito y alcance

La plataforma es una herramienta empresarial para la coordinación de servicios técnicos, la planificación de personal y la gestión administrativa. Su interfaz debe facilitar el trabajo diario de quienes consultan solicitudes, asignan técnicos, supervisan servicios y gestionan información operativa o financiera.

La modernización del frontend estableció una identidad industrial, profesional y consistente, con interfaces especializadas según la función de cada módulo. El objetivo de esta guía es conservar esa identidad al ampliar el producto, evitando que nuevas pantallas parezcan aplicaciones independientes o que modificaciones visuales alteren involuntariamente funcionalidades existentes.

Este documento define la dirección de diseño y los criterios de implementación. **El código vigente del repositorio es la fuente de verdad para los componentes, estilos, rutas, contratos y comportamientos concretos.** Los valores y patrones aquí descritos son referencias del sistema visual; no presuponen que todos estén centralizados como tokens CSS ni que deban imponerse retroactivamente a cada pantalla.

## 2. Principios de diseño

- **Industrial y corporativo:** transmitir precisión, orden, confianza y profesionalismo mediante superficies limpias, jerarquía clara y una identidad cromática reconocible.
- **Funcional antes que decorativo:** cada elemento debe facilitar una tarea, comunicar información o ayudar a tomar una decisión. Evitar tarjetas, indicadores, ilustraciones y animaciones sin propósito operativo.
- **Consistencia sin monotonía:** compartir lenguaje visual, componentes y convenciones, pero adaptar la composición al problema de cada módulo. Un Gantt, una matriz de competencias y una tabla financiera no necesitan el mismo layout.
- **Densidad equilibrada:** aprovechar la superficie disponible sin saturar la pantalla. Priorizar información útil, particularmente en laptops de uso administrativo.
- **Claridad operativa:** mostrar qué registro se está consultando, qué acción se realizará y cuál fue su resultado.
- **Evolución incremental:** reutilizar lo que funciona. No rediseñar módulos aprobados, sustituir bibliotecas ni introducir arquitecturas complejas por una preferencia estética.
- **Respeto funcional:** una mejora visual no autoriza cambios en reglas de negocio, cálculos, permisos, contratos o flujos de operación.

## 3. Identidad visual

### 3.1. Paleta estructural

| Color | HEX | Uso de referencia |
| --- | --- | --- |
| Grafito industrial | `#191C20` | Sidebar, navegación y superficies oscuras principales. |
| Azul marino | `#1C2638` | Encabezados destacados, paneles de identidad y resúmenes. |
| Azul operativo | `#24364B` | Acciones principales y controles de operación. |
| Azul dinámico | `#34577A` | Selección, enlaces, interacción contextual y acentos secundarios. |
| Rojo corporativo | `#ED1C24` | Identidad de marca, indicadores activos y acentos puntuales. |
| Fondo de trabajo | `#F5F6F8` | Superficie general de la aplicación. |
| Blanco | `#FFFFFF` | Tarjetas, formularios, tablas y paneles. |
| Gris acero | `#E3E8EE` | Superficies secundarias y separaciones suaves. |
| Borde | `#DDE3EB` | Contornos, divisores y delimitación de controles. |
| Texto principal | `#20242B` | Títulos, datos importantes y contenido principal. |
| Texto secundario | `#526174` | Descripciones, etiquetas y contexto. |
| Texto auxiliar | `#66717E` | Metadatos y ayudas de menor jerarquía, con contraste suficiente. |

El azul operativo es la referencia para acciones principales. El rojo corporativo no debe convertirse en el color dominante de todos los botones. Conservar las variantes locales de rojo con contraste mejorado cuando ya existan, especialmente para texto blanco sobre fondos rojos. No modificar el color institucional de los logotipos para resolver problemas de contraste de controles.

### 3.2. Colores semánticos

| Semántica | Referencia | Aplicación |
| --- | --- | --- |
| Confirmación / éxito | `#26734D` | Operaciones confirmadas y estados positivos. |
| Advertencia / pendiente | `#92621F` | Situaciones que requieren atención, revisión o cautela. |
| Error / acción destructiva | Rojo con contraste suficiente | Fallos, rechazos o acciones críticas, según la semántica existente. |
| Neutral / sin información | Grises del sistema | Estados neutros, ausencia de datos o información aún no confirmada. |

Acompañar el color con texto o iconografía comprensible. Una categoría no equivale necesariamente a un estado. No utilizar verde para representar éxito cuando el resultado todavía es incierto.

### 3.3. Tipografía e iconografía

- Utilizar **Inter** como referencia tipográfica, respetando las familias y alternativas ya configuradas en el proyecto.
- Mantener jerarquía mediante tamaño, peso y espaciado, no mediante exceso de colores o mayúsculas.
- Priorizar títulos breves, etiquetas claras y textos auxiliares discretos pero legibles.
- En tablas y planificación, utilizar tamaños compactos sin sacrificar la lectura; adaptar la densidad al espacio disponible.
- Preferir iconos lineales, reconocibles y consistentes con los componentes existentes. No mezclar estilos de iconografía sin necesidad.
- Mantener el lenguaje de la interfaz en español y conservar las denominaciones operativas existentes. No incorporar etiquetas decorativas en inglés ni encabezados institucionales repetidos como requisito de cada pantalla.

### 3.4. Espaciado, bordes y movimiento

| Elemento | Criterio de referencia |
| --- | --- |
| Espaciado | Escala basada en múltiplos de 4 px; usar 8, 12, 16, 24 y 32 px según la jerarquía. |
| Campos y controles | Altura cercana a 42 px en formularios habituales; admitir variantes compactas donde corresponda. |
| Esquinas | Radios moderados, habitualmente de 10–12 px en superficies y controles que lo requieran. |
| Bordes | Finos y discretos; preferir separación estructural antes que sombras fuertes. |
| Elevación | Sombras suaves y localizadas en paneles, menús o elementos superpuestos. |
| Transiciones | Breves, aproximadamente 150–200 ms cuando aporten claridad; evitar efectos costosos o distractores. |

Estos valores son referencias flexibles. Reutilizar primero las medidas y estilos del módulo más próximo al nuevo caso de uso. Evitar crear variantes incompatibles para diferencias visuales mínimas.

## 4. Navegación y estructura global

La aplicación dispone de un shell común con sidebar oscuro, navegación principal, barra superior y área de trabajo clara.

- Conservar el comportamiento de navegación compacta, expansión temporal, fijación del sidebar y menú móvil.
- Integrar cada módulo nuevo dentro del shell existente; no duplicar menús, barras superiores, logotipos ni mecanismos de navegación.
- Mantener estados activos, títulos y breadcrumbs coherentes con la ruta y la sección real.
- Respetar la navegación mediante teclado y las protecciones de borradores y operaciones pendientes.
- Organizar accesos por función. Si varias capacidades forman parte del mismo proceso, evaluar un espacio de trabajo integrado antes de añadir otra opción independiente al menú.
- Cuando se reorganice una ruta existente, conservar los accesos previos y enlaces internos cuando corresponda. No romper navegación directa, recarga o historial por un cambio de presentación.
- No modificar los mecanismos vigentes de autenticación ni la gestión de permisos mediante Firebase para introducir una pantalla o cambiar su diseño.

### Composición recomendada de una pantalla

1. Breadcrumb o navegación contextual proporcionada por el shell.
2. Encabezado breve con título, descripción útil si procede y acción principal contextual.
3. Herramientas de trabajo: pestañas, búsqueda, filtros o controles temporales, según la función.
4. Área principal adaptada al contenido: tabla, formulario, mapa, matriz, cronograma o lista con detalle.
5. Acciones y feedback contextual donde resulte más útil, con scroll localizado o pie fijo únicamente cuando aporte valor.

No es una plantilla obligatoria. Un formulario sencillo no necesita tantos elementos como un espacio de planificación o un centro de operaciones.

## 5. Patrones de componentes y experiencia de usuario

| Componente | Criterio |
| --- | --- |
| Botones | Una acción principal claramente identificable; acciones secundarias con menor peso. Etiquetas concretas: Buscar ticket, Guardar, Generar bono. |
| Campos y selectores | Etiquetas persistentes, identidad inequívoca de la selección, errores próximos al campo y foco visible. |
| Pestañas | Agrupar vistas equivalentes o estados relacionados; distinguir navegación de acciones operativas. |
| Búsqueda y filtros | Herramientas compactas; mostrar criterios activos, mantener coherencia entre texto, resultados y selección. |
| Tablas | Priorizar columnas útiles, alineación consistente y densidad legible; usar paginación y filtros existentes. |
| Tarjetas y listas | Identidad del registro visible, información relevante y estados semánticos; evitar repetir todos los detalles de un expediente. |
| Panel de detalle | Permitir revisar información sin perder innecesariamente el contexto de la lista. |
| Modal o drawer | Utilizar para tareas acotadas o inspección contextual; preferir una vista completa si la operación necesita amplitud. |
| Confirmaciones | Reservar para consecuencias relevantes, descarte de cambios y acciones que ya las requieran. Evitar confirmaciones duplicadas. |
| Feedback | Distinguir carga, resultado, ausencia de datos, error y resultado parcial o incierto. |

### Comportamientos que deben conservarse

- Diferenciar el texto introducido, las coincidencias disponibles y la identidad interna del registro seleccionado. No permitir acciones sobre una selección que ya no corresponda al criterio actual.
- Mantener filtros, pestaña y paginación al regresar de una vista contextual cuando el patrón del módulo así lo requiera.
- No descartar borradores inadvertidamente por cambiar de sección, utilizar el menú móvil o cerrar sesión voluntariamente. Reutilizar las guardas existentes.
- No incorporar confirmaciones para consultas simples ni navegación que no descarte información.
- No presentar un fallo de consulta como cero resultados ni un dato desconocido como un valor confirmado.
- En operaciones asíncronas, conservar los mecanismos existentes para descartar respuestas antiguas, bloquear dobles activaciones y presentar resultados parciales o inciertos.
- No habilitar acciones que antes no existían ni cambiar sus efectos únicamente para simplificar la interfaz.

## 6. Referencias de diseño por módulo

Las siguientes pantallas constituyen el catálogo de referencia del producto. Antes de crear un nuevo módulo, identificar cuál de estos patrones se aproxima más a su función y reutilizar su lenguaje visual y sus componentes.

| Módulo | Patrón de diseño consolidado |
| --- | --- |
| Navegación global | Sidebar industrial dinámico, compacto o fijado; barra superior, breadcrumb y menú móvil coherentes. |
| Dashboard | Entrada operativa centrada en la búsqueda de tickets y los accesos de trabajo. Identidad corporativa con recurso gráfico del dragón; selección claramente vinculada al servicio vigente. |
| Mis Solicitudes | Consulta de solicitudes con información jerarquizada, estados visibles y acceso al detalle. |
| Apartar Técnico sin Ticket | Formulario de programación, calendario y resumen contextual. Priorizar claridad de fechas y selección. |
| Asignar Servicio | Espacio de trabajo organizado en Servicio, Ubicación, Actividades e Itinerario; mapa persistente en la composición de escritorio y resumen contextual. |
| Centro de Operaciones (Agendar Técnico) | Workspace integrado de solicitudes pendientes, apartados, servicios, reportes y archivados; lista con identidad de ticket, detalle contextual y acciones de despacho según el estado. |
| Asistencia y Ubicación | Monitoreo como vista predeterminada, con mapa, tabla y tarjetas; filtros y estados de checada. Distinguir ubicaciones registradas de seguimiento en tiempo real. |
| Alta de Técnicos | Directorio de personal con búsqueda, filtros, activos/inactivos, paginación y perfil lateral; información y aptitudes como contextos relacionados. |
| Alta de Competencias | Matriz interactiva de habilidades por modelo, agrupaciones, filtros, distribución de niveles y densidad adaptable. |
| Gestión de Bonos | Registro administrativo y generación integrados: Aprobados, Pendientes y Rechazados como estados; Generar bono como acción principal que abre una vista de trabajo propia. |
| Gestor de Gastos | Workspace financiero con listas, filtros, detalle, estados administrativos y consultas optimizadas para grandes conjuntos de información. |
| Diagrama Gantt | Planificación temporal de alta densidad, directorio de técnicos, categorías cromáticas tonales, controles de periodo y acciones contextuales. |
| Eventos internos | Gestión individual o por lote, selección de personal inequívoca, fechas, comentarios e historial; formulario y acciones accesibles en espacios compactos. |
| Login | Identidad Industrial Signature: composición editorial con panel oscuro corporativo, recursos oficiales y panel claro de autenticación mediante Google. |

### 6.1. Operaciones y servicios

En los módulos de coordinación, dar prioridad a la identidad del ticket, cliente, máquina, ubicación, técnico y programación cuando esos datos estén disponibles. El patrón de lista y detalle del Centro de Operaciones permite consultar un expediente y actuar sin volver a buscar el registro.

La identidad visual de los tickets utiliza superficies neutras, azul para interacción o selección y acentos rojos discretos. No convertir toda la tarjeta en un indicador de estado saturado.

Los mapas son herramientas de contexto. Mostrar la ubicación realmente disponible y conservar los mecanismos existentes de inicialización compartida. No añadir otro cargador independiente de Google Maps ni presentar ubicaciones de referencia como posiciones exactas, en vivo o disponibilidad de un técnico.

### 6.2. Personal y competencias

Utilizar directorios, filtros locales y paneles contextuales para consultar perfiles. Diferenciar personas con nombres coincidentes mediante los datos identificativos disponibles, sin cambiar sus identificadores.

La matriz de competencias tiene seis niveles establecidos: 0 Sin competencia, 1 Básico, 2 Intermedio, 3 Competente, 4 Avanzado y 5 Experto. Conservar sus valores y significado; no sustituirlos por otra escala por razones de diseño.

### 6.3. Gestión administrativa y financiera

Conservar la jerarquía de importes, folios, técnicos, tickets, estados y expedientes. Los resúmenes deben reflejar el alcance real de los datos presentados; por ejemplo, un subtotal de la página recibida no es un total general. Un bono aprobado no equivale a un pago efectuado.

En Gestión de Bonos, preservar la separación conceptual entre registro y generación, aunque compartan un mismo módulo. No introducir generación como un estado administrativo ni comprimir una operación que necesita espacio dentro de un modal estrecho. Al generar, conservar las advertencias y efectos ya establecidos, incluida la finalización de la reserva cuando corresponda.

No crear cálculos, indicadores financieros, aprobaciones masivas ni estimaciones nuevas sin autorización funcional. Los importes y resultados proceden de las fuentes y reglas existentes.

### 6.4. Planificación — Industrial Tonal UI

El Gantt tiene un tratamiento especializado: barras de fondo tonal, texto oscuro legible, acentos de categoría y énfasis de selección. Su objetivo es permitir identificar servicios largos, comparar técnicos y operar en periodos extensos sin perder legibilidad.

| Categoría | Fondo tonal de referencia |
| --- | --- |
| Instalación | `#BFD6F4` |
| Servicio pagado | `#B9DFC9` |
| Garantía | `#F3C3C4` |
| Correctivo | `#F3D4A6` |
| Evento interno | `#DCD0EF` |
| Vacaciones | `#F3E3AB` |

Esta paleta identifica categorías, no sustituye los estados operativos ni su significado. Reutilizar las variantes y leyendas vigentes en el Gantt. Conservar los periodos, densidades, controles de navegación y acciones existentes. No sustituir el motor temporal ni alterar el cálculo de fechas por motivos visuales.

### 6.5. Identidad de acceso — Industrial Signature

El login tiene una composición propia, distinta de las pantallas operativas. Conservar el contraste entre la superficie editorial oscura y el área clara de acceso, utilizando los recursos gráficos oficiales del repositorio. No añadir formularios de autenticación desconectados, promesas de funcionalidad no disponible ni recursos de marca inventados.

## 7. Responsive, accesibilidad y rendimiento

### Responsive

Diseñar primero para el uso operativo en escritorio y laptop, sin perder funcionalidad en pantallas más pequeñas. Utilizar estas resoluciones como referencias representativas, no como obligación de repetir toda la matriz ante cualquier ajuste:

- Escritorio amplio: 1920 × 1080.
- Laptop habitual: 1366 × 768 y 1280 × 720.
- Laptop compacta o baja: 1280 × 600 y 1024 × 576.
- Tablet y móvil: considerar el ancho disponible y una referencia móvil de 390 px.

Comprobar el efecto del sidebar compacto y fijado. Evitar el desbordamiento horizontal del documento, controles inaccesibles y espacios muertos excesivos. Tablas y cronogramas pueden necesitar desplazamiento interno por su naturaleza; no sacrificar información para eliminar todo scroll. En pantallas estrechas, apilar paneles o proporcionar una transición clara entre lista y detalle cuando resulte necesario.

### Accesibilidad

- Mantener foco visible, navegación mediante teclado y nombres accesibles de controles e iconos.
- No depender exclusivamente de color, hover o gestos de ratón para comunicar estados o acceder a acciones necesarias.
- Procurar contraste de al menos 4,5:1 para texto normal en controles activos; verificar los colores reales cuando se introduzcan nuevas combinaciones.
- Usar HTML semántico y los comportamientos accesibles de los componentes existentes. Conservar las protecciones al navegar y la gestión de foco en diálogos.

### Rendimiento

La fluidez forma parte de la experiencia visual. Reutilizar las optimizaciones existentes antes de introducir nuevas técnicas:

- Paginar listas extensas con los mecanismos disponibles y aplicar filtros al conjunto que realmente corresponda.
- Evitar montar grandes tablas o presentaciones completas ocultas únicamente para conservar estado.
- Separar el estado de trabajo de la presentación cuando sea necesario mantener el contexto al cambiar de vista.
- Cargar información de detalle bajo demanda cuando el módulo ya utiliza ese patrón.
- Evitar nuevas peticiones por interacciones exclusivamente visuales, búsquedas locales o cambios de layout.
- Aplicar memoización, índices o contención de renderizado cuando exista una necesidad concreta; no convertirlos en requisitos universales.
- Evitar animaciones de alto coste sobre mapas, cronogramas o grandes colecciones.

No introducir virtualización generalizada, workers, nuevas dependencias o refactorizaciones de rendimiento sin evidencia de un problema que lo justifique.

## 8. Integración técnica y límites de intervención

La base frontend modernizada utiliza React con Create React App, React Router, CSS y componentes de Tailwind, Material UI y Ant Design, entre otras dependencias existentes. No es necesario migrar o unificar todas las bibliotecas para mantener consistencia visual.

Al incorporar un módulo o modificar una interfaz:

1. Localizar la ruta activa, su componente real y los estilos que utiliza. No trabajar sobre una pantalla legacy inactiva por similitud de nombre.
2. Identificar el módulo de referencia más próximo y reutilizar componentes, convenciones de nombres y patrones ya presentes en el código.
3. Mantener estilos locales o correctamente acotados; intervenir el shell, estilos globales y componentes compartidos únicamente cuando la tarea lo requiera.
4. Separar, en la medida proporcionada al cambio, la presentación de la lógica operativa. No duplicar controladores ni crear una arquitectura paralela.
5. Preservar endpoints, parámetros, payloads, identificadores, reglas de negocio, estados, cálculos y secuencias de operaciones existentes, salvo autorización explícita para modificarlos.
6. Respetar las rutas y permisos vigentes, gestionados en el sistema existente con Firebase. No ampliar ni reducir accesos como efecto secundario del diseño.
7. No intervenir backend, base de datos, infraestructura, credenciales, archivos de entorno o dependencias fuera del alcance autorizado.

Los defectos ajenos al cambio solicitado no forman parte automáticamente de la intervención. Si se identifica un problema directamente causado por el ajuste visual, resolverlo de forma localizada. Si se detecta una limitación preexistente no relacionada, no modificarla unilateralmente.

## 9. Proceso de trabajo y criterio de aceptación

La forma de trabajo del proyecto favorece intervenciones pequeñas, revisables y consolidadas. Un nuevo diseño debe partir del código actual y no de una reconstrucción hipotética de la plataforma.

**Antes de implementar:** inspeccionar los componentes pertinentes, identificar qué debe cambiar y qué debe permanecer intacto. Elegir una dirección visual coherente con esta guía. Si se solicita una propuesta, no modificar el repositorio hasta que se autorice su implementación.

**Durante la implementación:** limitarse al alcance aprobado, reutilizar componentes, mantener accesibles las acciones y preservar la funcionalidad. No aplicar formateos masivos ni cambios ajenos al objetivo.

**Al terminar:** revisar el resultado visual y los escenarios funcionales afectados, ejecutar validaciones proporcionales, identificar los archivos modificados y comunicar cualquier limitación real. No generar nuevas rondas de trabajo sin una causa concreta.

### Lista de aceptación

- [ ] La interfaz comparte la identidad industrial y el lenguaje visual de la plataforma.
- [ ] La composición responde a la tarea del usuario, sin decoración ni complejidad innecesarias.
- [ ] El módulo utiliza el shell y los patrones de navegación existentes cuando corresponde.
- [ ] Las acciones, identidades y estados son claros y no alteran las reglas de negocio existentes.
- [ ] Se conservan las protecciones, el contexto y los comportamientos afectados por el cambio.
- [ ] La pantalla funciona en tamaños representativos sin pérdida de acciones o desbordamientos no previstos.
- [ ] Los controles afectados mantienen contraste, foco y operación mediante teclado.
- [ ] No se introducen consultas duplicadas ni regresiones perceptibles de rendimiento por el nuevo diseño.
- [ ] Las validaciones se concentran en el alcance intervenido y la compilación se mantiene correcta cuando corresponde comprobarla.
- [ ] El trabajo queda listo para revisión, sin archivos, commits u operaciones remotas no autorizados.

Para comprobaciones locales del frontend, utilizar los comandos definidos por el proyecto. Las validaciones automatizadas que simulen operaciones deben usar datos ficticios y conexiones externas bloqueadas: no asumir que el frontend local está desconectado de servicios reales. No ejecutar mutaciones productivas para verificar una propuesta de diseño.

## 10. Instrucciones para asistentes de IA

Este documento puede proporcionarse íntegramente como contexto a un asistente de desarrollo. Aplicar las siguientes instrucciones junto con la tarea concreta:

> Actúa como diseñador y desarrollador frontend de la plataforma de Asignación de Servicios de Asia Robótica. Utiliza esta guía como referencia visual y de experiencia de usuario. Antes de proponer o implementar cambios, inspecciona los componentes activos, estilos y patrones actuales del repositorio. Toma como referencia el módulo existente más cercano al caso de uso.
>
> Mantén la identidad industrial corporativa, la paleta, la jerarquía, la navegación y los patrones de interacción descritos. Tienes libertad creativa para resolver la composición de un nuevo módulo, siempre que sea coherente con el producto y esté justificada por su función. No copies mecánicamente una pantalla ni añadas elementos decorativos sin valor operativo.
>
> Respeta estrictamente el alcance solicitado. No alteres reglas de negocio, contratos, permisos, autenticación, backend, base de datos o infraestructura como consecuencia de un cambio visual. No sobreingenierices, no dupliques componentes y no refactorices módulos ajenos al encargo. Si una modificación afecta una funcionalidad existente, conserva su comportamiento y verifica específicamente esa interacción.
>
> Utiliza los datos reales del código para determinar qué información existe, qué acciones están disponibles y cuáles son sus consecuencias. No inventes endpoints, campos, capacidades, indicadores, estados ni resultados. Los prototipos con datos ficticios deben distinguirse de la implementación real.
>
> Comprueba el resultado en tamaños de pantalla representativos y mediante las validaciones necesarias para el alcance. Reporta los cambios realizados, los archivos intervenidos, las pruebas efectuadas y cualquier limitación comprobada. No realices commits, push, integraciones o despliegues sin autorización expresa.

**Principio final:** las nuevas interfaces deben sentirse como una evolución natural de Asia Robótica, no como un producto distinto. La calidad del diseño se mide por su utilidad, coherencia, claridad y respeto por el funcionamiento existente, no por la cantidad de elementos o la complejidad de su implementación.

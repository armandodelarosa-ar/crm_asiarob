# CRM Asia Robótica — Contexto maestro de auditoría, producto y evolución

**Documento de transferencia de contexto para desarrolladores y agentes de IA**  
**Organización:** Asia Robótica · Venta de maquinaria CNC  
**Fecha de referencia de las auditorías:** 16 de diciembre de 2026  
**Proyecto:** `C:\Proyectos\crm_asiarob`  
**Versión de referencia:** rama `main`, HEAD `3f88f7dcfc6a9d061dab6980e7480775a43d374f`  
**Estado:** diagnóstico y recomendaciones; no es una autorización de implementación ni una certificación de producción.

## 1. Instrucciones de uso para una nueva IA

Este documento transmite de forma autocontenida el conocimiento obtenido durante el arranque local, cinco auditorías del repositorio, la revisión de las reglas comerciales y la consolidación estratégica posterior. Está pensado para que una IA pueda entender el proyecto desde el principio, explicar el porqué de las recomendaciones y continuar una tarea concreta sin tener que reconstruir toda la conversación anterior.

El objetivo de Asia Robótica no es comprar o copiar un CRM genérico, ni desarrollar una plataforma extremadamente compleja por adelantado. Se busca construir un CRM propio, profesional, robusto, cómodo para trabajar durante toda la jornada y adaptado a la venta consultiva de maquinaria CNC. Actualmente existe una demostración funcional sobre la que se puede aprender y evolucionar. El objetivo no es tratarla prematuramente como un sistema terminado.

Al recibir este documento, primero identifica cuál es la tarea solicitada. No ejecutes automáticamente la hoja de ruta, no modifiques archivos, no instales dependencias y no selecciones un stack futuro solo por leer estas recomendaciones. Si se te proporciona acceso al repositorio, comprueba su estado y verifica si los hallazgos siguen vigentes. El commit anterior establece la referencia histórica, no garantiza el estado de una versión posterior.

Distingue siempre estos tipos de información:

- **Acreditado:** comportamiento observado o respaldado por las comprobaciones reportadas en las auditorías.
- **Defecto confirmado:** comportamiento contrario a una regla o expectativa concreta que fue reproducido.
- **Brecha funcional o de calidad:** capacidad ausente o protección insuficiente; no necesariamente un incidente ocurrido.
- **Limitación deliberada de la demo:** una simulación o ausencia aceptable mientras solo se usan datos ficticios.
- **Requisito de madurez:** garantía que deberá acreditarse para conectar servicios o utilizar datos reales.
- **Propuesta:** una alternativa de mejora recomendada, pero aún no aprobada ni implementada.
- **Decisión pendiente:** requiere definición del área comercial, Gerencia, Mercadotecnia o Sistemas; la IA no debe inventarla.

Si observas una contradicción entre reglas, código y documentación, explica la diferencia y su efecto. La regla comercial expresa el comportamiento deseado; el código y las pruebas describen el comportamiento actual. Una propuesta arquitectónica no tiene la misma autoridad que una decisión aprobada. La quinta auditoría gobierna la interpretación de los hallazgos anteriores en su versión de referencia.

## 2. Veredicto ejecutivo y estrategia recomendada

**El CRM actual sí merece conservarse como base evolutiva.** No existe evidencia que justifique reconstruir todo el proyecto desde cero, eliminar módulos completos o cambiar de framework. La demostración ya expresa conocimiento específico del negocio: una persona puede tener varias oportunidades, la relación comercial continúa después de una compra, los asesores colaboran sin transferir automáticamente responsabilidades y los seguimientos vinculan acuerdos con acciones concretas.

Esto no significa que la aplicación esté lista para utilizarse con clientes reales. Su frontend conserva los datos en memoria, los perfiles son simulaciones y no existe un servidor que garantice identidades, permisos o escrituras duraderas. Un usuario puede aprender el flujo con datos ficticios, pero recargar reinicia el escenario. La seguridad, integridad concurrente y recuperación no están acreditadas.

La estrategia más proporcionada combina dos cosas: estabilizar lo que ya existe mediante cambios pequeños y sustituir gradualmente las partes que no podrán ofrecer garantías reales. Los componentes visuales, formularios, funciones de dominio, recorridos, escenarios y pruebas son activos a reutilizar; el almacenamiento en memoria, la identidad simulada y los contratos de escritura síncronos son elementos que deberán evolucionar. La base visual no necesita desaparecer para incorporar una autoridad de servidor.

La primera intervención aconsejada es documental y acotada: establecer qué reglas corresponden al CRM, cuáles están pendientes y qué capacidades existen realmente. Después debe corregirse el defecto TEC-001 mediante una regresión reproducible, sin añadir una política general de reasignaciones por baja que Gerencia todavía debe decidir. La corrección de UX-002 también es localizada. Las demás mejoras se ordenan según dependencia y riesgo.

### Por qué no reconstruir ni sobreingenierizar

Una reconstrucción completa trasladaría conocimiento comercial a una nueva implementación sin asegurar que sus excepciones, relaciones y fórmulas se conserven. Una sustitución local es más fácil de revisar, comparar, revertir y probar. Tampoco basta con incorporar un backend directamente detrás de todos los formularios actuales: su diseño presupone guardados inmediatos, no contempla fallos remotos y concentra coordinación en el frontend.

La recomendación, por tanto, es una evolución controlada con fronteras. Se reconsideraría una sustitución mayor si se demuestra que no puede establecerse una frontera fiable, que adaptar un módulo concreto cuesta más que reemplazarlo, que el negocio invalida sus recorridos o que requisitos operativos acreditados resultan incompatibles con el enfoque. El tamaño de un archivo, la popularidad de una tecnología o una preferencia del agente no son motivos suficientes por sí solos.

## 3. Qué se hizo y qué significa la evidencia

El proyecto se clonó y se ejecutó localmente en Windows desde PowerShell. Codex identificó el stack, instaló las dependencias de acuerdo con el lockfile, comprobó la compilación, ejecutó seis scripts de pruebas y verificó que Vite respondiera y mostrara los datos de demostración. El comando con `--strictPort` puede avisar que el puerto 5173 está ocupado cuando ya existe un servidor. Ese aviso no acredita por sí mismo que el proceso sea el CRM; verifica primero el puerto o utiliza otra instancia en un puerto libre. En la ejecución reportada se había comprobado la aplicación en `http://127.0.0.1:5173/`.

A continuación se organizaron las auditorías en cinco etapas. La primera examinó arquitectura, dependencias, funciones de dominio y contratos internos. La segunda recorrió procesos comerciales y detectó brechas entre el funcionamiento y las necesidades de venta. La tercera analizó UX/UI, responsive, accesibilidad y productividad potencial. La cuarta examinó las garantías que harían falta para operar un sistema compartido. La quinta contrastó las cuatro anteriores con las reglas de negocio completas, revisó cálculos y reprodujo el problema principal hasta comprobar el resultado guardado.

La consolidación mantuvo 17 identificadores: 16 procedentes de las cuatro primeras auditorías y uno nuevo (REV-001) encontrado en la revisión de reglas. No son 17 incidencias equivalentes. Hay 12 observaciones del producto y su evolución, y cinco requisitos de madurez técnica. Los bloqueantes P0 se refieren a datos reales; no invalidan el uso del prototipo con datos ficticios.

Los informes reportan que Git estaba limpio al principio y al final y que las sesiones ficticias fueron restauradas. Las comprobaciones pertenecen al HEAD de referencia. Este documento es una síntesis explicativa de esos informes, no una nueva ejecución de las pruebas ni una auditoría directa de la implementación actual. No se midió productividad con usuarios reales, no se realizó un benchmark competitivo completo, no se ensayó una carga productiva y no se acredita una certificación de seguridad o accesibilidad.

## 4. Estado técnico y cómo funciona el proyecto

### Stack acreditado en la versión auditada

| Tecnología | Versión resuelta |
| --- | --- |
| React y React DOM | 18.3.1 |
| Vite | 6.4.6 |
| Plugin React para Vite | 4.7.0 |
| Tailwind CSS y plugin para Vite | 4.3.5 |
| JavaScript | ES modules, JSX, CSS y HTML |
| npm | Lockfile versión 3; npm 11.17.0 en el equipo revisado |
| Node.js | 24.19.0 en el equipo revisado |

No se encontró una versión de Node fijada por el proyecto ni un pipeline CI versionado, configuración TypeScript, ESLint, Prettier o cobertura. Estas son observaciones históricas, no instrucciones para instalar herramientas. Antes de introducirlas, revisar la necesidad concreta. El uso de npm es suficiente para este proyecto; no se requiere Docker, Yarn, pnpm o Bun para ejecutar la demo.

### Organización del frontend

`src/main.jsx` monta la aplicación. `src/App.jsx` contiene el estado de las colecciones, la navegación por pestañas y buena parte de las operaciones de negocio. Los formularios se encuentran en `src/components/` y comunican sus resultados a la aplicación mediante callbacks. Las vistas consumen datos mediante propiedades y contexto compartido.

Las funciones de `src/lib/` contienen reglas de teléfonos, fechas, personas, ventas, actividades, rankings y otros cálculos, además de generadores de escenarios. Esta separación parcial es especialmente valiosa: permite examinar reglas fuera de la presentación, probarlas con datos ficticios y utilizar su comportamiento como referencia al conectar un servidor.

La coordinación se concentra en `App.commit` y otras operaciones del frontend. El problema futuro no es solamente cuántas líneas tiene el archivo, sino que las escrituras cruzan entidades, manejan distintos formatos de formulario y actualizan colecciones relacionadas. Conviene extraer operaciones con intención de negocio clara y pruebas específicas solamente cuando una intervención lo necesite. No se requiere un gestor de estado adicional por anticipación.

La navegación condicional, los perfiles ficticios y la ausencia de rutas URL por pantalla son decisiones válidas para esta demostración. Si aparecen necesidades de enlaces directos, navegación atrás o restauración del contexto, evaluarlas en ese momento.

### Ejecución local conocida

En PowerShell (los comandos son documentación de referencia, no una instrucción automática de ejecución):

```powershell
Set-Location C:\Proyectos\crm_asiarob
git status --short --branch
git rev-parse HEAD
node --version
npm.cmd --version

# Solo si falta instalar las dependencias y se ha autorizado hacerlo:
npm.cmd ci

npm.cmd run build
Get-ChildItem scripts/test-*.mjs | ForEach-Object { node $_.FullName }
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

El arranque previo utilizó `npm.cmd` porque PowerShell bloqueaba `npm.ps1`; no hizo falta modificar la política del sistema. También se desactivó el modo offline de npm de forma puntual durante la instalación original. No se necesitó `.env`, credenciales, base de datos, migraciones o servicios adicionales. Si el repositorio cambia, vuelve a comprobar estos supuestos.

## 5. Comprender el negocio antes de desarrollar

Asia Robótica comercializa maquinaria CNC. Un prospecto no debe tratarse como una fila desechable que deja de existir cuando compra. Es una persona con necesidades, materiales, aplicaciones, decisiones, conversaciones y relaciones. El expediente comercial debe hacer accesible ese contexto a quien tiene autorización para atenderlo.

Por ejemplo, una persona conoce una máquina en una exposición y escribe por WhatsApp. La exposición es el origen de adquisición y WhatsApp es el canal de contacto; una llamada posterior es una interacción adicional, no una razón para cambiar el origen. Si esa misma persona evalúa una cortadora de fibra y una máquina de grabado para dos decisiones de compra diferentes, sus oportunidades se registran por separado, pero continúan vinculadas a un mismo expediente.

La condición de cliente nace de una primera venta ganada. No se crea automáticamente un expediente nuevo, no se pierde el historial del interesado y una recompra perdida no elimina compras anteriores. La empresa puede ser útil como contexto, pero no es obligatoria en la Fase 1. Tampoco hay una obligación de introducir una entidad de empresa completa antes de que el negocio la necesite.

El elemento verdaderamente diferenciador es la **independencia de responsabilidades**. La custodia principal de la relación pertenece al asesor titular del contacto, una actividad puede asignarse a otro asesor y una oportunidad puede tener una responsabilidad propia. Una persona colaboradora puede intervenir en una demostración sin adquirir la custodia ni recibir automáticamente crédito de la venta. La reasignación debe ser una acción deliberada con motivo y registro. Esta independencia debe protegerse en cada cambio y no confundirla con una simple decisión de interfaz.

El flujo conceptual es:

```text
Persona / expediente comercial
  ├─ Datos e historial de interacciones
  ├─ Custodia principal y colaboradores
  ├─ Oportunidad A (decisión de compra independiente)
  │    └─ Actividades y resultado comercial
  ├─ Oportunidad B (otra decisión)
  │    └─ Actividades y resultado comercial
  └─ Compras ganadas → condición de cliente → recompra
```

En el Anexo A de este documento se incorpora el documento comercial completo de Fase 1 para preservar su redacción, ejemplos y decisiones pendientes. Debe consultarse especialmente cuando las intervenciones afecten CRM-01 a CRM-13.

## 6. Contactos, identidad y expediente comercial

La fortaleza actual es que la alta y la búsqueda giran alrededor de la persona. El sistema requiere teléfono válido, nombre y al menos un apellido; correo y empresa pueden incorporarse posteriormente. La normalización permite comparar números escritos de maneras diferentes y mantiene el país de los internacionales. Un celular mexicano de diez dígitos puede coincidir con su equivalente precedido de +52. Si una persona comparte número con otra, existe un mecanismo de excepción justificada.

Esto es diferente de declarar el teléfono una identidad única e inmutable. El contacto necesita un identificador independiente; de otro modo, corregir un número o admitir dos personas con un teléfono compartido rompería la relación con sus actividades, oportunidades e historial. En el futuro, la coincidencia y excepción deberán ser consistentes en el servidor y resistir altas concurrentes.

La revisión quinta comprobó un caso con filtro de cartera de Ana: al buscar el teléfono de Valeria no apareció en la lista filtrada, pero al abrir el alta, el número precargado pasó por una comparación global que sí detectó a Valeria y permitió abrir su expediente. No se acredita un fallo de deduplicación en la creación. Sí conviene acordar si el directorio debe mostrar una vía visible hacia coincidencias fuera del filtro, y cómo limitar esa información cuando exista autorización real.

En el funcionamiento actual faltan dos comportamientos de captura progresiva. FUN-001: el estatus Nuevo, Contactado o Calificado se selecciona en el alta, pero no evoluciona posteriormente desde el expediente. La solución debe acordarse con Ventas: actualización manual o reglas derivadas justificadas; no inventar una barrera de calificación para poder abrir oportunidades. REV-001: el editor permite modificar correo, empresa y exclusión de correo, pero no completar quién inició la conversación, a pesar de que CRM-03 contempla hacerlo más tarde. Deben conservarse el origen y canal iniciales y habilitar la evolución autorizada de los datos pendientes.

UX-002 es otro problema relacionado, pero distinto: un mensaje sugiere editar el teléfono desde una ficha que no ofrece esa función. La mejora inmediata consiste en corregir la instrucción a las capacidades reales. Habilitar una edición de identidad requiere una política separada: quién puede cambiarla, cómo revisar coincidencias y qué conservar históricamente.

### Evolución útil del expediente

La ficha debe ser el lugar para recuperar qué busca la persona, qué se acordó y cuál es el siguiente paso, sin depender de búsquedas por distintos módulos. Mantener las referencias a oportunidades, actividades, notas, conversaciones y compras; evitar duplicar datos comerciales en distintos formularios. A medida que crezca el historial, puede necesitar filtros de fecha, tipo y oportunidad, así como búsqueda de contenido. No imponer todos esos controles hasta observar qué necesitan localizar los asesores.

**Criterio de aceptación representativo:** alta con los tres datos mínimos sin empresa ni correo; detectar números equivalentes, recuperar la misma persona, permitir una excepción justificada para otra persona y conservar el identificador e historial cuando una corrección autorizada de identidad se implemente.

## 7. Oportunidades y pipeline comercial

Una oportunidad representa una compra concreta que puede avanzar desde Exploración hasta Propuesta, Negociación, Ganada o Perdida. El tablero permite visualizar el estado de distintas decisiones de compra. El asesor registra persona, solución CNC, importe en MXN, responsable, etapa y cierre previsto. El contexto de material, medidas y aplicación se conserva en el expediente; si falta información se acuerda el siguiente paso.

CRM-05 y CRM-06 respaldan la apertura manual y la existencia de varios tratos independientes. Dos presupuestos que son revisiones de una misma propuesta no deben contabilizarse como decisiones distintas. Cuando varias máquinas son alternativas a una sola compra, el documento propone manejar un único importe previsto; es una propuesta que debe validarse, no una regla adicional ya cerrada.

Al ganar un trato, se utiliza su fecha real de cierre (en la demo, el día de la operación), se registra el importe y se atribuye el resultado según la responsabilidad de la venta. Al perderlo, solo se cierra ese trato, se documenta el motivo y permanecen los demás. La fecha prevista de un trato abierto sirve para organizar el seguimiento, no representa una venta. No mezclar cartera potencial con ingreso ganado.

En futuras mejoras, facilitar el acceso al contexto y a la siguiente acción desde tarjetas y listas; evitar que los datos críticos queden ocultos por un diseño vistoso, y conservar variantes adecuadas a cada dispositivo. Los cambios de etapa, importe, persona o responsable requieren comprobaciones explícitas. Si el negocio autoriza correcciones sobre cierres históricos, definir antes quién puede hacerlo, motivos, evidencia, fecha y efecto sobre indicadores. No implementar reaperturas o recálculos libres sin acuerdo.

**Criterio de aceptación:** abrir dos oportunidades de un contacto, actualizar una propuesta sin generar una oportunidad adicional, ganar una y conservar la otra abierta. El dashboard suma solo el importe ganado; la persona aparece como cliente una vez. Una oportunidad perdida posterior no altera la venta ya registrada.

## 8. Actividades, agenda y “Mi día del asesor”

Crear una actividad después de acordar el siguiente paso evita que el seguimiento dependa de la memoria del vendedor. Debe tener persona, descripción, fecha y hora local, y asesor responsable; puede asociarse a la oportunidad concreta. “Mi día” reúne vencimientos, tareas del día y tratos próximos al cierre o sin próxima acción. La agenda permite anticipar llamadas, demostraciones, visitas y compromisos de la semana. Es un activo de productividad que conviene conservar.

Completar una actividad debe registrar su resultado y retirarla de los pendientes. Si el comprador pide una semana más, se registra lo ocurrido y se agenda una nueva fecha. Una nota independiente no elimina otras tareas. La ausencia de respuesta es información válida y no equivale automáticamente a perder el trato.

### El defecto más importante: TEC-001 (P1)

En la quinta auditoría, Codex dio de baja a Carlos en Sistemas, abrió una actividad de Valeria que originalmente le correspondía y observó que el editor mostraba a Ana como responsable por defecto. Modificó únicamente la descripción y guardó (incluida la confirmación de fecha vencida). El resultado en memoria quedó asignado a Ana. No era solo una etiqueta visual: se había modificado el valor responsable sin una reasignación intencional.

Esto sucede cuando la lógica de selección de un responsable disponible del formulario no conserva el valor original de una actividad perteneciente a un asesor inactivo. Los informes señalan `src/components/SalesEditor.jsx` y las operaciones de `src/App.jsx`. La consecuencia, si se consolida ese comportamiento, es que actualizar un detalle aparentemente inocuo podría cambiar la responsabilidad comercial, confundir quién debe realizar el seguimiento y dificultar la trazabilidad.

La corrección propuesta es conservar la responsabilidad existente cuando se editen campos ajenos, o exigir una reasignación expresa si una política aprobada impide mantenerla. No transferir por defecto todo lo que tenga un asesor dado de baja. La prueba de regresión debe reproducir el recorrido de Carlos/Valeria/Ana, acreditar el resultado guardado y verificar que no se alteran otras actividades, custodia ni oportunidades.

### Trazabilidad de una actividad completada: FUN-003 (P2)

La finalización actual conserva el resultado y la asociación comercial, pero el objeto resultante del historial pierde metadatos de la actividad original, como identidad, responsable y programación. Aunque el flujo es válido para una demo, antes de construir un historial operativo debe decidirse qué información conservar: a quién correspondía, cuándo se programó, cuándo se resolvió, quién registró el resultado y qué relación tenía con el trato. No hace falta un registro de cada mínima acción si no responde a una necesidad; sí debe poder reconstruirse la responsabilidad y los acuerdos esenciales.

Los recordatorios de pantalla actuales son simulados. Ventas debe definir anticipación y escalamiento antes de crear notificaciones externas. Mi día y agenda pueden tener énfasis visuales adecuados a cada tarea, pero los significados de vencido, pendiente y completado deben ser comprensibles y consistentes.

## 9. Clientes, custodia, colaboración y recompra

Clientes debe funcionar como cartera útil, no como duplicación del directorio. La primera oportunidad ganada origina la condición de cliente y permite revisar compras anteriores. La regla de demostración conserva al titular del contacto como responsable principal; si estaba sin asignar, utiliza al asesor del cierre. El crédito histórico de una venta corresponde al asesor que ganó la operación. El negocio debe confirmar definitivamente la custodia cuando titular y cerrador son distintos.

La colaboración permite que una especialista de otro equipo participe en una demostración o actividad sin apropiarse del expediente ni dividir automáticamente una venta. En la demo existe colaboración y registro de cambios. FUN-002 surgió porque localizar los expedientes compartidos desde una cartera personal puede no ser inmediato. La quinta auditoría redujo la prioridad a P3: la regla CRM-10 no exige una pantalla exclusiva de compartidos y la ausencia de esa vista no demuestra una denegación de autorización. Probar cómo encuentra su trabajo un colaborador y añadir un filtro, acceso contextual o vista dedicada solo si aporta valor.

Una reasignación de custodia requiere destino, motivo, confirmación y registro de responsable anterior, nuevo y fecha. Las actividades y oportunidades pendientes se revisan de manera independiente. Los cambios de asesor, zona o estado de cuenta no deben reescribir automáticamente el crédito histórico de ventas. Esto es importante al definir identificadores y el comportamiento de bajas en el futuro.

La recompra debe abrir una oportunidad desde el expediente original, conservar las compras anteriores y permitir nuevos seguimientos. Si el nuevo trato se pierde, la persona sigue siendo cliente por su primera venta ganada. Las pruebas deben demostrar que no se crea otro expediente ni se modifican las ventas históricas.

## 10. Correos masivos y WhatsApp compartido

El prototipo no efectúa envíos. Permite segmentar una audiencia y simular una comunicación. No deben interpretarse sus pantallas como una conexión activa con un proveedor. La segmentación por interés inicial en corte o grabado es intencional en la Fase 1, no una regla accidental que haya que eliminar.

Los leads pueden recibir promociones o lanzamientos relevantes y los clientes invitaciones, felicitaciones y propuestas vinculadas a su relación. Para evitar duplicidades, comparar correos sin espacios exteriores ni distinción por mayúsculas, descartar registros sin dirección y excluir una dirección repetida si existe una baja aplicable. Compartir el expediente no multiplica destinatarios. Antes de cualquier envío real, Mercadotecnia y Gerencia deben definir preferencias, autorizaciones, bajas, proceso de revisión y tratamiento de conversaciones comerciales activas. Se requerirá evidencia de entrega y resultado, manejo de errores y reintentos, no solo una pantalla de vista previa.

La intención de WhatsApp es una línea comercial común. En una conexión futura, un número entrante debe buscarse en toda la cartera autorizada; si hay una coincidencia se recupera el contexto, si no hay se propone el alta, y si existen múltiples personas con el número se pide verificar antes de asociar la conversación. No asignar una identidad automáticamente en un caso ambiguo.

Acordar qué asesor atiende el hilo, cómo se evitan respuestas simultáneas y cómo se transfiere un turno conservando contexto. Los datos necesarios incluyen asesor, sentido, hora, estado de entrega y oportunidad cuando corresponda. La integración requiere un contrato aislado del dominio y controles de acceso. No seleccionar proveedor, contratar servicios, transmitir datos o instalar una integración todavía.

Otras automatizaciones e IA pueden evaluarse posteriormente para sugerir siguientes pasos, resumir historial o asistir en redacción. Deben ser útiles al asesor, verificables y no sustituir decisiones comerciales, cambiar identidades, cerrar ventas o enviar comunicaciones sin controles. No añadir automatización por popularidad tecnológica.

## 11. Dashboard comercial e interpretación de cifras

El dashboard debe responder preguntas operativas: qué se ganó, cuánto falta para la meta, qué tratos pueden cerrarse después y qué compromisos requieren atención. Ventas y cartera potencial son conceptos diferentes. Una oportunidad abierta, aunque tenga fecha prevista próxima e importe elevado, no es una venta ganada.

Los periodos también tienen importancia: el día usa la fecha real de hoy; la semana acumula desde el lunes hasta hoy incluso cuando el lunes pertenece al mes anterior; el mes acumula desde su primer día. Los periodos se solapan y no se suman entre sí. Los porcentajes se calculan respecto de la meta del periodo; pueden exceder 100 %. El faltante no es negativo (máximo entre cero y meta menos ganado). Las metas deben gestionarse por vigencia y asesor según decisión comercial, no asumir que los importes ficticios son valores reales.

La quinta auditoría contrastó una muestra con fecha fija: ventas generales del día $128,000 MXN, semana $598,000 y mes $1,313,000. Carlos acumulaba $322,000 frente a una meta semanal de $245,000; el resultado mostrado fue 131 % y excedente de $77,000. Los cálculos muestreados coincidieron. Esta comprobación no demuestra corrección matemática de todas las combinaciones posibles.

TEC-004 (P3) trata una diferencia semántica, no un error matemático confirmado. “Mi día” utiliza posiciones competitivas para empates y el dashboard utiliza posiciones ordinales. Además, las cohortes de asesores y los periodos disponibles no son exactamente los mismos. Antes de uniformar debe decidirse qué posición comunica cada pantalla. Si Gerencia quiere comparar exactamente la misma población y periodo, definir el tratamiento de empates y asegurar que las mismas entradas generen el mismo resultado. Si las vistas responden a preguntas distintas, explicar esa diferencia.

Conservar los selectores por asesor, zona y periodo que resulten útiles y permitir acceder a las operaciones que explican la cifra. Antes de producción, definir cómo influyen altas, bajas, cambios de zona, metas históricas y correcciones de cierres. No añadir KPIs por decoración; cada indicador debe tener una fórmula, población, periodo y una decisión a la que contribuye.

## 12. Experiencia de usuario, diseño y productividad

La tercera auditoría encontró una dirección visual profesional: navegación oscura, superficies claras, acciones principales en azul y rojo reservado a la identidad. Esa coherencia se puede conservar sin imponer la misma estructura a todos los módulos. Un directorio necesita comparar filas; un pipeline necesita representar etapas; una agenda necesita orientación temporal; un expediente necesita continuidad narrativa; un dashboard necesita comunicar cifras verificables. Cada pantalla debe responder a su tarea.

El objetivo de diseño no es que el CRM se parezca visualmente a un producto conocido, sino que los asesores comprendan dónde están, qué necesitan atender y qué sucedió después de ejecutar una acción. Eliminar texto redundante, controles decorativos y navegación innecesaria; preservar los mensajes que explican errores o decisiones. Mantener un sistema visual consistente de tipografía, espaciado, botones, campos, estados y jerarquías. Usar señales de estado comprensibles incluso sin responder solo al color. La densidad debe equilibrar exploración de muchos registros y comodidad de uso prolongado.

### Directorio y tamaño de pantalla (UX-001, P2)

La auditoría capturó aproximadamente siete filas completas en 1920 × 1080 y, en un escenario ficticio de 10,000 contactos a 1280 × 600, aproximadamente una completa y parte de otra. En 390 × 844 la navegación se reorganizó y no se observó desbordamiento horizontal global; sin embargo, paginación y desplazamiento consumían bastante espacio. El pipeline de cinco etapas se observó sin desbordamiento horizontal a 1280 × 720. La agenda y Mi día eran operables mediante scroll a 1280 × 600.

La evidencia permite afirmar que hay una oportunidad de reasignar espacio vertical en determinadas resoluciones, no que los vendedores trabajen más lento. Conviene revisar alturas fijas, cabeceras, filtros, paginación, redundancia de controles y disposición de la ficha. No eliminar orientación, búsqueda o acciones esenciales para ganar una fila. Comparar variantes con tareas representativas: localizar una persona, filtrar por asesor, retomar contexto y registrar una interacción. Medir tiempo, errores, necesidad de ayuda y recuperación de posición, sin fijar metas arbitrarias.

### Historial y contexto (UX-004, P3)

Se revisó un expediente ficticio con 220 interacciones. Había una última conversación y 219 anteriores; el mecanismo ampliaba resultados de 20 en 20. Este patrón puede volverse laborioso al buscar acuerdos antiguos, pero no se midió su impacto. Observar qué buscan los asesores y cuándo. Evaluar búsqueda, filtros por tipo u oportunidad, selección por fecha o carga incremental, manteniendo el contexto de la ficha y las interacciones recientes visibles. Priorizar esta mejora según necesidad de crecimiento demostrada.

### Mensajes, colores y estados

UX-002 debe corregirse pronto porque induce a intentar una acción inexistente (editar teléfono en la ruta referida). UX-003 describe diferencias cromáticas para vencimientos entre Agenda y Mi día. La prioridad reconciliada es P3: no se acreditó confusión operativa, y es posible que cada contexto requiera un énfasis distinto. Definir qué significan los estados y asegurar etiquetas e iconografía comprensibles; comprobar con usuarios antes de imponer estética idéntica.

Los formularios actuales tienen confirmaciones y validaciones útiles. En una versión conectada deben añadir estados claros de espera, guardado, error, conflicto y recuperación sin perder borradores o selección. Una confirmación no debe aparentar éxito cuando solo comenzó una petición. Evitar dobles envíos, cerrar formularios solo tras confirmación fiable y permitir una salida comprensible si surge un error.

### Accesibilidad, ergonomía y responsive

La revisión de contrastes y tamaños fue parcial. Las referencias a WCAG 2.2 AA son objetivos de evaluación, no una declaración de cumplimiento. Probar navegación con teclado, foco visible, orden de tabulación, etiquetas, asociación de mensajes con campos, uso sin depender del color, modales y restauración del foco. Probar zoom, textos largos, campos faltantes, resoluciones pequeñas, otras densidades y lector de pantalla cuando corresponda. Los distintos tamaños deben priorizar tareas y conservar acciones, no reducir indiscriminadamente todo el contenido.

El éxito de UX se debe validar en recorridos completos y no por preferencias aisladas. No hay una investigación de usuarios ni mediciones reales acreditadas todavía.

## 13. Arquitectura futura: conectar sin perder el producto

La aplicación necesita separar tres responsabilidades conceptuales. La **presentación** muestra datos y captura intenciones del usuario. El **dominio** expresa operaciones e invariantes comerciales, como conservar el responsable de una actividad, impedir duplicaciones accidentales y reconocer una venta ganada. El **acceso a servicios** traduce esas operaciones a consultas y escrituras con una autoridad de servidor. Actualmente una parte considerable de las tres ocurre dentro del frontend. Esa característica es comprensible para una demo, pero dificulta operar datos compartidos.

Una evolución proporcional consiste en conservar los componentes que ya funcionan, mover o encapsular las operaciones según se vuelvan necesarias, establecer contratos de entrada/salida y conectar un recorrido limitado. No construir por adelantado todos los endpoints, tablas, módulos de administración o infraestructura. Validar primero que la frontera seleccionada puede proteger una operación real de negocio.

La hipótesis recomendada es un backend centralizado y modular en sus responsabilidades, capaz de controlar identidad, autorización, validación e integridad. A medida que se demuestre una necesidad, pueden separarse módulos o introducirse soluciones de caché, búsqueda, tareas diferidas o cola de procesamiento. No se acredita una necesidad actual de microservicios, arquitectura de eventos distribuida, Kubernetes ni un rediseño general. Esa hipótesis sigue abierta a evaluación.

**No se ha seleccionado:** lenguaje o framework de backend, motor de base de datos, API REST/GraphQL, ORM, proveedor de identidad, plataforma cloud/servidor, proveedor de WhatsApp o correo, esquema definitivo, estrategia de despliegue ni presupuesto. La elección debe partir de los requisitos y restricciones de Asia Robótica, el equipo responsable y el primer recorrido conectado. Evaluar opciones por mantenibilidad, coste de operación, madurez, controles, recuperación, interoperabilidad, experiencia del equipo y facilidad de pruebas, no solo por preferencias de una IA.

### Qué preservar y qué sustituir

| Activo | Tratamiento propuesto | Motivo |
| --- | --- | --- |
| Navegación y componentes útiles | Conservar/adaptar | Familiaridad y flujos ya probados; necesitarán estados remotos |
| Expediente, pipeline, Mi día, agenda, Clientes | Conservar/adaptar | Contienen el conocimiento comercial y deben mantener relaciones |
| Normalización, excepciones telefónicas, fórmulas | Conservar como referencia comprobable | La implementación puede cambiar, las reglas no deben perderse |
| Datos de control, escenarios y seis scripts | Conservar y ampliar | Facilitan regresiones reproducibles |
| Campañas y conversación simulada | Reutilizar conceptualmente | El envío real necesita contratos y controles propios |
| Estado central en memoria | Sustituir progresivamente como almacenamiento operativo | No garantiza durabilidad, integridad o compartición real |
| Perfiles ficticios y referencias por nombre | Sustituir en conexiones | No ofrecen identidad y autorización fiables |
| Guardado síncrono | Adaptar antes de conectar | Una petición puede tardar, fallar o tener conflicto |
| Referencias de otros proyectos | Inspiración con procedencia | No son requisitos del CRM |

## 14. Identidad, datos persistentes e integridad

MAD-003 (P1 para conexión) reúne dos observaciones relacionadas pero distintas: identificadores generados mediante mecanismos locales de la sesión y referencias a asesores por nombres. Un nombre puede repetirse, cambiar o pertenecer a una cuenta inactiva; un identificador generado para un escenario de demostración no garantiza continuidad entre reinicios. En el futuro, las referencias deben basarse en identidades estables, conservando etiquetas para mostrar información y los datos históricos que el negocio realmente necesita. No utilizar teléfono, correo o nombre como identificador absoluto.

MAD-002 (P0 para datos reales) representa la ausencia actual de persistencia e integridad operativa. Guardar una persona, una oportunidad y su actividad en un servidor no equivale a garantizar que la actualización sea correcta. Si una operación afecta varios registros, debe mantener la coherencia del dominio. Por ejemplo, ganar una primera oportunidad debe conservar su relación, fecha e importe y comportarse de manera coherente con la condición de cliente, sin duplicarla. Una reasignación debe incluir el registro necesario y no modificar responsabilidades no relacionadas.

La base de datos futura debe expresar restricciones sobre identidades y relaciones válidas, permitir excepciones autorizadas de teléfono compartido, manejar cambios de datos e identificadores históricos y evitar eliminaciones que borren información necesaria. No imponer en esta etapa un esquema detallado. Decidir qué información debe conservarse, durante cuánto tiempo y con qué acceso antes de definir campos y retención.

### Concurrencia y consistencia: problemas que todavía no se han comprobado en operación real

Dos asesores podrían dar de alta al mismo contacto a la vez o editar el mismo expediente desde sesiones diferentes. Reintentar una solicitud tras un error de red podría duplicar una actividad si el servidor recibió la primera operación pero el cliente no recibió respuesta. Dos cambios sobre una oportunidad podrían sobrescribirse silenciosamente. Una doble finalización podría duplicar el resultado o distorsionar el estado. Estos son escenarios de diseño y prueba futuros; no incidentes observados en la demostración de un solo navegador.

Definir cómo detectar conflictos, cómo validar y registrar excepciones, y qué debe ocurrir ante un reintento de la misma intención. Una operación idempotente evita repetir efectos por el mismo intento, mientras que un control de versión o mecanismo equivalente puede detectar cambios sobre datos desactualizados. Elegir mecanismos concretos según la plataforma y los casos, no por moda. En operaciones multientidad, probar rollback o garantías equivalentes para evitar estados parciales.

### Cambio de guardado (MAD-004, P1 para conexión)

Los formularios parecen guardar de forma inmediata porque el estado vive en el navegador. En la versión conectada, el resultado deberá distinguir borrador, petición en curso, éxito confirmado, validación rechazada, interrupción y conflicto. Preservar datos de captura ante un fallo y permitir reintentar de forma segura. Asegurar que las vistas solo comuniquen un éxito real y reflejen el estado confirmado. No incorporar optimismo, caché o sincronización offline sin una estrategia de consistencia adecuada.

## 15. Seguridad, privacidad y control de acceso

MAD-001 se clasifica como P0 para datos reales. Los perfiles y filtros actuales permiten ensayar el trabajo de distintos roles, pero no son una frontera de seguridad. Ocultar una fila o botón en el navegador no constituye autorización. Un servidor futuro deberá comprobar la identidad del usuario y sus facultades sobre cada operación y expediente, independientemente de lo que la interfaz muestre.

Diseñar una matriz de acceso con Ventas, Coordinación, Gerencia, Mercadotecnia y Sistemas. Incluir alcance por zona, expediente, titularidad y colaboración, así como lectura, modificación, exportación, cierre, corrección, reasignación, campaña y acciones administrativas. Distinguir la administración de cuentas de la facultad de consultar datos comerciales. Dar los mínimos permisos necesarios y comprobar que un colaborador no puede realizar operaciones fuera de su alcance.

La autenticación debe resolver alta/baja, sesiones, recuperación, cambio de perfil y revocación. Seleccionar mecanismos y proveedores con evaluación específica; no implementar autenticación casera por comodidad. Proteger secretos y configuraciones fuera del código del cliente, cifrar comunicaciones en tránsito, limitar exposición de datos, validar entradas, atender fallos de dependencia y revisar registros para que no filtren datos sensibles. Realizar pruebas positivas y negativas de autorización y no confiar exclusivamente en que la interfaz no ofrece un control.

En privacidad, identificar datos personales, finalidades, cantidades necesarias, acceso, exportación, retención y mecanismos de exclusión o corrección. Las pruebas y desarrollo deben utilizar datos ficticios o adecuadamente anonimizados según una política autorizada. No conectar datos comerciales reales ni credenciales con agentes de IA o proveedores no autorizados. Las obligaciones legales y de comunicación aplicables en México deberán verificarse con responsables competentes antes de operar; este documento no es una evaluación legal.

Referencias como OWASP ASVS pueden orientar los criterios técnicos de verificación y WCAG los de accesibilidad, pero la existencia de una lista no acredita que la aplicación cumpla ninguna norma. La auditoría de demo no ejecutó pruebas completas de seguridad.

## 16. Escalabilidad, rendimiento, operación y recuperación

Los escenarios de demostración permiten generar muchos contactos y actividades para observar la interfaz. La auditoría UX revisó, entre otros casos, un directorio de 10,000 contactos y un expediente con 220 interacciones. Son pruebas visuales o funcionales en un entorno ficticio, no ensayos de capacidad operativa con usuarios simultáneos ni base de datos.

Antes de definir una estrategia de escalabilidad deben conocerse los volúmenes, el crecimiento de históricos, la cantidad de usuarios simultáneos, el dispositivo y la conectividad habituales, la frecuencia de búsqueda/escritura y las expectativas de respuesta. Medir latencia de consultas y guardados, errores, uso de recursos, carga concurrente y renderizado con condiciones representativas. No interpretar el número de registros generados como respuesta sobre capacidad de producción.

Cuando un volumen comprobado lo justifique, evaluar paginación y filtros de servidor, índices de los patrones reales, reducción del volumen transferido, virtualización de listas pesadas u optimización de consultas. Mantener condiciones de identidad y permisos en cada búsqueda, no trasladar toda la cartera al navegador por comodidad. Cachés, buscadores especializados, colas o infraestructura distribuida son opciones que requieren un problema medido. La optimización visual no debe sacrificar claridad ni accesibilidad.

La operación necesita entornos diferenciados para desarrollo, comprobación, piloto y producción según el alcance. Definir configuración, gestión de secretos, despliegue controlado, migraciones verificadas y posibilidad de volver a una versión segura. Establecer observabilidad con registros, métricas, errores y alertas útiles, sin exponer información personal. Debe haber responsables de soporte, procedimiento para incidentes y una forma de detener o revertir el piloto.

**MAD-005 (P1 operativo, condición obligatoria para datos reales)**: no se acreditó una restauración de datos en el repositorio. Una copia de respaldo por sí sola no demuestra recuperabilidad. Antes de usar datos reales definir quién restaura, con qué procedimiento, qué pérdida de datos es aceptable y cuánto tiempo de interrupción tolera el negocio; ensayar una restauración, comprobar integridad, permisos y relaciones, y documentar resultado. La auditoría no evaluó infraestructura externa ni fijó objetivos numéricos de recuperación. No declarar que una plataforma determinada ofrece la garantía requerida sin comprobarla.

## 17. Calidad del software y estrategia de validación

Compilar y aprobar los seis scripts existentes demuestra que ciertas funciones y escenarios de dominio funcionan en la versión revisada. No demuestra que todos los recorridos de interfaz y sus transiciones sean correctos. TEC-003 (P2) identifica esa brecha: los scripts no ejercitan los formularios completos ni `App.commit`. El defecto TEC-001 ilustra el riesgo de que las funciones unitarias pasen mientras la edición final modifica un dato ajeno.

Mantener las pruebas existentes y añadir cobertura enfocada según la importancia de la operación. La primera regresión debe reproducir el cambio involuntario de responsable. Después, cubrir alta con coincidencias y excepciones, protección de identidad, captura progresiva, independencias de responsabilidades, completar y reprogramar actividades, cerrar oportunidades, condición de cliente, recompra, exclusiones y totales de ventas. No perseguir un porcentaje arbitrario de cobertura ni cambiar toda la herramienta de pruebas sin necesidad.

| Tipo de prueba | Qué debe demostrar |
| --- | --- |
| Dominio | Normalización, excepciones, fechas, cálculos, metas, audiencias e invariantes |
| Transición de interfaz/estado | El formulario guarda solo la intención autorizada; no hay efectos laterales |
| Integración futura | Autorización efectiva, lectura tras escritura, validación, reintentos y conflictos |
| Manual/UX | Tareas completas, navegación, foco, mensajes, responsive y recuperación de errores |
| Con asesores | Finalización, comprensión, tiempo, errores, ayuda solicitada y recuperación |
| Seguridad | Facultades permitidas y denegadas por rol, sesión, recurso y operación |
| Capacidad futura | Carga representativa, latencias, errores y recursos |
| Operación | Restauración, integridad posterior, soporte, detección y atención de fallos |

Ejecutar las pruebas pertinentes antes y después de cada modificación; conservar evidencia suficiente para que una segunda persona reproduzca el resultado. Registrar cambios deliberados de reglas y no alterar una prueba solo para que apruebe. Un build verde no sustituye las pruebas de comportamiento. No afirmar que se verificó una matriz visual o un conjunto de pruebas no ejecutado.

## 18. Matriz completa de hallazgos y prioridades reconciliadas

Los identificadores se conservan porque enlazan el diagnóstico con el trabajo futuro. La prioridad depende de la etapa. P1 representa alta prioridad; P2, mejora significativa; P3, mejora o investigación que admite diferirse; P0 representa una condición bloqueante *en el contexto especificado*. En la demo ficticia no se identificaron P0. Para datos reales sí son bloqueantes la autorización y persistencia, además de exigirse la recuperación y demás condiciones de entrada.

| ID | Prioridad reconciliada | Tipo y situación | Acción / referencia |
| --- | --- | --- | --- |
| TEC-001 | P1 | Defecto reproducido: cambia de Carlos a Ana al editar descripción de actividad de asesor inactivo | Corrección localizada y regresión, CRM-07/09; §8 |
| TEC-002 | P2 | Mezcla de documentación de arquitectura propuesta, otro diseño y cotizador | Aclarar autoridad, alcance y procedencia; §19 |
| TEC-003 | P2 | Pruebas de dominio sin protección de transiciones completas | Regresiones orientadas a operaciones críticas; §17 |
| TEC-004 | P3 (antes P2) | Rankings con empates, poblaciones y periodos distintos, sin error aritmético demostrado | Definir semántica con Gerencia; §11 |
| FUN-001 | P2 | No hay evolución posterior de estatus comercial | Acordar avance manual/derivado, CRM-04; §6 |
| FUN-002 | P3 (antes P2) | Localización de expedientes compartidos; no acredita denegación de acceso | Medir tareas y mejorar descubrimiento, CRM-10; §9 |
| FUN-003 | P2 | Finalización pierde metadatos originales de actividad, conserva resultado y trato | Acordar trazabilidad y protegerla, CRM-07; §8 |
| UX-001 | P2 | Baja superficie útil del directorio en determinadas resoluciones | Ajustar densidad y medir tareas; §12 |
| UX-002 | P2 | Mensaje dirige a edición de teléfono inexistente | Ajustar indicación; edición autorizada es trabajo aparte; §6 |
| UX-003 | P3 (antes P2) | Colores de vencimiento distintos sin daño medido | Revisar significado y evidencia de uso; §12 |
| UX-004 | P3 | Navegación secuencial del historial extenso | Investigar recuperación y optimizar según necesidad; §12 |
| MAD-001 | P0 para datos reales | Identidad y autorización real no implementadas, aceptable en demo | Autoridad de servidor y pruebas de acceso; §15 |
| MAD-002 | P0 para datos reales | Sin persistencia ni integridad operativa | Durabilidad, invariantes, concurrencia; §14 |
| MAD-003 | P1 para conexión | Identificadores locales y referencias por nombres | Identidades estables e independientes de etiquetas; §14 |
| MAD-004 | P1 para conexión | Guardado síncrono sin contrato de errores remotos | Espera, confirmación, fallo, reintento y conflicto; §14 |
| MAD-005 | P1 operativo; condición de entrada | Recuperación no acreditada en el entorno auditado | Respaldo y restauración ensayada antes de datos reales; §16 |
| REV-001 | P2 | Iniciativa de la conversación no editable después del alta | Captura progresiva conforme a CRM-03; §6 |

Conteo del inventario actual/evolutivo: 1 P1, 7 P2 y 4 P3. Los otros cinco registros son de madurez. No reducir o modificar prioridades sin explicar qué nueva evidencia o contexto lo justifica. TEC-001 no es equivalente a TEC-003 (un defecto versus una brecha de prueba). FUN-003 no es equivalente a MAD-002 (metadatos versus persistencia e integridad general). UX-002 no es equivalente a REV-001 (mensaje versus captura progresiva). Se pueden agrupar intervenciones, pero deben conservarse sus criterios de aceptación.

### Interpretaciones que se descartaron en la reconciliación

No hay base para declarar un cálculo incorrecto por TEC-004, una vulneración de permisos por FUN-002 ni una pérdida de productividad medida por UX-001. No se deben marcar como defectos la ausencia de empresa obligatoria, la segmentación por interés inicial o el cliente derivado de una ganada, pues están contemplados en las reglas. La ausencia de backend, autenticación y persistencia es una limitación explícita de la demo: no implica que el frontend local esté caído. No afirmar que WhatsApp está conectado.

## 19. Documentación confiable y desarrollo asistido por IA

El segundo hallazgo técnico (TEC-002) es importante porque los desarrolladores y los agentes suelen construir según instrucciones escritas. En la revisión se encontraron tres fuentes con alcance diferente: `reglas_diseno/README.md` contiene propuestas de arquitectura y enlaces a documentos no presentes; `reglas_diseno/DESIGN_SYSTEM.md` corresponde a la plataforma de Asignación de Servicios y puede inspirar diseño sin imponer su arquitectura; `reglas_diseno/REGLAS_NEGOCIO.md` documenta el Cotizador AR y se declara borrador. No debe sustituir las reglas CRM-01 a CRM-13 ni considerarse una especificación de este CRM.

El repositorio sí tenía README de ejecución y material de usabilidad útil. No se encontró `AGENTS.md` en el checkout auditado. Conviene conservar evidencia y archivos de referencia, indicar procedencia y mantener una fuente canónica por asunto. Evitar copiar reglas completas en diversos documentos y convertir las auditorías en una lista de instrucciones para ejecutar.

### Estructura mínima propuesta (todavía no creada en el repo auditado)

| Archivo candidato | Finalidad |
| --- | --- |
| `README.md` | Qué existe realmente, cómo se ejecuta, límites y mapa documental |
| `AGENTS.md` | Instrucciones operativas para humanos/IA: Git, alcance, preservación de cambios, validación y handoff; enlazar reglas, no duplicarlas |
| `docs/producto.md` | Contexto comercial, glosario, reglas CRM-01–13, decisiones aprobadas y pendientes, aceptación |
| `docs/arquitectura.md` | Estado implementado, fronteras, contratos, decisiones técnicas con justificación y estado |
| `docs/calidad.md` | Comandos, recorridos críticos, aceptación, pruebas, evidencias y condiciones de piloto |

Los nombres son propuestas. Si existe documentación equivalente, se debe adaptarla en lugar de duplicarla. Un registro de decisiones puede empezar en arquitectura, sin crear un archivo para cada cuestión. Cada regla o decisión debe indicar su estado, fuente, alcance, área que valida y revisión. Las instrucciones de un responsable autorizado prevalecen en su ámbito; las reglas aprobadas definen el comportamiento deseado; el código y las pruebas documentan el estado actual; la auditoría quinta fija la interpretación histórica; las referencias externas no reemplazan decisiones locales.

### Forma de trabajar con Codex u otra IA

Cada intervención debe comenzar con un objetivo verificable y un alcance pequeño. Revisar rama, HEAD, diferencias y cambios ajenos antes de editar. Consultar las reglas relacionadas y definir el comportamiento de aceptación y las exclusiones. Investigar solo incertidumbres que cambien la solución. Proponer y solicitar la autorización correspondiente, ejecutar el cambio acordado, correr pruebas pertinentes, examinar el diff y actualizar exclusivamente documentación afectada.

Evitar modificar simultáneamente las mismas operaciones mediante varios agentes. No usar comandos destructivos ni sobrescribir el trabajo ajeno. No instalar paquetes, actualizar dependencias, introducir integraciones, cambiar el diseño o refactorizar grandes áreas por iniciativa propia cuando el objetivo sea otro. Si surge necesidad de ampliar alcance, explicarla y obtener dirección.

Para cambios críticos (identidad, permisos, cierres, concurrencia, integridad, recuperación) conviene revisión independiente y pruebas negativas. Para una modificación mínima y reversible, usar una revisión proporcional. El handoff al finalizar debe contener tarea, HEAD, modificaciones concretas, reglas/IDs afectados, pruebas ejecutadas con resultado real, archivos relevantes, decisiones pendientes, riesgos y siguiente paso. No depender de releer una conversación entera.

## 20. Decisiones que deben resolver las áreas responsables

Estas decisiones no son una lista de bloqueantes para todo el proyecto. Solo impiden implementar definitivamente el comportamiento que depende de ellas. Los responsables son áreas sugeridas, no asignaciones aprobadas. No debe suponerse que todas las propuestas del documento comercial se encuentran formalmente aprobadas; no se aportó un acta general de aprobación.

| Área sugerida | Pregunta de decisión | Qué depende de ello |
| --- | --- | --- |
| Gerencia y Ventas | ¿Quién puede corregir una venta cerrada, en qué casos y con qué evidencia? | Reapertura, ajustes, permisos, historia y dashboard |
| Gerencia y Ventas | ¿Quién conserva la custodia cuando titular y cerrador son distintos? | Atención posterior; preservar el crédito del cierre mientras tanto |
| Coordinación y Gerencia | ¿Cómo revisar cartera, tratos y tareas de un usuario que se desactiva? | Baja real y reasignaciones explícitas; TEC-001 puede corregirse sin decidir todo |
| Ventas y Gerencia | ¿Qué puede consultar/modificar quien colabora? | Matriz de acceso y presentación de trabajo compartido |
| Ventas | ¿Qué acciones permiten avanzar Nuevo / Contactado / Calificado? | FUN-001; no implantar automatismos no aprobados |
| Ventas y Sistemas | ¿Quién puede corregir nombre/teléfono y cómo validar coincidencias? | Edición de identidad conectada; antes puede corregirse UX-002 |
| Ventas | ¿Quién completa o rectifica iniciativa pendiente? | REV-001 y auditoría de cambios |
| Gerencia y Sistemas | ¿Qué atributos históricos conservar al cambiar zona, nombre o cuenta? | Atribución histórica, reporting y conservación |
| Gerencia | ¿Cuáles son las metas, su vigencia, tratamiento de altas/bajas y empates? | Comparación por periodos y ranking TEC-004 |
| Ventas y Coordinación | ¿Cuándo recordar o escalar compromisos? | Notificaciones, urgencias y UX-003 |
| Mercadotecnia y Gerencia | ¿Qué preferencias, autorizaciones, bajas y aprobaciones rigen campañas? | Primer envío real, exclusiones y comunicaciones activas |
| Ventas, Mercadotecnia y Sistemas | ¿Cómo distribuir atención de una línea compartida? | WhatsApp, turnos, autoría, entrega y soporte |
| Gerencia y áreas participantes | ¿Quiénes, qué datos, procesos, volumen y soporte incluye el primer piloto? | Criterios de entrada, capacidad y preparación real |

Además, queda por definir el presupuesto, las restricciones de despliegue y operación, la capacidad del equipo técnico, los objetivos de recuperación y las expectativas medibles de rendimiento. No inventar valores a partir de ejemplos ficticios.

## 21. Investigación y referencias: cómo obtener mejores prácticas sin copiar un CRM

La consolidación original localizó algunas referencias primarias, pero **no ejecutó un benchmark competitivo completo ni una comparación validada de resultados**. Los productos citados son candidatos a estudiar según un problema, no un ranking. Este documento no es una nueva investigación externa.

Pipedrive puede servir como candidato para investigar actividades, siguiente acción y pipeline. Attio para recuperar contexto en expedientes y relaciones. HubSpot para distinguir segmentación comercial de las preferencias de comunicación. Salesforce para explorar diferencias entre custodia, participación y acceso; Dynamics 365 cuando exista una necesidad acreditada de gobierno empresarial; Zoho CRM como referencia de configuración y mantenimiento de procesos. Otros productos de productividad, sistemas de diseño y calendarios pueden aportar patrones específicos, no una interfaz para copiar.

La metodología recomendada consiste en definir casos propios (alta por teléfono con excepción, dos compras independientes, colaboración, siguiente acción, recompra y audiencia con exclusión). Evaluar las mismas tareas bajo condiciones registradas, consultar documentación primaria de la versión utilizada, distinguir funcionalidad comprobada de afirmaciones comerciales y comparar pasos, comprensión, recuperación de errores, mantenimiento y coste de configuración. Para seguridad y calidad técnica, utilizar documentación oficial de las tecnologías consideradas y ejercicios reproducibles de concurrencia, permisos y restauración. Para accesibilidad, combinar referencia normativa con revisión manual.

Una recomendación externa solo debe convertirse en requisito cuando responda a una necesidad de Asia Robótica y pueda validarse. No copiar estética, esquema de negocio, modelo de precios, jerarquías o automatismos de otro CRM. La mejor práctica es una hipótesis hasta demostrar que funciona en nuestro contexto.

Referencias iniciales incluidas en la consolidación, pendientes de evaluación específica:

- Pipedrive, actividades: https://support.pipedrive.com/en/article/activities
- Attio, gestión de registros: https://attio.com/help/reference/managing-your-data/records/create-and-view-records
- HubSpot, contactos de marketing: https://knowledge.hubspot.com/records/marketing-contacts
- Salesforce, equipos de venta: https://help.salesforce.com/s/articleView?id=sales.salesteam_add.htm&language=en_US&type=5
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- OWASP ASVS: https://asvs.owasp.org/

## 22. Hoja de ruta evolutiva y criterios de salida

Las etapas son una propuesta estratégica y no un calendario contratado. Algunas investigaciones y decisiones pueden avanzar en paralelo, pero no se deben saltar las condiciones para datos reales.

### Etapa 0 — Fundamentos documentales

Establecer un contexto confiable, delimitar la Fase 1, organizar reglas vigentes y pendientes, preservar fuentes y actualizar el mapa del repositorio. La intervención inicial debe ser mínima (TEC-002) y facilitar una corrección concreta; no elaborar toda una biblioteca, redefinir la arquitectura ni paralizar avances. Termina cuando otra persona entiende qué existe, qué se propone y cuál es el siguiente cambio, sin alterar el funcionamiento de la demo.

### Etapa 1 — Estabilización de la demostración

Corregir TEC-001 con una prueba de regresión que primero represente el fallo y luego compruebe el resultado correcto. Resolver UX-002 mediante un mensaje coherente con la capacidad existente. Ampliar las pruebas de transiciones donde aporten valor (TEC-003). Termina cuando editar una descripción no reasigna una actividad de forma involuntaria, los mensajes corresponden a lo que permite la aplicación y los recorridos relacionados siguen funcionando.

### Etapa 2 — Consolidación funcional y UX

Resolver con el negocio el estatus comercial (FUN-001), completar iniciativa (REV-001) y definir conservación de metadatos de actividades (FUN-003). Evaluar y mejorar la densidad del directorio (UX-001) y observar la localización de compartidos, historial, colores y rankings (FUN-002, UX-004, UX-003 y TEC-004). Termina con recorridos ficticios aceptados por usuarios representativos de Asia Robótica, reglas protegidas y decisiones no resueltas explícitas. No añadir comunicaciones reales o infraestructura por anticipación.

### Etapa 3 — Preparación para conexión

Definir las operaciones e invariantes del primer recorrido, identidades estables (MAD-003), contratos asíncronos (MAD-004), facultades y condiciones de integridad. Evaluar alternativas de backend y datos de acuerdo con restricciones y evidencia del negocio. Termina con un contrato comprobable que contempla solicitud, espera, éxito, rechazo, reintento y conflicto, sin necesidad de diseñar todos los módulos.

### Etapa 4 — Primer recorrido conectado con datos ficticios

Conectar una capacidad limitada a identidad real de prueba, autorización de prueba, un servicio y almacenamiento persistente. Se recomienda el alta con búsqueda, coincidencias y excepción telefónica justificada. Acreditar persistencia tras reinicio, recuperación por identificador, concurrencia y permisos. El éxito prueba la viabilidad del recorrido, no la preparación del sistema completo.

### Etapa 5 — Piloto operativo limitado

Solo comenzar cuando el alcance, usuarios, datos, permisos, soporte, integridad, recuperación y responsabilidades estén aprobados y comprobados. Incluir únicamente capacidades necesarias y ya validadas. Observar tareas, errores, tiempos, incidentes, resultados y mecanismos de recuperación. Poder detener el piloto si se pierde integridad o no se pueden atender incidencias. Termina con aceptación explícita del negocio y Sistemas de los resultados, no por el mero transcurso de un plazo.

### Etapa 6 — Producción y crecimiento

Ampliar progresivamente las capacidades según lo aprendido. Incorporar integraciones, automatizaciones e informes por etapas, controlar coste y operación, efectuar despliegues gestionados y medir capacidad conforme aumenta el uso. Conservar requisitos de seguridad, recuperación, trazabilidad y calidad. No dar por aprobado un módulo porque otro ya opere bien.

## 23. Primer recorrido conectado candidato: búsqueda y alta de contacto

Este candidato es más informativo que un alta genérica porque exige identidad, normalización, excepciones, autorización, persistencia y experiencia ante errores. No requiere construir todos los procesos de oportunidades, actividades y dashboard al mismo tiempo.

Dos asesores pueden buscar el mismo número con distintos formatos. El servicio debe normalizar y comparar de manera coherente, devolver las coincidencias que se puedan revelar bajo la política de acceso y ofrecer recuperar el expediente correcto. Si la persona no existe, crearla con los tres datos mínimos. Si otra persona comparte el número, requerir excepción justificada y conservar identidades independientes. La consulta posterior debe recuperar el expediente persistido, incluso tras reiniciar el entorno.

Los criterios de aceptación futuros incluyen: no asignar identidad por nombre o teléfono únicamente; validar permisos de lectura/escritura en servidor; impedir una duplicación accidental ante dos altas concurrentes; permitir una excepción legítima; manejar un reintento sin multiplicar registros; informar fallos conservando el borrador; probar el contrato de manera automatizada y validar la tarea completa desde la interfaz. Incluir casos no autorizados y datos ficticios. El diseño de los mecanismos concretos depende de la alternativa tecnológica seleccionada y de las decisiones comerciales.

## 24. Condiciones obligatorias antes de operar con datos reales

No deben introducirse datos reales en una aplicación que conserve perfiles simulados, no pruebe autorización efectiva, pierda datos al recargar o no tenga recuperación ensayada. El hecho de que la demo se vea profesional no elimina ese riesgo.

La entrada a un piloto real requiere identidad y acceso efectivos, almacenamiento duradero, integridad y consistencia de las operaciones incluidas, tratamiento de concurrencia y reintentos, historial necesario de responsabilidades y cierres, evidencias de restauración, alcance y usuarios autorizados, responsables de soporte y mecanismo de atención/detención. Además, las comunicaciones reales necesitan políticas de preferencias, exclusiones, aprobación, registro y controles de entrega. Los módulos no incluidos pueden permanecer como simulaciones claramente separadas o fuera del piloto.

Los objetivos numéricos de latencia, volumen, tolerancia a pérdida de datos y tiempo de recuperación se deben definir con requisitos operativos. No hay base en las auditorías para establecerlos ahora. No prometer certificación, seguridad, disponibilidad o cumplimiento legal a partir de una revisión técnica de demo.

## 25. Próxima intervención recomendada y protocolo de entrega

Si Asia Robótica solicita avanzar desde el estado auditado, **comenzar por consolidación documental acotada (TEC-002)**, no por el rediseño o el backend. Recabar reglas vigentes completas, HEAD actual, resultados y alcance autorizado. Revisar qué documentación ya existe, separar las referencias del cotizador y Asignación de Servicios, identificar fuentes y marcar estados de aprobación. El resultado debe permitir que una IA nueva reconozca las reglas de CRM, las limitaciones explícitas y los 17 identificadores sin introducir cambios funcionales.

La intervención siguiente, separada, debe ser TEC-001. Reproducir el caso original o verificar si se corrigió en la versión actual, acordar aceptación, revisar el cambio mínimo, correr la regresión y pruebas relacionadas, documentar resultado. UX-002 puede resolverse mediante otro cambio delimitado. No es necesario esperar todas las decisiones comerciales para corregir esos comportamientos inequívocos.

Al terminar, entregar evidencia en lugar de una afirmación genérica: qué se comprobó, qué se modificó o no, cómo reproducir, qué pruebas fueron ejecutadas y qué falta. Si aparece un hallazgo nuevo, no forzarlo dentro del inventario histórico: identificarlo, clasificarlo y contrastarlo con las reglas.

**Veredicto final:** conservar el valor de la demostración, evolucionar por operaciones pequeñas y verificables, proteger la identidad del expediente y las responsabilidades comerciales, y convertir la aplicación en una herramienta operativa solo cuando pueda demostrar las garantías correspondientes.

---

## Anexo A. Documento comercial de Fase 1 íntegro

A continuación se conserva la redacción aportada por Asia Robótica el 16 de diciembre de 2026. Es la fuente comercial específica de esta fase. Las referencias a propuestas, decisiones de Gerencia y conexiones futuras se mantienen tal como fueron expresadas; no equivalen a una aprobación definitiva. La estructura de encabezados se ajustó en Markdown para integrarla como anexo, sin cambiar el contenido comercial.

Reglas comerciales para el nuevo CRM

Asia Robótica   |   Ventas de maquinaria CNC   |   Fase 1   |   16 de diciembre de 2026

El contacto es la persona que evalúa una máquina. Su expediente reúne lo que busca, los acuerdos, quién la atiende y el siguiente paso. La empresa es opcional. Un cierre ganado incorpora a la persona a Clientes y conserva su historia para futuras compras.

#### Cómo se organiza el trabajo

**Contactos.** Buscar por celular antes de dar de alta. Registrar la primera conversación, identificar al responsable y acordar la próxima acción.

**Oportunidades.** Abrir un trato por decisión de compra. Registrar máquina, importe, asesor, etapa y fecha prevista. Al cerrar, conservar el resultado real.

**Actividades.** Revisar el calendario, atender los vencimientos y documentar el resultado de cada compromiso.

**Clientes.** Consultar compras y custodia comercial. Iniciar una recompra desde el mismo expediente.

**Correos masivos.** Preparar campañas por audiencia, revisar exclusiones y comprobar el mensaje antes de autorizar cualquier envío futuro.

**Dashboard.** Revisar las ventas del día, la semana y el mes. Comparar el avance con las metas y decidir qué tratos atender primero.

#### Alcance de la primera fase

El encabezado superior conserva las seis secciones en ese orden. Sistemas tiene acceso a la configuración desde el encabezado. El selector de perfil permite ensayar el trabajo de las distintas áreas.

El prototipo utiliza información ficticia en memoria. Recargar la página reinicia la demostración. Los perfiles, las campañas, las conversaciones y los cambios de cuenta son simulaciones. Las decisiones marcadas como propuestas requieren validación comercial.

### 1. Contactos

Una persona puede tener varios intereses y una sola historia comercial.

#### Alta en el primer intercambio

**CRM-01.** Buscar primero el celular, tanto si la persona escribe como si el asesor inicia la conversación. Para guardar se piden celular válido, nombre y al menos un apellido. La falta de empresa o de correo permite continuar.

**CRM-02.** Comparar el número con código de país, ignorando espacios, paréntesis y guiones. Un celular mexicano de diez dígitos se compara con su equivalente con +52. Un número internacional conserva su país.

Una coincidencia requiere revisar a la persona, al responsable y la próxima acción. Si es la misma persona, abrir su expediente o registrar una interacción. Si otra persona comparte el número, elegir «Es otra persona» y justificar la excepción. Cambiar el nombre o el número requiere revisar de nuevo la coincidencia.

#### Qué registrar después

**CRM-03.** Capturar interés inicial, canal y origen si se conocen. Completar después el correo, la empresa y quién inició la conversación. Si falta un dato, dejarlo pendiente en vez de inventar una respuesta.

**Ejemplo.** Una persona conoce una máquina en Expo Manufactura y escribe por WhatsApp. La exposición es el origen y WhatsApp es el canal. Una llamada posterior se agrega al historial y conserva la atribución original.

**CRM-04.** Antes de abrir un trato, dejar en el expediente la aplicación, el material, la necesidad y el acuerdo. Si faltan medidas para evaluar el equipo, agendar una llamada. Nuevo, Contactado y Calificado describen el avance inicial. La calidad de cliente depende de una venta ganada.

#### Criterio para el piloto

Dos asesores que buscan el mismo número con formatos distintos deben encontrar a la misma persona, incluso si un filtro oculta su fila. El celular ayuda a buscar duplicados. El identificador del expediente mantiene la continuidad cuando el número se comparte o cambia.

### 2. Oportunidades

Cada propuesta comercial tiene su propio seguimiento y resultado.

#### Cuándo abrir un trato

**CRM-05.** Cuando la necesidad de una máquina ya se puede seguir como una compra concreta, el asesor abre manualmente la oportunidad desde Contactos u Oportunidades. Selecciona la persona, la máquina o solución CNC, el importe en MXN, el asesor, la etapa y el cierre previsto.

**CRM-06.** Mantener una oportunidad por decisión de compra. Si el mismo taller evalúa corte de fibra y grabado de forma independiente, crear dos oportunidades. Una revisión del importe de la misma propuesta actualiza el trato existente.

**Alternativas.** Si dos máquinas son opciones para una sola compra, proponemos mantener un único importe previsto y describir la alternativa en el expediente. Así se evita sumar dos veces la misma intención de compra.

#### Cómo avanzar por el tablero

**Exploración.** Confirmar material, dimensiones y aplicación. Acordar qué dato falta o qué prueba se realizará.

**Propuesta.** Registrar el importe planteado y acordar cuándo se revisará la respuesta. Vincular la actividad con esta oportunidad.

**Negociación.** Documentar lo que falta para decidir, revisar el cierre previsto y programar el siguiente contacto.

**Ganada.** Confirmar el cierre y el importe. El prototipo registra la fecha del día, incorpora a la persona a Clientes y suma la operación al asesor que la cerró.

**Perdida.** Registrar el motivo y cerrar únicamente ese trato. La persona conserva sus otras oportunidades, compras y conversaciones.

#### Control de resultados

El tablero distingue fechas previstas para los tratos abiertos y fechas reales para los cerrados. Una oportunidad abierta forma parte de la cartera potencial. Solo una ganada suma ventas. Gerencia debe definir quién puede corregir un cierre confirmado y qué evidencia se conservará.

### 3. Actividades

El compromiso debe quedar asociado a la persona y, cuando corresponda, al trato.

#### Del acuerdo al calendario

**CRM-07.** Si la persona dice «En dos días te confirmo», crear la actividad al terminar la conversación. Indicar acción, fecha, hora local y asesor. Si ya hay propuesta, elegir la oportunidad que motivó el seguimiento.

**Ejemplo.** El lunes se presenta una máquina de grabado. El comprador quiere revisar una muestra. El asesor agenda para el miércoles a las 10 h «Confirmar por WhatsApp si la muestra cumple el acabado esperado».

El miércoles el comprador pide una semana más. El asesor registra la respuesta y programa el siguiente miércoles. El trato permanece abierto. Si no hay respuesta, se registra el intento y se acuerda internamente el siguiente paso.

#### Rutina diaria del asesor

**Al entrar.** Revisar las tareas vencidas y las del día. Consultar la agenda semanal para anticipar demostraciones, visitas y llamadas. Abrir el contacto desde la tarjeta para recuperar los acuerdos.

**Al atender.** Completar la actividad con un resultado o reprogramarla. Una nota independiente conserva las demás tareas. Una actividad completada queda en el historial y sale de los pendientes.

**Al terminar.** Revisar los contactos sin próxima acción. Si su única tarea ya venció, necesitan atención aunque la agenda futura esté vacía. Al cerrar una venta, revisar los compromisos que todavía tienen sentido.

#### Coordinación del equipo

La coordinación revisa los pendientes por asesor o zona y resuelve los que siguen sin asignar. Cada tarea debe tener una persona encargada. Compartir un contacto mantiene las responsabilidades existentes.

**Por validar.** El recordatorio del prototipo se consulta en pantalla. Ventas debe definir con cuánta anticipación avisar y cuándo escalar un vencimiento. No hay notificaciones externas activas.

### 4. Clientes

La primera venta ganada inicia la custodia y conserva el expediente original.

#### Cartera, territorio y colaboración

**CRM-08.** Un asesor puede operar solo o dentro de una zona geográfica. La coordinación debe poder revisar el trabajo de una persona y el del equipo. Cada contacto mantiene un responsable principal.

**CRM-09.** Reasignar cambia al responsable del contacto. Exige destino, motivo y confirmación. Conservar el responsable anterior, el nuevo y la fecha. Revisar por separado quién atenderá los tratos y las actividades pendientes.

**CRM-10.** Compartir permite que varios asesores apoyen en el mismo expediente. La custodia permanece con el titular. El apoyo en una visita o una demostración no reparte automáticamente el importe ganado.

**Ejemplo.** Un asesor de la zona Centro pide apoyo a una especialista de Norte para una demostración de grabado. Ambos consultan el mismo contacto. El titular sigue a cargo de la relación y la especialista puede atender la actividad asignada.

#### Primera compra y recompra

**CRM-11.** Al ganar la primera oportunidad, el contacto aparece en Clientes con su historial de compras. En la demostración la custodia sigue al titular del contacto. Si estaba sin asignar, se utiliza el asesor del cierre. El crédito histórico de la venta permanece con quien ganó el trato.

**CRM-12.** Si el cliente busca otra máquina, iniciar Recompra desde su ficha. Abrir una nueva oportunidad y acordar un seguimiento. Una recompra perdida conserva el carácter de cliente y el importe de todas las ventas anteriores.

#### Decisión de Gerencia

Confirmar la custodia cuando el titular y el asesor del cierre son distintos. Antes de desactivar una cuenta, la coordinación debe revisar contactos, tratos y tareas abiertos. Los cierres históricos deben permanecer identificables después de una baja o de un cambio de zona.

### 5. Correos masivos y WhatsApp

Mercadotecnia segmenta las campañas. El asesor mantiene el hilo de la relación.

#### Correos por audiencia

**CRM-13.** Los leads pueden recibir promociones, lanzamientos y ofertas relevantes para su interés. Para clientes se priorizan invitaciones a exposiciones, felicitaciones y propuestas personalizadas según su compra y la relación con el asesor.

**Preparación.** Elegir la audiencia, comprobar el remitente y revisar el número de destinatarios únicos. En la demostración se puede segmentar por condición de cliente, por interés inicial en corte o grabado, o consultar el conjunto.

**Exclusiones.** Descartar registros sin correo y direcciones con baja. Comparar sin espacios exteriores ni diferencias de mayúsculas. Una dirección repetida con una baja debe quedar fuera de la campaña completa. Compartir un contacto no multiplica los envíos.

**Revisión.** Escribir asunto y contenido. Comprobar la vista previa y registrar la simulación. Antes de operar con correos reales, Mercadotecnia debe definir preferencias, autorizaciones, proceso de baja y registro del resultado.

#### Una línea de WhatsApp para todo el equipo

**En el prototipo.** Desde el expediente se identifica la línea comercial común, el contacto y su celular. El asesor simula un mensaje entrante o saliente. La interacción se conserva en la ficha durante la sesión y no sale del navegador.

**Diseño para la conexión futura.** Buscar el celular entrante en toda la cartera. Si hay una coincidencia, ofrecer su historial y su responsable. Si no existe, iniciar el alta con el número precargado. Con varias coincidencias, verificar a quién corresponde antes de asociar la conversación.

**Coordinación propuesta.** Mostrar qué asesor está atendiendo el hilo para evitar dos respuestas. Registrar asesor, sentido, hora, estado de entrega y oportunidad cuando aplique. Un cambio de turno debe conservar el contexto y los siguientes pasos. La conexión a la API queda pendiente.

### 6. Dashboard comercial

¿Qué ganamos, cuánto falta para la meta y qué podemos cerrar después?

#### Cómo leer las cifras

**Ventas de hoy.** Sumar en MXN los importes ganados con fecha real de hoy. Un cierre cuenta una vez. El número de cierres cuenta operaciones, aunque dos correspondan al mismo cliente.

**Semana actual.** Acumular desde el lunes hasta hoy, incluso si el lunes pertenece al mes anterior. El mes actual se mide desde su primer día hasta hoy. Los tres periodos se superponen y se consultan por separado.

**Cartera abierta.** Sumar únicamente Exploración, Propuesta y Negociación. Puede haber operaciones con fecha prevista vencida. En «Por cerrar» se priorizan las fechas previstas más próximas para revisar el siguiente paso.

**Avance.** Dividir las ventas ganadas del periodo entre la meta correspondiente y multiplicar por cien. El faltante es la meta menos lo ganado, con mínimo de cero. Si se supera la meta, conservar el porcentaje real.

#### Ejemplo para validar con Gerencia

Un asesor lleva $194,000 y cierra hoy una venta por $123,000. Si ambas son de esta semana, acumula $317,000. Con una meta semanal de ejemplo de $245,000 alcanza el 129 % redondeado. Una negociación abierta de $348,000 sigue fuera de las ventas ganadas.

#### Decisiones por perfil

**Asesor.** Revisar su posición, el avance semanal y mensual y los tratos que puede destrabar. Abrir el contacto para retomar el acuerdo.

**Coordinación.** Filtrar por zona o vendedor. Revisar qué operaciones explican el importe y qué seguimientos vencidos requieren apoyo.

**Gerencia.** Ajustar metas semanales y mensuales por asesor. La demostración suma las metas de asesores activos y ordena por importe ganado. Las cifras iniciales de $245,000 y $850,000 por asesor son ejemplos. Confirmar importes, periodos y tratamiento de altas y bajas antes de usarlos para evaluar al equipo.

### Operación y validación del piloto

Las pruebas se hacen con personas, operaciones y montos ficticios.

#### Responsabilidades y configuración

**Comercial.** El asesor atiende personas, negocia tratos y registra compromisos. La coordinación organiza la cartera por zona, revisa pendientes y resuelve reasignaciones. Gerencia define metas y revisa resultados.

**Mercadotecnia.** Mantiene los criterios de canal y origen, define audiencias y revisa exclusiones. Debe acordar con Ventas el tratamiento de clientes con una conversación comercial en curso.

**Sistemas.** Administra altas, bajas, perfiles, equipos y restablecimiento de contraseñas. Configura el remitente, la línea compartida y los campos opcionales. El prototipo permite probar un campo adicional y la visibilidad de origen sin modificar los tres datos obligatorios.

**Antes de producción.** Definir permisos por perfil, zona y expediente. Los selectores actuales permiten recorrer la demostración. El control efectivo de acceso, el manejo de homónimos, la persistencia y las comunicaciones reales requieren desarrollo posterior.

#### Prueba de punta a punta

**Identidad.** Buscar un número existente con otro formato. Registrar una interacción sin duplicar el contacto. Después dar de alta a una persona con los tres datos mínimos.

**Seguimiento.** Crear dos tratos, agendar el de grabado y completar la tarea con un resultado. Compartir el contacto y comprobar que conserva al titular. Reasignarlo con motivo y revisar los pendientes.

**Cierre.** Ganar el trato de corte. Verificar que la otra oportunidad siga abierta, que el cliente aparezca una sola vez y que el Dashboard sume solo la venta ganada. Iniciar una recompra desde Clientes.

**Comunicación.** Simular un mensaje desde el expediente. Excluir una dirección y comprobar la audiencia antes de simular una campaña.

**Registro de hallazgos.** Anotar por tarea el tiempo, las dudas, la ayuda necesaria y cualquier venta, contacto o actividad duplicados. Resolver con el área responsable las discrepancias de identidad, custodia o importe antes de ampliar el piloto.

---

## Anexo B. Fuentes, trazabilidad y limitaciones

La información de este documento se reconstruyó a partir de las fuentes aportadas en la conversación. Los informes son evidencia histórica, no comprobaciones nuevas:

| Fuente aportada | Identificación / alcance |
| --- | --- |
| Texto pegado(1).txt | Auditoría 01 — Diagnóstico técnico y arquitectónico |
| Texto pegado(2).txt | Auditoría 02 — Diagnóstico funcional y comercial |
| Texto pegado(3).txt | Auditoría 03 — Diagnóstico UX/UI, diseño, usabilidad y productividad |
| Texto pegado(4).txt | Auditoría 04 — Madurez, robustez, escalabilidad y preparación para producción |
| Texto pegado(6).txt | Auditoría 05 — Revisión independiente y reconciliación |
| Texto pegado(7).txt | Consolidación estratégica del CRM Asia Robótica |
| Markdown pegado.md | Reglas comerciales para el nuevo CRM — Fase 1, 16/12/2026 (íntegro en Anexo A) |
| Texto pegado.txt | Contexto maestro de trabajo — dirección de producto, diseño, experiencia y evolución técnica |
| Informe de arranque local compartido en chat | Entorno, dependencias, compilación, seis pruebas y Vite local |

Referencias de código de los informes, relativas a la versión auditada: `src/App.jsx` (estado, creación/edición y finalización; las referencias originales incluyen líneas 196, 199 y 216), `src/components/SalesEditor.jsx` (editor de responsables, línea 93), `src/components/LeadForm.jsx` (alta, líneas 98 y 197), `src/lib/sales.js` (audiencias y cartera, líneas 142 y 159), `src/lib/myday.js` (ranking, línea 35) y `src/lib/person.js` (gestión, línea 108). Verificar ubicación y comportamiento al abrir una versión distinta. Las rutas temporales de las capturas y JSON registradas por Codex no se incluyen como archivos adjuntos ni se afirma que sigan accesibles; consultar los informes originales y repetir comprobaciones relevantes si hace falta.

**No se modificó el repositorio al redactar este Markdown.** No se ha ordenado ejecutar cambios, no se seleccionaron proveedores y no se añadieron reglas aprobadas. Las explicaciones, ejemplos de riesgo y criterios futuros son síntesis y recomendaciones interpretativas de las fuentes. Revalidar todo contra el checkout actual y consultar al responsable del negocio antes de implementar decisiones pendientes.

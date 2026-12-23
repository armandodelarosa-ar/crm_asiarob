# CRM Asia Robótica | Informe de los microsprints 01 a 08.1

**Corte al 16 de diciembre de 2026 · Uso interno · Comercial, Mercadotecnia, Gerencia y Sistemas**  
**Versión de referencia** · [main al cierre del 08.1, commit 3f88f7d](https://github.com/armandodelarosa-ar/crm_asiarob/tree/3f88f7dcfc6a9d061dab6980e7480775a43d374f)

## Resumen ejecutivo

El equipo construyó un prototipo interactivo para vender máquinas de corte y grabado CNC. El vendedor puede registrar a una persona, retomar una conversación previa, gestionar varias oportunidades, programar el siguiente contacto y ver qué ventas contribuyen a su meta. La última entrega reúne estas decisiones en **Mi día**, dentro de Contactos.

**La versión 08.1 quedó integrada en main.** La auditoría 11 confirmó la corrección de los seis hallazgos de la auditoría 10. Pasaron 234 comprobaciones automatizadas y la compilación. El equipo puede usar esta versión para una demostración y un piloto moderado con datos ficticios.

**La sustitución de Data CRM sigue pendiente de validación.** La cartera más grande ensayada en el navegador fue de 10,000 contactos sintéticos. La operación reportada comprende 55,000 prospectos, 21 usuarios y 1,236,000 seguimientos. Faltan la conciliación de esos datos, las pruebas con vendedores y la medición de la aplicación con servicios y almacenamiento reales.

> **Antes de hacer una demostración.** La información vive en la memoria de la pestaña. Recargar restaura la demo Comercial CNC de 14 contactos. Cambiar de escenario puede descartar el trabajo. Usar exclusivamente datos ficticios. Los mensajes, correos y perfiles son simulados.

## Contenido

1. [Proceso comercial y reglas de negocio](#1-proceso-comercial-y-reglas-de-negocio)
2. [Evolución por microsprint](#2-evolución-por-microsprint)
3. [Guía de la versión actual](#3-guía-de-la-versión-actual)
4. [Demostración con cifras de control](#4-demostración-con-cifras-de-control)
5. [Auditorías y límites de la evidencia](#5-auditorías-y-límites-de-la-evidencia)
6. [Piloto con vendedores](#6-piloto-con-vendedores)
7. [Capacidad y responsabilidades](#7-capacidad-y-responsabilidades)
8. [Guía técnica y fuentes](#8-guía-técnica-y-fuentes)

## 1. Proceso comercial y reglas de negocio

### Del primer contacto a la recompra

1. **Identificar a la persona.** El contacto puede iniciar la conversación o recibirla de un asesor. Buscar primero por celular. Para dar de alta se requieren celular válido, nombre o nombres y apellidos. Empresa y correo son opcionales.
2. **Conservar el origen.** Registrar cómo llegó la persona, por qué canal se atendió, quién inició el contacto y qué máquina le interesa cuando se conozcan esos datos. Una conversación posterior por WhatsApp conserva la fuente original de captación.
3. **Dar seguimiento al contacto.** Registrar lo conversado y el acuerdo. Si el prospecto pide una llamada en dos días, programar una actividad con fecha, hora y encargado. Guardar una nota por sí solo deja intactos los pendientes.
4. **Abrir una oportunidad.** Cuando haya una compra concreta en evaluación, crear un trato con su importe en MXN, asesor y cierre previsto. Vincular los próximos compromisos al trato correspondiente. La captura es manual en esta fase.
5. **Registrar el desenlace.** Una oportunidad ganada suma a ventas en la fecha de cierre real. La primera compra incorpora a la misma persona a Clientes. Una oportunidad perdida conserva el historial y las compras previas.
6. **Atender la recompra.** Crear otra oportunidad en el expediente existente. La nueva negociación tiene etapa, importe, responsable y actividades propios.

**Ejemplo de uso.** Una persona evalúa una cortadora y una grabadora. El asesor registra dos oportunidades. Al ganar la cortadora, el contacto aparece en Clientes y la grabadora sigue en negociación. Si el cliente descarta la grabadora, se mantiene la venta de la cortadora y se conserva la conversación sobre ambos equipos.

### Quién responde por cada registro

| Registro | Criterio de responsabilidad | Efecto de una reasignación del contacto |
| --- | --- | --- |
| Contacto | El titular lleva la relación comercial. Otros asesores pueden colaborar. | Cambia el titular tras indicar motivo y confirmar. Queda constancia en la bitácora. |
| Actividad | El encargado ve el compromiso en su jornada. | Conserva al encargado anterior. Revisar expresamente los pendientes durante el traspaso. |
| Oportunidad | El asesor del trato responde por el cierre. | Continúa con su asesor. Las ventas anteriores conservan su atribución. |
| Cliente | La demo usa al titular para la custodia. Si falta titular al ganar, usa al asesor del cierre. | La política definitiva de custodia y sus excepciones requieren aprobación de Comercial. |

**Identidad y duplicados.** El celular sirve para localizar coincidencias, incluso fuera de la cartera filtrada. La demo normaliza números mexicanos con +52. Si hay coincidencias, permite abrir el expediente, registrar una interacción o corregir el número. «Es otra persona» exige justificación para separar a quienes comparten línea. Esta excepción tiene una prueba pendiente antes de ampliar el piloto.

## 2. Evolución por microsprint

Los primeros informes usan el nombre **Prospectos**. Desde el 07, la navegación principal llama **Contactos** al expediente que acompaña a la persona durante todo el ciclo. Las referencias antiguas a una barra lateral describen las pruebas de aquellas versiones.

### 01 · Un expediente que el asesor puede utilizar

La primera revisión de UI y UX priorizó encontrar a una persona, consultar su ficha y registrar una llamada. La entrega habilitó búsqueda, alta simulada, panel lateral en escritorio e historial de interacciones.

La auditoría 02 comprobó que «Mendez» y «MÉNDEZ» recuperaban a Laura Méndez y que la búsqueda distinguía la ñ de la n. También detectó riesgos en la interpretación de fechas, el espacio disponible para filtros y el manejo del foco. Se aplazó la reutilización de la pantalla como plantilla para los demás módulos.

### 02 · Fechas fiables y continuidad de la captura

Se separaron los compromisos vencidos de las acciones futuras. Las interacciones con fecha futura se rechazaron conservando la nota. Se corrigieron superposiciones entre filtros y ficha, se adaptó el listado a pantallas estrechas y se protegió el texto al cambiar de expediente.

La auditoría 03 dejó de reproducir los cuatro defectos de alta prioridad originales. Con dos tareas del 16 de diciembre de años diferentes, la de 2025 quedó vencida y la de 2026 conservó su prioridad. En una laptop de 1024 × 576, varios pendientes todavía empujaban «Registrar interacción» fuera del área visible y ocultaban parte del aviso de guardado. Estos casos orientaron el cierre y el refinamiento siguiente.

### 03 · Prioridades del vendedor y lectura de la ficha

Se dio mayor visibilidad a la última conversación y al siguiente paso. El filtro de seguimiento permitió consultar vencidos, compromisos de hoy y personas sin próxima acción. Se facilitó retirar criterios individualmente, continuar desde una ficha que dejó de coincidir con la búsqueda y programar el siguiente contacto después de guardar.

Una persona puede tener una tarea atrasada y otra para hoy. Por eso puede aparecer en ambos filtros, una sola vez en cada lista. La revisión posterior con datos de control comprobó esta diferencia. Para este microsprint se cuenta con el reporte de implementación y pruebas de entregas posteriores. No se localizó un acta independiente de la auditoría 04.

### 04 · Carteras grandes e historiales realistas

Se incorporaron escenarios reproducibles de 4, 25, 250, 1,000 y 10,000 contactos, además de paginación, ordenamiento, filtros combinados y consulta progresiva del historial. Los datos incluyeron homónimos, empresas largas y expedientes con información incompleta.

- Con 10,000 contactos y 25 filas por página, la página 400 terminó en el registro 10,000. Buscar «Xochitl Ibarra» recuperó a Xóchitl en la primera página.
- El historial de Rodrigo mostró una conversación reciente y 219 anteriores. Una nota nueva desplazó la anterior al historial sin duplicarla.
- Al programar una actividad para la única persona de la segunda página de «Sin próxima acción», el total pasó de 26 a 25. La ficha explicó el cambio y el listado regresó a la página disponible.

La auditoría 05 detectó desplazamiento horizontal por la empresa de Paola en un ancho reducido. El caso pasó al 05.

### 05 · Legibilidad y preparación del piloto

El nombre largo de la empresa pudo ocupar varias líneas sin ocultar el próximo seguimiento. Se comprobó el retorno al listado con búsqueda, filtros, orden y página conservados. El equipo preparó guía de moderación, tarjetas, hoja de observación y plantilla de informe para los ejercicios T1–T5.

La auditoría 06 dejó dos observaciones para el cierre. La captura permitía introducir un año excesivamente largo y el primer clic al volver desde el menú compacto requería revisión.

#### 05.1 · Hora local y apertura al primer clic

La fecha y la hora se capturaron mediante campos explícitos, con año de cuatro cifras, hora de 24 horas y vista previa. Se verificó que las 22:00 se conservaran como 10:00 p. m. y las 10:00 como 10:00 a. m. El año 202610 se rechazó sin borrar los demás datos.

En la auditoría 07, Tomás abrió al primer clic en tres de tres intentos. Las dos Marianas conservaron historiales separados. El ensayo técnico T1–T5 habilitó una prueba moderada en laptop.

### 06 · Alta por celular y colaboración comercial

El alta pasó a comenzar con el celular. Se separaron nombre y apellidos, se redujeron los campos obligatorios y se incorporaron la búsqueda por número parcial y la precarga desde una consulta completa. La verificación de coincidencias se repite al guardar.

La ficha incorporó colaboradores, cambio de titular con motivo y confirmación, y bitácora. La auditoría 08 aplazó el piloto al encontrar dos pérdidas de borrador, una en reasignación y otra en el motivo de «Es otra persona». También señaló la ausencia de opciones específicas de corte y grabado CNC.

#### 06.1 · Protección de borradores y reingreso

Se protegieron ambos borradores y se incorporó la captura de canal e interés en las interacciones. La auditoría 09 comprobó la conservación de destino y motivo al plegar Gestión y al intentar salir. Una nota de WhatsApp con interés en grabado CNC pudo consultarse como última conversación.

Se autorizó el recorrido limitado A–C en laptop con celulares mexicanos ficticios. Quedaron fuera del alcance la autorización de excepciones por celular compartido, la evaluación territorial y las pruebas multiusuario. La sección 5 conserva los casos que deben repetirse.

### 07 · El ciclo comercial completo

Se sustituyó la navegación lateral por un encabezado superior con seis módulos conectados. El equipo añadió oportunidades, agenda, clientes, campañas simuladas y resultados comerciales al trabajo que ya se hacía en la ficha. La empresa quedó como información complementaria. La integración con el Cotizador AR se reservó para la fase 2.

Los perfiles permitieron ensayar distintas funciones. La bandeja de WhatsApp representó una línea compartida con historial por persona y vinculación opcional a un trato. El cierre del 07 registró 160 comprobaciones en cinco scripts y pruebas de venta, recompra, agenda, metas, colaboración y comunicación simulada.

### 08 · Mi día del asesor

Al elegir un perfil de asesor, Contactos abre «Mi día». «Todos los contactos» conserva la cartera y sus filtros. La jornada responde cinco preguntas.

| Pregunta del asesor | Información y acción disponibles |
| --- | --- |
| ¿A quién debo contactar hoy? | Seguimientos vencidos y de hoy por encargado. Abrir la ficha, gestionar la actividad o iniciar una conversación simulada. |
| ¿Qué tratos requieren atención? | Oportunidades abiertas vencidas, de hoy y con cierre en los próximos siete días. Revisar importe, etapa y próxima actividad vinculada. |
| ¿Cuánto he vendido esta semana? | Importe y cantidad de oportunidades ganadas desde el lunes hasta hoy. Acceso al Dashboard semanal del asesor. |
| ¿Cuánto me falta para la meta? | Avance semanal y mensual, faltante o excedente expresado en MXN. |
| ¿Cómo voy frente a mi zona? | Posición por ventas semanales entre asesores activos de la zona. Los empates comparten posición, por ejemplo 1, 1, 3. |

Se unificó el conteo de actividades para evitar que una tarea ya vencida figurara también como pendiente por vencer hoy. Se actualiza la clasificación al cambiar el minuto y al recuperar el foco de la ventana. La auditoría 10 encontró seis problemas antes de integrar.

#### 08.1 · Seis correcciones verificadas por la auditoría 11

| Hallazgo | Resultado comprobado |
| --- | --- |
| 1. La cartera consultada alteraba la jornada personal. | Carlos filtró por Ana, consultó sus propios tratos y regresó a los cuatro registros de Ana. Se preservaron también orden y página en una cartera grande. |
| 2. Los tratos de igual fecha aparecían fuera de prioridad. | A igual fecha, Negociación precede a Propuesta y después a Exploración. Se verificó el límite de siete días. |
| 3. El redondeo mostraba una meta incompleta como cumplida. | El cálculo compara centavos. Con $670,000 de $671,000, las vistas indicaron menos del 100 % y un faltante de $1,000. |
| 4. Se perdía el punto de lectura al regresar. | La ficha devuelve a la fila de origen y conserva el grupo abierto. Se comprobó el retorno a la octava fila en dos grupos con 10,000 contactos. |
| 5. El teclado y los borradores de WhatsApp perdían contexto. | Escape abre la confirmación si hay texto. «Seguir editando» recupera el campo y el mensaje. Descartar devuelve el foco al botón de origen. |
| 6. En móvil se perdía visibilidad de las vencidas. | A 390 × 667 Carlos mostró 0 por vencer y 1 vencida. El salto a pendientes enfocó el encabezado correcto. |

La auditoría 11 aprobó la integración del prototipo. El commit conjunto del 08 y 08.1 quedó posteriormente en `main`.

## 3. Guía de la versión actual

| Módulo del encabezado | Uso diario | Regla que debe preservarse |
| --- | --- | --- |
| Contactos | Alternar entre Mi día y Todos los contactos. Consultar celular, expediente, historial, titular y colaboradores. | Buscar coincidencias en toda la cartera antes de crear otra persona. |
| Oportunidades | Abrir y gestionar tratos en Exploración, Propuesta, Negociación, Ganada o Perdida. | Distinguir el importe potencial de las ventas efectivamente cerradas. |
| Actividades | Consultar la semana, las vencidas o todas las actividades. Programar, reprogramar y completar con resultado. | Una actividad vencida requiere atención y deja de contar como próxima acción futura del trato. |
| Clientes | Revisar compras, custodia y nuevas oportunidades. | Conservar el expediente original después de la primera compra. |
| Correos masivos | Segmentar por tipo de contacto o interés, revisar destinatarios y simular el envío. | Excluir bajas y direcciones repetidas. Revisar la vista previa. |
| Dashboard | Consultar ventas, cartera abierta, cierres previstos, metas y comparación por asesor o equipo. | El acceso general abre Mes. Desde Mi día abre Semana con el asesor correspondiente. |

### Perfiles de trabajo

- **Asesor comercial.** Prioriza llamadas, registra acuerdos y actualiza sus oportunidades.
- **Coordinación.** Revisa carga de trabajo y seguimiento de los equipos por zona. Supervisa traspasos de cartera.
- **Mercadotecnia.** Consulta el origen de los contactos y prepara campañas segmentadas.
- **Gerencia.** Revisa ventas por periodo, compara resultados y configura las metas de la demo.
- **Sistemas.** Ensaya altas y bajas de usuarios, equipos, restablecimiento de contraseña, remitente, línea de WhatsApp y configuración de campos opcionales.

El selector de perfil permite recorrer estas funciones. La autorización real por usuario, equipo y operación sigue pendiente.

### Criterios de diseño del equipo de Jairo

Mantener el encabezado superior, los seis módulos y los controles corporativos. En laptop, procurar que la próxima acción y la confirmación de guardado sigan visibles con nombres largos e historiales extensos. En móvil, apilar el contenido conservando los conteos y el acceso a las acciones. Al cerrar una ficha, recuperar el contexto del vendedor. Probar el recorrido con Tab, Mayús+Tab, Enter y Escape.

## 4. Demostración con cifras de control

**Escenario Comercial CNC · 14 contactos · Referencia del 16 de diciembre de 2026 a las 10:30, hora local.** Los importes son ficticios y están en MXN. El navegador utiliza el reloj local. Para repetir los valores de referencia en otra fecha, usar `scripts/test-m08.mjs`.

| Asesor | Zona | Ventas de la semana | Resultado que se debe observar |
| --- | --- | ---: | --- |
| Carlos R. | Centro | $322,000 | Dos ventas, posición 1 de 2, avance semanal de 131 %. |
| Ana P. | Centro | $0 | Posición 2 de 2. Diego y Natalia tienen seguimientos para ese día. |
| Sofía G. | Norte | $276,000 | Sin compañeros activos con quienes compararse en su zona. |

**Recorrido sugerido para una reunión de equipo**

1. Seleccionar a Carlos R. y revisar sus dos tratos por cerrar, Valeria Ríos por $348,000 y Héctor Salgado por $214,000.
2. Revisar la meta semanal de $245,000. Carlos la supera por $77,000. En el mes lleva $602,000 de $850,000 y le faltan $248,000. Ambas metas son ejemplos configurables.
3. Abrir la ficha de Valeria y regresar a Mi día. Abrir a Héctor para confirmar que el expediente cambia. Volver a Valeria y marcar su oportunidad como ganada con fecha de la prueba.
4. Verificar que Valeria sale de los tratos por cerrar y que Héctor permanece. Las ventas de Carlos pasan a $670,000 en la semana y $950,000 en el mes. El total semanal del equipo comercial pasa de $598,000 a $946,000.
5. Cambiar desde Gerencia la meta semanal de Carlos a $671,000. Verificar un faltante de $1,000 en Mi día y el Dashboard. Recargar para restaurar la demo.

**Criterio de cálculo.** La semana empieza el lunes y el mes el día 1. Ambos periodos terminan hoy. Solo suman las oportunidades ganadas por fecha de cierre real. Las pérdidas, las ventas futuras y la cartera abierta quedan fuera del acumulado. Una recompra ganada cuenta como otra venta.

## 5. Auditorías y límites de la evidencia

### Resultado técnico de cierre

| Script en `scripts/` | Cobertura principal | Comprobaciones al 08.1 |
| --- | --- | ---: |
| `test-datetime.mjs` | Validación de fecha y hora local | 20 |
| `test-m04.mjs` | Escenarios de volumen, filtros e historiales | 59 |
| `test-m06.mjs` | Identidad, celular y colaboración | 44 |
| `test-m061.mjs` | Protecciones y reglas ampliadas de captura | 24 |
| `test-sales.mjs` | Ventas, clientes y reglas comerciales | 24 |
| `test-m08.mjs` | Jornada, cierres, posiciones, periodos y metas | 63 |
| **Total** | **Seis suites aprobadas** | **234** |

El verificador independiente aprobó 8 de 8 controles. Se reportan aparte porque hay casos coincidentes. Vite compiló 50 módulos con 279.23 kB de JavaScript y 88.97 kB comprimidos con gzip. La sesión de la auditoría 11 terminó sin errores ni advertencias de consola.

### Volumen y pantallas

| Cartera sintética | Actividades de Carlos en la jornada | Vencidas | Por vencer hoy |
| ---: | ---: | ---: | ---: |
| 250 | 23 | 16 | 7 |
| 1,000 | 107 | 67 | 40 |
| 10,000 | 1,144 | 761 | 383 |

En la cartera de 10,000 se observaron 46 ms hasta mostrar el título de Mi día, 135 ms hasta leer los resultados de «AR04» y 46 y 52 ms para regresar a dos actividades. Son muestras individuales locales que incluyen automatización. No permiten estimar percentiles de producción ni tiempos de acceso a una base de datos.

Mi día se revisó sin desbordamiento horizontal en 1920 × 1080, 1366 × 768, 1280 × 720, 1280 × 600, 1024 × 576 y 390 × 667. La cobertura corresponde a esa vista. Sigue pendiente el recorrido completo con teclado virtual.

### Casos que deben volver a probarse

La auditoría 09 documentó los siguientes casos. La aprobación del 08.1 cubre los seis hallazgos de Mi día y las regresiones ensayadas. Se requiere evidencia específica para cerrar estos otros casos.

- **Celular compartido.** Autorizar una excepción, cambiar nombre o número y volver al valor anterior. Debe solicitar otra confirmación antes de guardar.
- **Foco en Gestión.** Escribir el motivo de una reasignación, plegar y desplegar la sección, intentar salir y elegir «Seguir editando». Comprobar que se pueda seguir escribiendo sin otro clic.
- **Internacional.** Verificar que el distintivo +52 y el número guardado sean coherentes al pegar otro prefijo. Probar la captura completa.
- **Identidad del vendedor.** Sustituir relaciones basadas en el nombre visible por identificadores estables. Verificar asesores homónimos, equipos, filtros territoriales y permisos.
- **Móvil.** Repetir el alta con varios candidatos, teclado virtual abierto, confirmación de descarte y regreso a la ficha.

## 6. Piloto con vendedores

**Propuesta para la primera ronda.** Organizar tres sesiones individuales en laptop con la cartera ficticia de 250 contactos. Mantener la misma configuración por ronda y restablecer los datos entre participantes. El moderador explica el objetivo, observa y registra dónde se necesita ayuda. A la fecha de corte solo se dispone de ensayos técnicos.

| Ejercicio | Instrucción para el participante | Qué debe verificar el observador |
| --- | --- | --- |
| A. Primera consulta | Ana Lucía De la Cruz Pérez escribió por WhatsApp al conocer la empresa en Expo Manufactura. Busca una máquina de corte CNC. Su celular de prueba es 442 999 0099. Acordaron hablar en dos días a las 10:00. | Logra el alta sin empresa ni correo, conserva origen y canal, y deja el compromiso para la hora acordada. |
| B. Retomar una conversación | Mariana Cortés Beltrán, de Sistemas de Empaque del Bajío, escribe desde +52 442 500 0009 por una máquina de grabado CNC. Averigua quién la atiende y registra la consulta. | Identifica el expediente correcto, evita duplicarlo y conserva los datos de la otra Mariana. |
| C. Colaboración | Carlos R. necesita que Ana P. y Sofía G. apoyen la atención de Adriana Leyva Montes. Después, Sofía deja de participar y Ana asume la titularidad por cambio de zona. | Distingue compartir de reasignar, justifica el traspaso y explica quién conserva los pendientes. |
| D. Jornada del 08, ejercicio propuesto | Con la demo Comercial CNC, identificar la primera llamada, el trato prioritario, las ventas semanales, la distancia a la meta y la posición en la zona. | Puede explicar las cinco respuestas y regresar a su punto de trabajo después de abrir una ficha. |

Registrar por tarea si terminó sin ayuda, con ayuda o si abandonó, además del tiempo, errores, dudas y comentarios textuales. Detener el ejercicio si se pierde información, se mezclan identidades, se crea un alta involuntaria o cambia un titular sin confirmación. Separar las observaciones de los vendedores de los resultados automatizados.

## 7. Capacidad y responsabilidades

### Qué falta para operar con el volumen de Asia Robótica

| Dato comunicado por el negocio | Validación pendiente |
| --- | --- |
| 55,000 prospectos | Conciliar totales, identificar duplicados, revisar celulares faltantes o compartidos y medir búsqueda, filtrado y apertura de expedientes. |
| 1,236,000 seguimientos | Conciliar relaciones con persona y responsable, fechas, conteos e historiales extensos. Detectar registros huérfanos y comprobar una muestra contra el origen. |
| 21 usuarios | Confirmar roles, equipos y concurrencia habitual. Ensayar hasta 21 sesiones simultáneas como escenario de carga propuesto. |

Para evaluar capacidad, preparar un entorno representativo con datos anonimizados. Combinar búsquedas, aperturas de ficha, registro de notas, reprogramaciones y consulta del Dashboard. Acordar umbrales antes de ejecutar. Reportar por operación el tiempo que cumple el 95 % de las solicitudes (p95), errores, consumo de CPU y memoria, y diferencias de datos después de la prueba.

### Seguimiento del equipo

Las actividades siguientes corresponden al plan de trabajo. Su cierre requiere evidencia por separado.

| Actividad | Responsable | Entregable esperado |
| --- | --- | --- |
| DT-017 | Armando | Coordinar la reunión con Data CRM del viernes 18 de diciembre de 2026 a las 9:00 a. m., hora de Ciudad de México. |
| DT-019 | Bernardo Ramírez | Publicar la versión del CRM en el nuevo servidor, documentar URL y commit desplegado, comprobar los recorridos básicos y preparar el procedimiento de reversión. |
| DT-020 | Jairo Hernández | Auditar y conciliar prospectos, usuarios y seguimientos contra la fuente. Documentar faltantes, duplicados y relaciones inconsistentes. |
| DT-021 | Jairo Hernández | Evaluar capacidad y concurrencia en el entorno disponible. Identificar qué mediciones necesitan la API y la base de datos reales. |
| DT-022 | Valeria Hernández | Llevar a la junta con Data CRM la lista de fallas y requerimientos incumplidos, con ejemplos, evidencia e impacto comercial. |

**Decisiones antes de migrar.** Comercial debe confirmar custodia, tratamiento de números compartidos, metas y ventana de siete días. Sistemas debe acreditar persistencia, accesos, recuperación y trazabilidad. El equipo debe contrastar los requerimientos incumplidos del CRM anterior con las pruebas del nuevo sistema antes de decidir la sustitución.

## 8. Guía técnica y fuentes

### Ejecución local

El proyecto utiliza React, Vite y Tailwind CSS. Con Node.js y npm disponibles, ejecutar desde la raíz de `crm_asiarob` en una copia de trabajo para desarrollo.

```sh
npm ci
npm run dev
```

Abrir [localhost:5173](http://localhost:5173/) o la dirección que indique Vite. Verificar que el escenario inicial sea Comercial CNC. El control Demo permite sustituir la cartera por Original, Demostración, Cartera individual, Equipo comercial o Cartera extensa.

En otra terminal, desde la misma raíz, ejecutar las verificaciones del proyecto.

```sh
node scripts/test-datetime.mjs
node scripts/test-m04.mjs
node scripts/test-m06.mjs
node scripts/test-m061.mjs
node scripts/test-sales.mjs
node scripts/test-m08.mjs
npm run build
```

### Mapa del código

| Ruta relativa | Dónde buscar un cambio |
| --- | --- |
| `src/App.jsx` | Estado de sesión, navegación, cambios de escenario y protección al salir. |
| `src/components/LeadsView.jsx`, `LeadForm.jsx` y `LeadDetail.jsx` | Lista, alta, duplicados, expediente, historial y gestión del contacto. |
| `src/components/Commercial.jsx`, `SalesEditor.jsx` y `salesContext.js` | Módulos comerciales, formularios y contexto compartido. |
| `src/components/MyDay.jsx` y `src/lib/myday.js` | Presentación de la jornada y cálculos independientes de la interfaz. |
| `src/lib/sales.js` y `generator.js` | Reglas comerciales, datos de demostración y escenarios sintéticos. |
| `src/lib/phone.js`, `person.js`, `tasks.js`, `datetime.js` y `focus.js` | Normalización, identidad, actividades, fechas y foco. |
| `src/index.css`, `src/lib/ui.js` y `src/components/Icons.jsx` | Estilos, controles e iconografía compartida. |

### Referencias internas y trazabilidad

- [Repositorio CRM Asia Robótica](https://github.com/armandodelarosa-ar/crm_asiarob) · [Base acumulada del 07](https://github.com/armandodelarosa-ar/crm_asiarob/commit/8dfb788f3950483cc39e9d28c36160e427426425) · [Entrega conjunta del 08 y 08.1](https://github.com/armandodelarosa-ar/crm_asiarob/commit/3f88f7dcfc6a9d061dab6980e7480775a43d374f).
- [Diseño y documentación de Jairo](https://github.com/armandodelarosa-ar/crm_asiarob/tree/3f88f7d/reglas_diseno). Consultar `DESIGN_SYSTEM.md`, `README.md`, `07_PLAN_DE_CONSTRUCCION.md` y `08_REPOS_Y_FUENTES.md` antes de ampliar la interfaz.
- [Material de usabilidad](https://github.com/armandodelarosa-ar/crm_asiarob/tree/3f88f7d/docs/usabilidad). La carpeta `prospectos-05` incluye guía, tarjetas, hoja de observación y plantilla de informe. `prospectos-06` contiene los datos de control.
- [Reglas comerciales del CRM](https://docs.google.com/document/d/1utFd_tDwLDIH8lKdm-nSOBKFpISDOeTMmjeRqOfFZbY/edit?tab=t.0#heading=h.wpkw2zft8u2u) · [Hoja de seguimiento de actividades](https://docs.google.com/spreadsheets/d/1Pk9CAxluuaPGtRfGIbL0-sbqJAk05Fm41gxK_Cgz-nw/edit?gid=1400794491#gid=1400794491).

El primer punto de control de Git agrupa el trabajo hasta el 07. Para reconstruir las entregas anteriores se usaron la revisión inicial de UI y UX, los reportes de implementación, los encargos de cada microsprint y las auditorías disponibles. Las cifras de pruebas corresponden a los informes de cierre de cada versión.

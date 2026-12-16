# Reglas de Negocio AS-IS — Cotizador AR

* **Versión:** 0.4
* **Estado:** Borrador técnico pendiente de validación
* **Fecha:** 15 de diciembre de 2026
* **Commit de referencia:** 0e07172 (rama `docs/diagnostico-migracion-webapp`)

## Registro de cambios v0.3 → v0.4

* Se añaden las secciones 11 (estados de la cotización), 12 (oportunidades en DataCRM), 13 (logística:
  flete y vuelos) y 14 (boletín, revisiones y plazo de entrega), a partir de una nueva revisión del código
  ([DataCRMNegocios.js](../DataCRMNegocios.js), [Re-enviar.js](../Re-enviar.js),
  [base de datos.js](<../base de datos.js>), [Logisticos.js](../Logisticos.js),
  [Logica.js](../Logica.js)).

## Registro de cambios v0.2 → v0.3

* Se añade la sección 0 "Origen de la cotización", con la confirmación del responsable del proyecto sobre
  el portal `https://ventas.desarrollotecnologicoar.com/` como punto de entrada.
* Se añade una nota en la sección 9 (catálogo) sobre la hoja `Dimensiones` y el "catálogo maestro"
  referenciado desde `Banderas!B30`, ambos hallazgos **reportados** sobre `Cotizador Sin G-Suite.xlsx` (no
  verificados de forma independiente).

## Objetivo y alcance

Documentar las reglas comerciales que están **efectivamente codificadas** en Apps Script, con su evidencia.
Donde la regla depende de una fórmula de Sheets que no es visible desde este repositorio, o requiere
confirmación del área comercial, se marca explícitamente como **pendiente**. No se inventa ninguna regla no
observada en el código. Esta versión distingue **código fuente** (verificado en este repositorio), **Excel
reportado** (hallazgos sobre `Cotizador Sin G-Suite.xlsx`, no verificados de forma independiente — el
archivo no está disponible en este entorno) y **confirmación del responsable del proyecto** (declaraciones
de negocio/proceso).

## 0. Origen de la cotización (nuevo en v0.3 — confirmación del responsable del proyecto)

* Las cotizaciones se originan en el portal **[https://ventas.desarrollotecnologicoar.com/](https://ventas.desarrollotecnologicoar.com/)**,
  que captura **nombre, apellido, correo electrónico y teléfono** del cliente.
* Existe una **plantilla maestra de Google Sheets** que sirve como base para crear cada cotización
  individual.
* **Pendiente de investigar** (confirmado explícitamente como tal por el responsable del proyecto, no solo
  inferido): la implementación interna del portal, el mecanismo de generación del folio, y el proceso de
  persistencia inicial. Ver [INTEGRACIONES.md](./INTEGRACIONES.md) sección 0 para el detalle y la
  evidencia de código que descarta que esta lógica viva en este repositorio.
* Esta es la primera regla de negocio del ciclo de vida de la cotización; todo lo documentado en las
  secciones 1-10 de este documento ocurre **después** de que el portal y la plantilla maestra ya generaron
  la instancia de Sheets sobre la que opera Apps Script.

## 1. Descuentos sobre el equipo

* El checkbox `Cotizador!M8` activa/desactiva la fila de descuento de equipo
  ([Triggers.js](../Triggers.js), bloque `cellA1Not == "M8"`).
* El descuento puede capturarse como porcentaje (`F11`) o como monto en USD/MXN (`I11`/`J11`); al editar
  cualquiera de los tres, se recalculan los otros dos y se valida contra un máximo (`K9` o el producto de
  precio × cantidad) con un diálogo de confirmación si se excede
  ([Triggers.js](../Triggers.js), bloques `cellA1Not == "F11"/"I11"/"J11"`).
* **Pendiente:** el origen del valor máximo (`K9`) depende de una fórmula de la hoja `Equipos`/`Cotizador`
  no visible desde Apps Script.

## 2. Promoción "Buen Fin"

* Se activa con el checkbox `Cotizador!M4`. Requiere: (a) que exista un destino capturado (`A28`), (b) que
  la promoción esté marcada como activa en la hoja `Perfil de Descuento` (columna `¿ACTIVA?`), y (c) que no
  haya vencido su `FECHA LIMITE` ([Perfil de Desc.js:87](<../Perfil de Desc.js>), `validarPromoEquipo`).
* El tope de descuento en MXN por equipo se calcula a partir de la tabla de `Perfil de Descuento` (desde
  fila 4): columna `Desde` (mínimo), `Hasta` (base del tope) × ponderación (columna `F`, acotada a [0,1]);
  el tope final es `max(Desde, Hasta × ponderación)` ([Perfil de Desc.js:39](<../Perfil de Desc.js>),
  `getRangoPromoMXN`). Si el equipo no tiene fila en la tabla, no participa en la promoción.
* El monto recomendado (`rec`) se usa por defecto al activar la promoción; el usuario puede ajustarlo dentro
  del rango permitido desde el diálogo `promoDescuento.html`, pero nunca fuera de `[min, tope]`
  ([Perfil de Desc.js:138](<../Perfil de Desc.js>), `aplicarDescuentoPromo`).
* Si el usuario edita manualmente el descuento de equipo mientras la promo está activa, se recorta
  automáticamente al tope (`limitarDescuentoPromo`, invocada desde `onEdit` en celdas `B9`/`C9`/`F11`/`I11`/`J11`).
* La promoción puede incluir o no descuento de accesorios según la columna `R2` de `Perfil de Descuento`
  (`aplicaDescAccs`); y puede fijar un tipo de cambio promocional si la columna `H2` lo indica
  (`promocionTC`/`fijarTC`, que también congela el TC por un número de días fijo).

## 3. Congelación de tipo de cambio (TC)

* Se puede congelar el TC por un número de días naturales entre 1 y 60
  ([Logica.js:1489](../Logica.js), `CongelaTC`).
* Opcionalmente se puede activar un "seguro por tipo de cambio congelado", con costo escalonado sobre el
  subtotal de equipo+accesorios (`SUM(J9:J18)`):

  | Días congelados | Costo del seguro |
  |---|---|
  | ≤ 15 | 0.6% |
  | 16 a 30 | 1.2% |
  | 31 a 45 | 1.7% |
  | 46 a 60 | 2.2% |

  (Evidencia: [Logica.js:1489-1535](../Logica.js), bloque de `costoSeguro`.)
* El TC también se congela **automáticamente** al registrar un pago en la hoja `Pagos` que, sumado a los
  pagos previos, alcanza el anticipo mínimo del equipo ([Triggers.js](../Triggers.js), bloque
  `activeName == 'Pagos'`, columna 7).
* Si el TC congelado vence (la fecha de vigencia ya pasó) y el estado no es `BoletinEnviado`, al abrir el
  archivo se fuerza el estado a `reCotizar` y se descongela automáticamente
  ([Triggers.js:325](../Triggers.js), `alAbrir`).
* Al generar un pedido (`EditaPedido`, `modificoPedido == false`) sin TC congelado, se congela
  automáticamente por 2 días como parte de la vigencia del pedido
  ([Logica.js (Quote2PDF)](../Logica.js), llamada a `CongelaTC(2, true)`).

## 4. Anticipo mínimo y liberación de pedido

* Cada equipo tiene un porcentaje de anticipo mínimo (`Equipos` columna `ANTICIPO mín`). La función
  `comprobarAnticipo()` ([Logica.js:1829](../Logica.js)) compara el porcentaje pagado (`Pagos!P4`) contra
  ese mínimo (con tolerancia de `-0.01`) y devuelve:
  * `'Arrendadora'` si no cubre el mínimo **y** la forma de pago es `Arrendadora` (bloquea liberación sin
    autorización explícita).
  * `'Liberar'` si cubre el mínimo del equipo **o** un mínimo autorizado alterno (`Banderas!K3`).
  * `'Prohibido'` en cualquier otro caso.
* `liberarPedidoOC()` permite liberar sin cubrir el anticipo únicamente si existe una autorización previa
  registrada en `Banderas!K2` ([Logica.js:1656](../Logica.js)); de lo contrario exige pasar por
  `solicitarPedidoOC()`, que envía un correo a los contactos marcados como `'Gerencia'` en la hoja
  `Permisos protecciones`.
* `liberarPedidoAM()` exige que el estado sea `FirmaPedido` y aplica `comprobarAnticipo()` antes de enviar
  el boletín ([Logica.js:1754](../Logica.js)).
* En ambos casos, antes de liberar se pregunta si la venta debe compartirse con otro vendedor; si la
  respuesta es "sí", el boletín **no** se envía hasta completar `Compartir()` primero.

## 5. Financiamiento

* Enganche mínimo por equipo: columna `Enganche Min` de `Equipos`; si el enganche capturado en
  `Financiamiento!F9` es menor, se rechaza con alerta ([Triggers.js](../Triggers.js), bloque
  `activeName == 'Financiamiento'`, `cellA1Not == "F9"`).
* Plazo máximo de mensualidades por equipo: columna `Plazo` de `Equipos`; si el plazo capturado en
  `Financiamiento!F10` lo excede, se rechaza.
* Primer pago mínimo (monto o porcentaje) validado contra `Financiamiento!O3`/`O6`; si no se cumple, se
  rechaza la edición y se restaura el valor anterior.
* Si el primer pago no cubre también los gastos logísticos (comparado contra `Financiamiento!N3`/`O4`+`O10`),
  se ajusta automáticamente el monto pendiente y se etiqueta como "Más Gtos. Logísticos"; si no alcanza, se
  rechaza con mensaje explícito del mínimo requerido.
* El esquema de pagos (1, 2 o 3 pagos) puede modificarse manualmente vía `cambioEsquemas()`
  ([Logica.js:321](../Logica.js)), que recalcula las fórmulas de `Cotizador` y `Pedido` según el número de
  pagos elegido.
* **Pendiente de confirmar:** reglas exactas de "Esquema clásico" vs. "Entregas más/menos de 45 días"
  referenciadas en `Triggers.js` (hoja `Pagos`, columna 7) — dependen de celdas (`K39`, `U39`, `Y39`, `AA39`)
  cuyo significado de negocio completo no es inferible solo del código Apps Script.

## 6. ND (Nota de Descuento) y autorización

* El ND es un descuento adicional expresado como porcentaje sobre el subtotal de venta (`Cotizador!L7`,
  monto en `M7`).
* Hasta 30%: se considera autorización estándar; se registra en la hoja `Revisión` (`ModificaND`,
  [Logica.js:2591](../Logica.js)) con color de fondo verde si es > 0, sin bloquear el flujo.
* Mayor a 30%: requiere autorización explícita. `solicitarND_Boton()` ([Logica.js:2624](../Logica.js)) envía
  simultáneamente un correo (`enviarCorreoND`, con enlace de autorización hacia un Web App externo de Apps
  Script) y un WhatsApp a una lista fija de administradores (`enviarWhatsAppAutorizacion`, vía API5).
* `enviarCorreoNDCobranza()` ([Logica.js:2801](../Logica.js)) **bloquea el envío de la notificación a
  Cobranza** si el ND es > 30% y no está marcado como autorizado (`Revisión!H2`); además genera una alerta
  visual de "discrepancia de firma" si el porcentaje actual cambió respecto al que fue autorizado
  originalmente (`Revisión!I2`).
* ND al 100% (`modificarND100`, [Triggers.js:208](../Triggers.js)) esconde el desglose de IVA y oculta
  ciertas filas del pedido; requiere "solicitar autorización con gerencia" según el propio mensaje de la
  UI.

## 7. Ventas compartidas

* El porcentaje total compartido (incluyendo al vendedor principal) debe sumar exactamente 100%
  (`VtaCompartida!C5`); si no, `Compartir()` rechaza la operación
  ([Logica.js:1296](../Logica.js)).
* Cada fila de `VtaCompartida` (B2:H4) se clasifica automáticamente en `onEdit` según si tiene persona,
  porcentaje e ID SQL previo: `nuevo`, `cambio_persona`, `cambio_porcentaje`, `eliminar` o `sin_cambios`
  ([Triggers.js](../Triggers.js), bloque `activeName == 'VtaCompartida'`).
* Solo se considera que hay venta compartida si existe al menos una persona adicional en las filas 3-4 (la
  fila 2 siempre trae precargado al vendedor principal) — [DataCRMNegocios.js:322](../DataCRMNegocios.js),
  `hayVentaCompartidaDataCRM_`.
* Al liberar el pedido (boletín enviado), si hay venta compartida, el negocio principal en DataCRM se
  recalcula al monto no compartido (`baseAmount * (1 - sumaCompartida)`) y cada vendedor compartido recibe
  su propio negocio por `baseAmount * porcentaje`
  ([DataCRMNegocios.js:363](../DataCRMNegocios.js), `sincronizarNegociosCompartidosDataCRM_`).

## 8. Permisos y roles

* La hoja `Permisos protecciones` define roles por correo: al menos `'Planner'`, `'Gerencia'`,
  `'Cobranza'`, `'Desarrollador'` y `'admindatos'` aparecen como valores de columna A en distintas
  funciones ([Logica.js:42](../Logica.js) `notificarPlanner`, [Logica.js:1713](../Logica.js)
  `notificarCobranza`, [Triggers.js](../Triggers.js) bloque de menú "Eres Admin").
* Solo usuarios con rol `Gerencia`, `Desarrollador` o `Planner` en esa hoja ven el submenú adicional "Eres
  Admin" (liberar por previa autorización, cambiar plazo de entrega, editar status, atender ND, modificar
  enganches) — [Triggers.js](../Triggers.js).
* `cambiarTE()` ([Logica.js:2896](../Logica.js)) restringe la modificación de tiempos de entrega a una
  lista fija de correos electrónicos autorizados (no depende de la hoja `Permisos protecciones`, sino de un
  arreglo hardcodeado en el propio código).
* `comprobarUsuario()` ([Logica.js:2525](../Logica.js)) exige que el correo efectivo del usuario
  (`Session.getEffectiveUser()`) esté en la columna B de `Permisos protecciones` para poder generar el
  contrato de compraventa.

## 9. Validaciones de catálogo (combinaciones y tamaños)

* Las combinaciones válidas de accesorios por modelo de equipo viven en la hoja `Combinations`; se aplican
  como `DataValidation` sobre `Cotizador!A14:A19` según la columna correspondiente al equipo seleccionado
  ([Logica.js:527](../Logica.js), `validaAccs`).
* Los tamaños válidos (X e Y) por modelo viven en la hoja `SizeXY`; se aplican igualmente como
  `DataValidation` sobre `B9`/`C9` ([Logica.js:535](../Logica.js), `validaTamanos`).
* Un router CNC con bomba de vacío tipo `B-VAC7`/`B-VACM` requiere una segunda bomba si el tamaño cotizado
  activa la bandera `Banderas!B24` ([Triggers.js](../Triggers.js), bloque de "BOMBA DE VACIO").
* **Pendiente de confirmar:** el contenido exacto de las tablas `Combinations` y `SizeXY` (matriz de
  compatibilidad) no es legible desde Apps Script; requiere acceso directo al archivo de Sheets.
* **Nuevo en v0.3 (Excel reportado, no verificado de forma independiente):** además del catálogo local
  (`Equipos`, `Combinations`, `SizeXY`), la hoja `Precios` consulta un **"catálogo maestro" externo** vía
  `IMPORTRANGE(Banderas!$B$30, "Precios!A2:AN104")` (ID real pendiente de confirmar, ver
  [MODELO_DATOS.md](./MODELO_DATOS.md) sección 1.3) y una hoja `Dimensiones` propia del archivo
  (`Precios!A7` consulta `Dimensiones!A2:J60`), con la selección dependiendo de `Cotizador!A9` (el equipo
  elegido). Ninguna de estas dos fórmulas fue escrita por Apps Script en este repositorio; se reportan
  desde la inspección del machote y no se declaran como verificadas en su sintaxis exacta (posible
  `__xludf.DUMMYFUNCTION`, ver [MODELO_DATOS.md](./MODELO_DATOS.md) sección 1.4).

## 10. Generación de pedido y documentos

* Un pedido no puede generarse si la cotización está en estado `Nueva`, `Modificada` o `Vencida`; debe
  "Emitirse" o "Enviarse" primero ([Logica.js:621](../Logica.js), `showPedido`).
* Publicar el pedido (`publishPedido`) detecta automáticamente discrepancias entre la forma de pago
  capturada (`Pedido!B37`) y el checkbox de financiamiento de la cotización (`Cotizador!M5`), y corrige
  forzosamente una de las dos con aviso al usuario.
* El contrato de compraventa solo puede generarse si `comprobarUsuario()` autoriza al usuario actual
  (sección 8); la carpeta de destino del pedido en el servidor se determina por la inicial del nombre o
  razón social del cliente, usando una tabla fija de rangos alfabéticos a carpetas de Drive
  ([Contrato.js:48](../Contrato.js), `findCorrectFolderOnServer`).
* El pre-contrato y el contrato se generan desde plantillas de Google Docs con sustitución de tags
  (`<<...>>`); el esquema de pagos (contado vs. financiamiento) determina qué tabla de montos se conserva y
  cuál se elimina del documento final ([Contrato.js:241](../Contrato.js), `substituteDataDoc`).

## 11. Estados de la cotización (`Cotizador!A45`)

* Estados usados en el código: `Nueva`, `Modificada`, `Emitida`, `Enviada`, `FirmaPedido`, `BoletinEnviado`,
  `reCotizar`, `EditaPedido`. (`Vencida` se valida en `showPedido`, sección 10.)
* Transiciones automáticas al generar el PDF ([Logica.js](../Logica.js), `Quote2PDF`):
  * Guardar PDF desde `Nueva`/`Modificada` → `Emitida`.
  * Enviar por correo desde `Nueva`/`Modificada` o `Emitida` → `Enviada`.
  * Guardar el PDF del pedido desde `EditaPedido`/`reCotizar` → `FirmaPedido`.
* Editar la cotización la pasa a `Modificada`; editar el pedido, a `EditaPedido`
  ([Triggers.js](../Triggers.js)). Un TC vencido fuerza `reCotizar` (sección 3).
* Liberar el pedido deja el estado en `BoletinEnviado` y activa `Banderas!B21`.
* Un usuario autorizado puede fijar cualquier estado manualmente con `cambioStatus()`
  ([Logica.js](../Logica.js)), sin validar la transición.

## 12. Oportunidades en DataCRM

* Crear la oportunidad requiere: contacto válido (`Cotizador!Q3`), usuario asignado con formato `19x<n>`
  (`Banderas!Y2`), folio, cliente y equipo, y un monto válido (`Cotizador!J23`, subtotal antes de IVA y
  flete, no negativo) ([DataCRMNegocios.js](../DataCRMNegocios.js), `crearNegocioDataCRM`).
* Etapa inicial `Negociando Cotización`; nombre `Cotización <folio> - <cliente> - <equipo>`. El enlace
  queda en `Cotizador!Q2`.
* Anti-duplicados: si `Q2` está vacía se busca en DataCRM por URL de la hoja + vendedor; si hay varios,
  se usa el más reciente y se registra el error. Si ya existe, solo se ofrece un comentario de seguimiento.
  Un bloqueo de script (30 s) impide operaciones simultáneas.
* Al liberar el pedido (`cerrarNegocioEnDataCRM_`): sin venta compartida el negocio pasa a `Closed Won`
  (se crea ya cerrado si no existía) y se añade un comentario automático; con venta compartida se
  cancela el negocio de `Q2` y se usan los de `VtaCompartida!H2:H4` (sección 7). Si falla, solo se
  registra en consola y no se bloquea la liberación.
* Con ventas compartidas, la suma de porcentajes no puede exceder 100%; los vendedores compartidos deben
  existir en DataCRM por correo. Si el monto del principal resulta 0, su negocio se cancela.

## 13. Logística (flete y vuelos)

* Flete Paquetexpress ([Logisticos.js](../Logisticos.js), `paquetexpressAPI`): solo se ejecuta con la
  casilla `Cotizador!K27` activa y un destino en `N26`. El CP se obtiene por geocodificación; si no se
  encuentra, se pide manualmente. Se cotiza cada fila de `Precios` con cantidad > 0, usando el valor
  declarado `J25`.
* Flete = total de la API − seguro **+ $1,000 fijos**; el seguro (servicio `IV-PF`, con impuesto) se
  guarda aparte (`H28`/`H29`).
* Vuelos (`flightAPI`): costo = tarifa del destino (o de la capital del estado si la ciudad no tiene
  IATA) × 1.3 + $850 × 2 tramos de maleta (`O28`).
* **Nota técnica:** las credenciales de la API están en blanco/embebidas en el código fuente; ver
  [DEUDA_TECNICA.md](./DEUDA_TECNICA.md).

## 14. Boletín, revisiones y plazo de entrega

* Reenviar boletín ([Re-enviar.js](../Re-enviar.js), `reEnviarBoletin`): el estado debe ser
  `BoletinEnviado` o `FirmaPedido`; solo aplica si el boletín ya se envió (`B21`); exige motivo y vuelve
  a aplicar la regla de anticipo (sección 4). Incrementa `Banderas!U2` y registra una revisión en la
  base de datos con estado `Emitido`.
* Si el correo sale pero falla el registro en la base de datos, se advierte para no reenviar y reportar.
* El PDF del pedido se copia a la carpeta consolidada solo en el primer envío (`!enviadoPreviamente`);
  los destinatarios provienen de la columna "Correos para enviar boletín" de `Banderas`.
* Plazo de entrega ([base de datos.js](<../base de datos.js>), `plazoTextoAFecha`): fecha límite =
  fecha de emisión + (número **máximo** del texto de plazo, p. ej. "De 08 a 12 semanas" → 12) × 7 días.

## Información pendiente de confirmar (requiere área comercial o acceso directo a Sheets)

* Implementación interna del portal de ventas, generación de folio y persistencia inicial (sección 0,
  confirmado como pendiente por el propio responsable del proyecto).
* Fórmulas y topes exactos de descuento de equipo/accesorios cuando no hay promoción activa (dependen de
  columnas de `Equipos`/`Perfil de Descuento` no completamente enumerables desde Apps Script).
* Reglas completas de "Esquema clásico"/"Entregas más o menos de 45 días" (sección 5).
* Contenido de las matrices `Combinations` y `SizeXY` (sección 9).
* Criterio de negocio para el umbral de 30% en ND: por qué ese número específico y desde cuándo aplica.
* Vigencia actual de la promoción "Buen Fin" y si debe generalizarse como motor de promociones reutilizable
  en la Web App o tratarse como caso especial temporal.

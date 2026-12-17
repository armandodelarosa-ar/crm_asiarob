# Informe de Cierre — Microsprint 08.2.1

**Proyecto:** `crm_asiarob` (CRM interno de Asia Robótica — Maquinaria CNC)  
**Rama de trabajo:** `feature/microsprint-08-2-1-integridad-actividades`  
**Alcance:** Cierre de los hallazgos `A12-001`, `A12-002` y `A12-003` de la auditoría independiente 12.

---

## 1. Resumen ejecutivo

- **Objetivo:** Resolver exclusivamente los tres hallazgos detectados en la auditoría 12 (`A12-001`, `A12-002` y `A12-003`) sin alterar funcionalidades existentes ni reglas comerciales `CRM-01` a `CRM-13`.
- **Estado inicial:** El Microsprint 08.2 había corregido `TEC-001` (edición de actividad de asesor inactivo) y `TEC-002` (autoridad documental), pero persistían tres brechas:
  1. `A12-001`: Crear una nueva actividad desde una oportunidad cuyo asesor está inactivo mostraba al asesor inactivo en el selector y guardaba al usuario de la sesión.
  2. `A12-002`: Editar una actividad existente sin responsable (`""`) asignaba automáticamente al primer asesor activo.
  3. `A12-003`: El mensaje de WhatsApp sin celular en `MyDay.jsx` seguía dirigiendo a agregar el celular desde el expediente.
- **Estado final:** Los tres hallazgos quedaron corregidos en código, cubiertos por `scripts/test-m0821.mjs` (14 comprobaciones) y verificados junto con las 7 suites previas y `vite build`.

---

## 2. Diagnóstico de causa raíz

### `A12-001` (Prioridad P1) — Nueva actividad desde oportunidad de asesor inactivo
- **Comportamiento anterior:** `SalesEditor.jsx` usaba `deal?.owner || task?.owner` como `existingOwner`, interpretando al propietario de la oportunidad como si fuera el responsable histórico de una actividad nueva.
- **Causa técnica:** Falta de distinción entre creación (`!isExisting`) y edición (`isExisting`) en `resolveEditorOwner`, y ausencia de validación explícita de asesor activo al guardar una actividad nueva en `validateAndResolveSavedOwner`.
- **Solución aplicada:** En `src/lib/sales.js`, `resolveEditorOwner` ahora distingue `isExisting`. Si `!isExisting` y `dealOwner` está inactivo, devuelve `''` para forzar `"Seleccionar asesor"`. `SalesEditor.jsx` muestra *"El asesor de esta oportunidad está inactivo. Selecciona quién realizará el seguimiento."* y `validateAndResolveSavedOwner` rechaza valores vacíos o inactivos tanto en el formulario como en `App.jsx` (`commit`).

### `A12-002` (Prioridad P1) — Edición de actividades sin responsable
- **Comportamiento anterior:** Al editar una actividad con `owner === ''` (ej. Mario Guzmán), `resolveEditorOwner` caía al fallback de `profile` / `activeAdvisors[0]` (Carlos R.).
- **Causa técnica:** `existingOwner || ''` evaluaba a falsy y disparaba el fallback de creación.
- **Solución aplicada:** Cuando `isExisting` es `true`, `resolveEditorOwner` retorna `existingOwner || ''` sin fallback, y `SalesEditor.jsx` incluye `{ value: '', label: 'Sin asignar' }` en las opciones de edición de actividades. `validateAndResolveSavedOwner` preserva `''` al guardar salvo reasignación explícita a un asesor activo.

### `A12-003` (Prioridad P2) — Mensaje de WhatsApp sin celular en `MyDay.jsx`
- **Comportamiento anterior:** `src/components/MyDay.jsx` mostraba `"Sin celular: agrégalo en el expediente para escribir por WhatsApp."`.
- **Solución aplicada:** Se sustituyó por `"WhatsApp no disponible porque falta el celular."`, manteniendo el diseño corporativo y conservando la corrección previa en `LeadForm.jsx`.

---

## 3. Archivos modificados

| Ruta | Motivo | Impacto | Riesgo de regresión |
| --- | --- | --- | --- |
| `src/lib/sales.js` | Distinguir creación/edición en `resolveEditorOwner` y añadir `validateAndResolveSavedOwner` | Medio | Bajo (cubierto por `test-m082.mjs` y `test-m0821.mjs`) |
| `src/components/SalesEditor.jsx` | Opciones `"Seleccionar asesor"` / `"Sin asignar"`, avisos dinámicos y validación en `submit` | Medio | Bajo |
| `src/App.jsx` | Protección en `commit` usando `validateAndResolveSavedOwner` | Bajo | Bajo |
| `src/components/MyDay.jsx` | Actualizar texto de contacto sin celular (`A12-003`) | Bajo | Mínimo |
| `scripts/test-m0821.mjs` | Suite de regresión de 14 comprobaciones para `A12-001`, `A12-002` y `A12-003` | Nuevo | Nulo |
| `docs/auditorias/MICROSPRINT_08_2_1.md` | Informe de cierre | Nuevo | Nulo |

---

## 4. Evidencia de pruebas automatizadas

Todas las suites se ejecutaron tras la última edición, con resultado **0 fallos**:

- `node scripts/test-datetime.mjs` — **Aprobada**
- `node scripts/test-m04.mjs` — **Aprobada**
- `node scripts/test-m06.mjs` — **Aprobada** (44 comprobaciones)
- `node scripts/test-m061.mjs` — **Aprobada** (24 comprobaciones)
- `node scripts/test-sales.mjs` — **Aprobada** (24 comprobaciones)
- `node scripts/test-m08.mjs` — **Aprobada** (63 comprobaciones)
- `node scripts/test-m082.mjs` — **Aprobada** (8 comprobaciones)
- `node scripts/test-m0821.mjs` — **Aprobada** (14 comprobaciones nuevas)
- `npm.cmd run build` — **Aprobada** (`50 modules transformed`, `904ms`)

---

## 5. Evidencia de navegador

- **Estado:** **Pendiente de validación interactiva en navegador** en `http://localhost:5173/` para las resoluciones `1920×1080`, `1366×768`, `1280×720`, `1280×600`, `1024×576`, `390×844` y `390×667`, así como navegación por teclado. No se reportan como ejecutadas al no haberse corrido en esta sesión.

---

## 6. Matriz de trazabilidad

- **`TEC-001`** (asociado a **`A12-001`** y **`A12-002`**): **Resuelto y probado** en lógica de dominio, editor, guardado y `test-m0821.mjs`.
- **`UX-002`** (asociado a **`A12-003`**): **Resuelto y probado** en `LeadForm.jsx`, `MyDay.jsx` y `test-m0821.mjs`.
- **`TEC-002`**: **Resuelto** (`00_AUTORIDAD_DOCUMENTAL.md`, `README.md`).
- **`TEC-003`**: **Parcial** (ampliado con `test-m0821.mjs`; persisten transiciones sin cobertura completa).
- **`TEC-004`, `FUN-001`, `FUN-002`, `FUN-003`, `UX-001`, `UX-003`, `UX-004`, `REV-001`, `MAD-001` a `MAD-005`**: Sin cambios (fuera de alcance).

---

## 7. Riesgos residuales

- **Corregidos en código y pruebas:** `A12-001`, `A12-002`, `A12-003`.
- **Pendientes de validación:** Recorridos interactivos en navegador, matriz responsiva y teclado.
- **Limitaciones propias del mockup:** Sin persistencia, sin backend ni autenticación real (`MAD-001` a `MAD-005`).

---

## 8. Dictamen final

**Listo para auditoría independiente 13** (sujeto a la verificación visual interactiva en `http://localhost:5173/`).

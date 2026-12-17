# Informe de Estabilización — Microsprint 08.2

**Proyecto:** `crm_asiarob` (CRM interno de Asia Robótica — Maquinaria CNC)  
**Rama base:** `main` (`3f88f7dcfc6a9d061dab6980e7480775a43d374f`)  
**Alcance:** Resolución exclusiva de `TEC-001`, `TEC-002` y `UX-002`, con pruebas de regresión.

---

## 1. Resumen ejecutivo

Se completó la estabilización acotada del Microsprint 08.2 sin alterar el diseño corporativo, el encabezado, los seis módulos principales ni las reglas comerciales `CRM-01` a `CRM-13`. Se estableció la jerarquía documental (`TEC-002`), se corrigió la pérdida silenciosa de responsable en actividades y oportunidades de asesores inactivos (`TEC-001`) y se alineó el mensaje de conflicto de teléfono en el alta de contactos (`UX-002`). Todas las suites automatizadas (7/7) y la compilación de producción (`vite build`) pasaron tras los cambios.

## 2. Diagnóstico y causa raíz

- **`TEC-001` (Integridad del responsable):** En `src/components/SalesEditor.jsx`, `names` filtraba únicamente asesores activos (`u.active && u.role === 'Asesor'`). Al editar una actividad (`task`) o una oportunidad (`deal`) cuyo `owner` pertenecía a un asesor dado de baja (ej. `Carlos R.`), `names.includes(suggested)` evaluaba a `false` y el selector caía silenciosamente al `profile` activo o al primer asesor disponible. Además, `commit` en `src/App.jsx` guardaba `v.owner` sin validar si se había producido una reasignación explícita.
- **`TEC-002` (Autoridad documental):** En `reglas_diseno/` coexistían reglas vigentes del CRM, tokens visuales de *Asignación de Servicios* (`DESIGN_SYSTEM.md`), borradores del *Cotizador AR* (`REGLAS_NEGOCIO.md`) y propuestas de arquitectura futura sin un índice de precedencia.
- **`UX-002` (Mensajes coherentes):** En `src/components/LeadForm.jsx`, el mensaje de conflicto por celular duplicado indicaba *"Abre el expediente existente, corrige el número o confirma que es otra persona"*, sugiriendo ambiguamente que el número podía corregirse desde el expediente existente (capacidad no implementada).

## 3. Archivos modificados y creados

| Archivo | Acción | Propósito |
| --- | --- | --- |
| `reglas_diseno/00_AUTORIDAD_DOCUMENTAL.md` | Creado | Clasificación oficial y precedencia documental (`TEC-002`). |
| `README.md` | Modificado | Índice de lectura para desarrolladores y agentes de IA (`TEC-002`). |
| `src/lib/sales.js` | Modificado | Funciones puras `resolveEditorOwner` y `resolveSavedOwner` (`TEC-001`). |
| `src/components/SalesEditor.jsx` | Modificado | Conservación de responsable inactivo y aviso visual explícito (`TEC-001`). |
| `src/App.jsx` | Modificado | Protección en `commit` para `task` y `deal` mediante `resolveSavedOwner` (`TEC-001`). |
| `src/components/LeadForm.jsx` | Modificado | Mensaje de conflicto alineado a corregir el número en el formulario actual (`UX-002`). |
| `scripts/test-m082.mjs` | Creado | 8 comprobaciones automatizadas de regresión para `TEC-001`, `TEC-002` y `UX-002`. |
| `docs/auditorias/MICROSPRINT_08_2.md` | Creado | Informe de cierre del Microsprint 08.2. |

## 4. Comportamiento anterior y posterior

- **Antes (`TEC-001`):** Editar la descripción de una actividad de `Carlos R.` (dado de baja) mientras otro asesor está activo sobreescribía `owner` con el asesor activo al guardar. El mismo patrón afectaba a oportunidades (`deal`).
- **Después (`TEC-001`):** Tanto actividades como oportunidades existentes conservan su `owner` original aunque esté inactivo, muestran un aviso claro (`Responsable actual inactivo (...). Se conservará salvo reasignación explícita a un asesor activo.`) y la operación de guardado en `App.jsx` impide cualquier sustitución silenciosa. Las nuevas asignaciones siguen restringidas a asesores activos.
- **Antes (`UX-002`):** El mensaje de duplicado sugería corregir el número sin aclarar dónde.
- **Después (`UX-002`):** Indica explícitamente *"corrige el número en este formulario"*.

## 5. Evidencia de pruebas automatizadas

Ejecutadas tras el último cambio, todas con código de salida `0`:

- `node scripts/test-datetime.mjs` — **Aprobada** (todas las pruebas de fecha y hora pasaron).
- `node scripts/test-m04.mjs` — **Aprobada** (todas las pruebas de lógica pasaron).
- `node scripts/test-m06.mjs` — **Aprobada** (44 comprobaciones correctas, 0 fallidas).
- `node scripts/test-m061.mjs` — **Aprobada** (24 comprobaciones correctas, 0 fallidas).
- `node scripts/test-sales.mjs` — **Aprobada** (24 pruebas comerciales correctas).
- `node scripts/test-m08.mjs` — **Aprobada** (63 comprobaciones correctas, 0 fallidas).
- `node scripts/test-m082.mjs` — **Aprobada** (8 comprobaciones correctas, 0 fallidas).

## 6. Evidencia de pruebas en navegador

- **Estado:** **Pendiente de ejecución manual / Playwright** en `http://127.0.0.1:5173` para las resoluciones `1920×1080`, `1366×768`, `1280×720`, `1024×576` y `390×667` (recorridos de edición con asesor inactivo/activo, reasignación explícita, cancelación, duplicados, Mi día, oportunidades, dashboard, borradores y teclado). No se reportan como ejecutadas al no haberse corrido en esta sesión.

## 7. Resultados de compilación

`npm.cmd run build` (`vite build` v6.4.6):
- **Resultado:** Exitoso (`✓ 50 modules transformed`, `✓ built in 880ms`).
- **Salidas:** `dist/index.html` (`0.42 kB`), `dist/assets/index-tLxVCH6_.css` (`35.92 kB`), `dist/assets/index-5x4sxiTm.js` (`279.96 kB`).

## 8. Hallazgos pendientes y riesgos

- Permanecen fuera del alcance de este microsprint los hallazgos `TEC-003`, `TEC-004`, `FUN-001`, `FUN-002`, `FUN-003`, `UX-001`, `UX-003`, `UX-004`, `REV-001` y los requisitos de madurez `MAD-001` a `MAD-005` para operar con datos reales.
- **Hallazgo adicional documentado en `TEC-001`:** El mismo patrón de pérdida de responsable inactivo afectaba también a la edición de oportunidades (`deal`) en `SalesEditor.jsx` y `App.jsx`; quedó protegido con la misma lógica.

## 9. Matriz de trazabilidad de los 17 identificadores

| ID | Estado en Microsprint 08.2 |
| --- | --- |
| `TEC-001` | **Resuelto y probado** (lógica en `sales.js`, `SalesEditor.jsx`, `App.jsx` y `test-m082.mjs`). |
| `TEC-002` | **Resuelto y probado** (`00_AUTORIDAD_DOCUMENTAL.md`, `README.md` y `test-m082.mjs`). |
| `UX-002` | **Resuelto y probado** (`LeadForm.jsx` y `test-m082.mjs`). |
| `TEC-003`, `TEC-004` | Sin cambios (fuera de alcance). |
| `FUN-001`, `FUN-002`, `FUN-003` | Sin cambios (fuera de alcance). |
| `UX-001`, `UX-003`, `UX-004` | Sin cambios (fuera de alcance). |
| `REV-001` | Sin cambios (fuera de alcance). |
| `MAD-001` a `MAD-005` | Sin cambios (requisitos de madurez para datos reales). |

## 10. Dictamen de preparación para auditoría independiente

El código y la documentación están listos para revisión de `TEC-001`, `TEC-002` y `UX-002` con evidencia automatizada y compilación limpia, quedando únicamente pendiente la verificación visual interactiva en navegador en las cinco resoluciones objetivo.

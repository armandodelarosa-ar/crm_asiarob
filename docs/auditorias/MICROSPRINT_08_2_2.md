# Informe de Entrega — Microsprint 08.2.2

**Proyecto:** `crm_asiarob`  
**Rama:** `feature/microsprint-08-2-1-integridad-actividades`  
**Alcance:** Consolidación de la lógica de asignaciones comerciales (`A13-001`, `A13-002` y UX 14.1).

---

## 1. Resumen ejecutivo
- **Objetivo:** Resolver la causa estructural de `A13-001` y `A13-002` centralizando la lógica de asignaciones en `src/lib/assignment.js`.
- **Estado inicial:** 8 suites aprobadas (256 comprobaciones). Persistían sobrescrituras de selección explícita al cambiar de contacto (`A13-001`) y discrepancias al vincular manualmente una oportunidad de asesor inactivo (`A13-002`).
- **Estado final:** Lógica centralizada, 9 suites aprobadas y compilación limpia (`51 modules transformed`).

## 2. Diagnóstico
- **Causa raíz de `A13-001`:** `SalesEditor.jsx` ejecutaba un `useEffect` sobre `[owner, id, ...]` que sobrescribía `selectedOwner` cada vez que cambiaba el contacto o el contexto, sin distinguir entre sugerencia automática y elección explícita.
- **Causa raíz de `A13-002`:** `SalesEditor.jsx` leía `deal?.owner` (prop inicial) en lugar de resolver la oportunidad efectivamente vinculada en `link` (`deals.find((d) => d.id === link)`).

## 3. Arquitectura implementada
- **`src/lib/assignment.js`:** Módulo puro con `createInitialAssignmentState`, `applyContextChange`, `applyExplicitSelection`, `resolveAssignmentView` y `validateAssignmentForSave`.
- **`src/components/SalesEditor.jsx`:** Usa `assignment` como única fuente de verdad, limpia vínculos `link` incompatibles al cambiar de contacto y unifica el mensaje `NO_ACTIVE_ADVISORS_MSG`.

## 4. Archivos modificados
| Ruta | Cambio | Riesgo | Pruebas |
| --- | --- | --- | --- |
| `src/lib/assignment.js` | Nuevo módulo centralizado de asignaciones | Bajo | `test-m0822.mjs` |
| `src/components/SalesEditor.jsx` | Integración con `assignment.js` y limpieza de `link` | Bajo | `test-m0822.mjs` |
| `scripts/test-m0822.mjs` | 8 comprobaciones de transiciones y casos límite | Nulo | `test-m0822.mjs` |
| `docs/arquitectura/ASIGNACIONES_COMERCIALES.md` | Documentación de arquitectura y diagrama Mermaid | Nulo | — |
| `docs/auditorias/MICROSPRINT_08_2_2.md` | Informe de entrega | Nulo | — |

## 5. Evidencia automatizada
- `test-datetime.mjs`, `test-m04.mjs`, `test-m06.mjs` (44), `test-m061.mjs` (24), `test-sales.mjs` (24), `test-m08.mjs` (63), `test-m082.mjs` (8), `test-m0821.mjs` (14), `test-m0822.mjs` (8): **todas aprobadas (0 fallos)**.
- `npm.cmd run build`: **aprobado** (`51 modules transformed`, `909ms`, `dist/assets/index-B-d3CN_l.js` `283.68 kB`).

## 6. Evidencia de navegador
- **Pendiente de validación interactiva en navegador** en `http://127.0.0.1:5173/` (resoluciones `1920×1080` a `390×667`, teclado y pruebas de volumen en UI).

## 7. Matriz de trazabilidad
- `TEC-001` (`A12-001`, `A12-002`, `A13-001`, `A13-002`): **Resuelto y probado**.
- `UX-002` (`A12-003`): **Resuelto y probado**.
- `TEC-002`: **Resuelto**.
- `TEC-003`: **Parcial** (ampliado con `test-m0822.mjs`).
- Resto (`TEC-004`, `FUN-001`–`003`, `UX-001`, `UX-003`, `UX-004`, `REV-001`, `MAD-001`–`005`): Sin cambios.

## 8. Dictamen
**Listo para auditoría independiente 14** (con validación visual interactiva en `http://127.0.0.1:5173/` pendiente).

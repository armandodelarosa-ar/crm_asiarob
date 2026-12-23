> Entrega inicial de Antigravity. Para decidir la integración consulta el [cierre y auditoría 16](AUDITORIA_16.md). La suite inicial permitía falsos positivos en selección y volumen.

# Informe de Entrega — Microsprint 08.2.3

**Proyecto:** `crm_asiarob`  
**Rama:** `feature/microsprint-08-2-1-integridad-actividades`  
**Alcance:** Cierre de `A14-001`, `A14-002`, `A14-003`, `A14-004` e incorporación permanente de Playwright E2E.

---

## 1. Resumen ejecutivo
- **Estado inicial:** 9 suites de dominio aprobadas, pero la auditoría 14 detectó `A14-001` (Contactos permitía crear seguimientos para asesores inactivos), `A14-002` (pérdida de selección eliminada explícitamente), `A14-003` (`ReferenceError: setError is not defined`) y `A14-004` (alertas duplicadas sin asesores activos).
- **Estado final:** Los 4 hallazgos fueron corregidos, se añadió `scripts/test-m0823.mjs`, se incorporó `@playwright/test` con 12 pruebas E2E aprobadas (incluyendo detección automática de `pageerror` y `console.error`), y `npm run test:all` pasó con 0 fallos.

## 2. Hallazgos corregidos
- **`A14-001`:** `src/components/LeadDetail.jsx` (`FollowupForm`) ahora usa `src/lib/assignment.js` y `src/App.jsx` (`addFollowup`) valida con `validateAndResolveSavedOwner` antes de insertar la actividad.
- **`A14-002`:** `src/lib/assignment.js` introduce `selectionSource: 'cleared'` cuando el usuario elige `""` en creación, preservándolo ante cambios de contacto u oportunidad.
- **`A14-003`:** `src/components/SalesEditor.jsx` reemplaza `setError('')` por `fail('')`.
- **`A14-004`:** `src/components/SalesEditor.jsx` evita duplicar `NO_ACTIVE_ADVISORS_MSG` al pulsar Guardar.

## 3. Pruebas automatizadas (`npm run test:all`)
- **Pruebas de dominio (`npm run test:domain`):** 10/10 suites aprobadas (`test-datetime.mjs`, `test-m04.mjs`, `test-m06.mjs`, `test-m061.mjs`, `test-sales.mjs`, `test-m08.mjs`, `test-m082.mjs`, `test-m0821.mjs`, `test-m0822.mjs`, `test-m0823.mjs`).
- **Pruebas E2E (`npm run test:e2e`):** **12/12 aprobadas** en `6.5s` (Chromium headless, 0 errores de consola):
  - `assignments.spec.js`: 2/2 (`A14-003`, `A14-002`).
  - `responsive.spec.js`: 8/8 (7 viewports `1920×1080` a `390×667` + teclado `Escape`).
  - `smoke.spec.js`: 2/2 (navegación 6 módulos + cartera extensa 10,000 contactos `AR04`).
- **Compilación (`npm run build`):** Exitosa.

## 4. Dictamen
Dictamen histórico sustituido por la [auditoría 16](AUDITORIA_16.md).

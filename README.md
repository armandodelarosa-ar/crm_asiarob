# crm_asiarob

Mockup frontend (React 18 + Vite 6 + Tailwind 4) del CRM interno de Asia Robótica. Datos ficticios en memoria.

```
npm install
npm run dev
```

## Moneda (MXN / USD)

Los importes se capturan y guardan **siempre en MXN**. El selector del encabezado solo cambia la visualización: en USD convierte todos los montos (incluidos cierres anteriores) con el tipo de cambio FIX de Banxico vigente, consultado desde el navegador en [Frankfurter](https://frankfurter.dev) (sin token). Se actualiza cada hora; si el servicio falla usa el último valor guardado en el navegador y, si no existe, muestra pesos con un aviso.

## Índice de lectura para desarrolladores y agentes de IA

Antes de modificar código o proponer cambios, consulta la documentación en este orden:

1. **[reglas_diseno/00_AUTORIDAD_DOCUMENTAL.md](reglas_diseno/00_AUTORIDAD_DOCUMENTAL.md)** — Clasificación oficial de documentos y precedencia.
2. **[reglas_diseno/CRM_Asia_Robotica_Contexto_Maestro_Auditoria_y_Evolucion.md](reglas_diseno/CRM_Asia_Robotica_Contexto_Maestro_Auditoria_y_Evolucion.md)** — Reglas comerciales vigentes (`CRM-01` a `CRM-13` en Anexo A), diagnóstico y hallazgos.
3. **[reglas_diseno/DESIGN_SYSTEM.md](reglas_diseno/DESIGN_SYSTEM.md)** — Referencias visuales corporativas (provenientes de Asignación de Servicios; no impone su arquitectura).
4. **[reglas_diseno/REGLAS_NEGOCIO.md](reglas_diseno/REGLAS_NEGOCIO.md)** — Borrador del Cotizador AR (reservado para Fase 2; no aplicar al CRM actual).

## Validación local

Consulta la [guía de Playwright](docs/pruebas/GUIA_PRUEBAS_E2E.md), las [reglas de asignación](docs/arquitectura/ASIGNACIONES_COMERCIALES.md) y el [cierre del 08.2.3](docs/auditorias/AUDITORIA_16.md). Ejecuta `npm run test:all` antes de integrar.

# Auditoría 16 · CRM Asia Robótica · 08.2.3

17 de diciembre de 2026 · Rama `feature/microsprint-08-2-1-integridad-actividades` · Base local `3f88f7d` más cambios de trabajo.

**Aprobado para integrar el mockup a main y comenzar el 09.** La decisión corresponde al árbol de trabajo completo probado. El commit y la integración quedan pendientes. Se conservan la navegación superior, los componentes visuales y las convenciones de Jairo. Se aplican las reglas del CRM de fase 1.

## Evidencia de corrección

La suite inicial de 12 casos podía pasar sin cambiar de contacto y sin generar la cartera extensa. Al ampliar la cobertura antes de corregir el código, dos recorridos fallaron en localhost con `Sales is not defined`. Se corrigió el acceso al contexto con `useCRM()` en la ficha y se retiró de la captura de interacciones un selector de responsable ajeno a esa operación.

| Hallazgo | Resultado verificado |
| --- | --- |
| A14-001 | La ficha y el editor validan el encargado. Si falta una referencia activa para una actividad nueva se requiere una elección válida. Editar una actividad histórica conserva al encargado inactivo o el estado sin asignar. |
| A14-002 | Vaciar el selector explícitamente mantiene la selección pendiente al cambiar de contacto o de trato. Una selección explícita activa se conserva. |
| A14-003 | Cambiar de asesor varias veces y operar el selector con teclado funciona sin la excepción de setError. |
| A14-004 | Sin asesores activos se bloquea el alta y se presenta un único aviso sin pedir una elección imposible. |

La validación del guardado comprueba contacto, vínculo con la oportunidad y responsable. Un rechazo conserva el borrador. Se actualizó la expectativa heredada en test-m082 para exigir selección pendiente cuando el titular está inactivo y evitar asignar automáticamente al perfil conectado.

## Ejecución final

| Entorno | Evidencia |
| --- | --- |
| http://localhost:5173 | 39/39 casos Chromium en 13.0 s, cuatro trabajadores |
| Vite aislado en 5174 | 10/10 suites de dominio y 39/39 casos Chromium en 15.2 s para la parte de navegador |
| Producción local de Vite | Compilación en 925 ms, JS 285.33 kB, gzip 90.90 kB |
| Git | diff --check sin errores de espacios. Aviso de normalización LF/CRLF en sales.js |

Las dos ejecuciones repiten los mismos 39 casos. La infraestructura de prueba detecta excepciones de página, errores de consola y fallos HTTP en recursos principales.

- Regresión comercial con duplicados, colaboración, reasignación, nota, seguimiento, cierre, recompra, Mi día, Dashboard y simulación de WhatsApp.
- Cartera de 10,000 generada y total verificado. Carlos busca AR04, obtiene cuatro coincidencias, abre a Adriana Leyva Montes, vuelve, gestiona una actividad en Mi día y recupera su búsqueda. Cambiar de perfil reinicia los filtros por diseño.
- Siete tamaños desde 1920×1080 hasta 390×667, controles de ficha, geometría y recorridos de teclado. La revisión fue automatizada en Chromium.

## Reproducción y entrega

Con dependencias y Chromium instalados, ejecutar `npm.cmd run test:all`. Para repetir sobre el servidor existente, en PowerShell ejecutar las siguientes líneas en otra terminal del proyecto.

```powershell
$env:PLAYWRIGHT_BASE_URL = 'http://localhost:5173'
npm.cmd run test:e2e -- --workers=4 --timeout=11500
Remove-Item Env:PLAYWRIGHT_BASE_URL
```

Antes de integrar, incluir los archivos nuevos de dominio, scripts, configuración de Playwright, tests/e2e y documentación junto con los cambios de código y paquetes. Revisar por separado los gráficos previos en assets/. Repetir test:all sobre el commit candidato. Consultar docs/pruebas/GUIA_PRUEBAS_E2E.md y docs/arquitectura/ASIGNACIONES_COMERCIALES.md.

Esta auditoría funcional con datos ficticios no acredita capacidad para 55,000 prospectos, 1,236,000 seguimientos o 21 usuarios simultáneos. Quedan fuera la persistencia, permisos de servidor, pruebas con vendedores y otros navegadores. Para el 09 se recomienda trabajar la evolución del estatus comercial y la trazabilidad de actividades completadas.

# Guía Permanente de Pruebas E2E (Playwright) — CRM Asia Robótica

## 1. Requisitos del entorno
- Node.js 20+ y npm.
- Dependencia de desarrollo `@playwright/test` y navegador Chromium.

## 2. Instalación (Windows / PowerShell)
```powershell
npm.cmd install
npx playwright install chromium
```

## 3. Comandos disponibles
- **Pruebas de dominio (10 suites):** `npm.cmd run test:domain`
- **Pruebas E2E headless (puerto 5174):** `npm.cmd run test:e2e`
- **Pruebas E2E con navegador visible:** `npm.cmd run test:e2e:headed`
- **Interfaz interactiva de Playwright:** `npm.cmd run test:e2e:ui`
- **Pruebas de asignaciones:** `npm.cmd run test:e2e:assignments`
- **Ver reporte HTML:** `npm.cmd run test:e2e:report`
- **Validación completa (dominio + E2E + build):** `npm.cmd run test:all`

## 4. Detección automática de errores de consola
La fixture `tests/e2e/fixtures/crm.fixture.js` registra `pageerror` y `console.error` desde el inicio de cada prueba y falla automáticamente si ocurre cualquier excepción JavaScript (como `ReferenceError`).

## 5. Aislamiento y fechas
- Cada prueba inicia en un contexto limpio sobre `http://127.0.0.1:5174` (configurable con `PLAYWRIGHT_BASE_URL`).
- No se detiene el servidor de desarrollo del usuario en `5173`.
- Las fechas futuras se calculan dinámicamente.

## 6. Reproducir la auditoría

Desde la raíz del proyecto con Chromium instalado, ejecutar `npm.cmd run test:all`. Para probar una instancia local ya abierta, en PowerShell:

```powershell
$env:PLAYWRIGHT_BASE_URL = 'http://localhost:5173'
try {
  npm.cmd run test:e2e
} finally {
  Remove-Item Env:PLAYWRIGHT_BASE_URL
}
```

Usar solo el mockup con datos ficticios. La alternativa predeterminada inicia Vite en 5174. Si ya existe un servicio en ese puerto, verificar que sea la misma copia del CRM antes de ejecutar.

## 7. Diagnóstico y extensión

- Ejecutar un caso con `npm.cmd run test:e2e -- -g "A14-002"`. Para repetir únicamente los archivos de asignaciones y ficha, usar `npm.cmd run test:e2e:assignments`.
- Revisar el primer error en el reporte HTML. Las capturas y trazas de fallos están en `test-results/`. Abrir una traza con `npx playwright show-trace RUTA_AL_TRACE_ZIP`.
- Crear archivos `*.spec.js` en `tests/e2e`. Importar test y expect desde `./fixtures/crm.fixture.js` para detectar excepciones, errores de consola y recursos principales con respuesta HTTP fallida.
- Cada caso comienza en Comercial CNC de 14 contactos. En Demo, seleccionar y generar la cartera antes de comprobar el total. Hay escenarios de 4, 25, 250, 1,000 y 10,000.
- Nombrar cada caso por operación y resultado. Usar nombres accesibles, fechas locales y datos de control. Confirmar en la agenda de destino tanto la identidad del contacto como la del encargado. Para un rechazo, validar el mensaje exacto y los datos que permanecen.
- Las pruebas responsivas revisan geometría y acceso a controles. La revisión de legibilidad con vendedores se realiza por separado.

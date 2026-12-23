# CRM en desarrollo local

El entorno Windows usa PostgreSQL 16 en 127.0.0.1 puerto 56839, Express en 3100 y el proxy de Vite en 5173. Los scripts fijan el host y permiten únicamente la base de mantenimiento local, crm_asiarob y bases de prueba con sufijo aleatorio. No usar estos scripts en producción.

## Primer acceso

1. En una instalación nueva con PostgreSQL 16 en PATH, Node 24 y Edge, ejecutar npm ci y npm run db:init. En esta máquina la inicialización ya se realizó.
2. Ejecutar npm run api. En otra terminal ejecutar npm run dev. Abrir http://127.0.0.1:5173 o el puerto indicado por Vite.
3. Abrir localmente %LOCALAPPDATA%\AsiaRobotica-CRM16\inicio.txt para consultar el acceso inicial. El directorio usa permisos privados del usuario de Windows. No compartir ni subir ese archivo ni los archivos .key. Para cambiar la contraseña, abrir Configuración, Administrar, indicar el equipo y la nueva contraseña y volver a entrar. El archivo inicial no se actualiza.
4. Crear al menos un usuario Asesor en Configuración para asignar actividades y ventas. Configurar metas y remitente según corresponda. La base empieza sin contactos. El enlace de demostración (?demo=1) usa exclusivamente memoria y datos sintéticos.
5. Cerrar los procesos de Node con Ctrl+C. npm run db:stop detiene exclusivamente el clúster de desarrollo. npm run db:start lo vuelve a iniciar. Los datos se conservan fuera del repositorio.

## Contrato de la API

Salvo GET /health y POST /api/login, usar Authorization Bearer con el token del inicio de sesión. La interfaz lo guarda en memoria hasta salir o recargar. Las sesiones caducan en ocho horas y se pierden al reiniciar la API. Las contraseñas se verifican mediante scrypt con sal individual.

| Método | Ruta bajo /api | Uso |
| --- | --- | --- |
| POST | login, logout | Entrar con name y password o cerrar sesión |
| GET | bootstrap, catalogs, settings | Estado filtrado, catálogos y configuración |
| GET | leads, deals, users, campaigns, tasks, interactions | Colección o elemento añadiendo /:id |
| GET | leads/:id/tasks, leads/:id/interactions | Pendientes e historial del contacto |
| POST | leads, deals, tasks, interactions, users, campaigns | Altas |
| PATCH | leads/:id, deals/:id, tasks/:id, users/:id | Contacto, oportunidad, actividad o cuenta |
| POST | leads/:id/management, tasks/:id/complete | Compartir, retirar, reasignar o completar |
| PUT | settings, goals | Configuración general y metas |

GET leads admite limit de 1 a 100 y offset. Las escrituras devuelven id y state para refrescar la interfaz. Las operaciones se serializan dentro de cada base mediante un bloqueo transaccional. Las bajas de usuario conservan el histórico. Las tareas terminadas se conservan con completed_at y una interacción. No existen rutas de borrado. El correo y WhatsApp registran simulaciones sin envío.

## Permisos adoptados para desarrollo

- Sistemas administra cuentas, ajustes, metas y datos comerciales.
- Gerencia gestiona metas, campañas y ventas. Coordinación gestiona campañas y ventas.
- Mercadotecnia puede consultar información comercial y registrar campañas.
- Asesor ve expedientes propios, compartidos o vinculados a sus oportunidades o tareas pendientes. Puede gestionar ventas y seguimiento en ellos. Solo el titular administra colaboradores y reasigna. Las altas se asignan al propio asesor.
- El directorio y los objetivos son visibles para usuarios autenticados. Las zonas son filtros de interfaz. Revisar con negocio si se requiere aislamiento por equipo antes de producción.

## Pruebas

npm run test:api verifica las rutas protegidas. npm run test:integration compila React, crea una base crm_test_ aleatoria en el clúster local, usa el rol limitado crm_runtime y prueba HTTP y Edge sin interfaz. Al terminar retira únicamente esa base temporal. Las pruebas de lógica se ejecutan con node para cada archivo scripts/test-*.mjs.

## Paso a producción y reversión

El usuario confirmó PostgreSQL 16.16, imagen postgres:16-alpine en n8n-postgres, en automation-ar (Droplet automation-sever, ID 628988096). Solo existen n8n y postgres según su inventario. El ensayo local fue sobre 16.2. La versión mayor coincide. Probar la versión exacta y las reglas de ordenación en staging. Con la memoria observada en el Droplet, preferir PostgreSQL y aplicación en recursos independientes.

1. Acordar roles, visibilidad de datos, retención, zona horaria y capacidad. Optimizar las lecturas para no cargar todo el conjunto en cada petición. Añadir control de versiones por registro e idempotencia de altas ante reintentos.
2. Preparar un entorno de ensayo independiente con TLS, gestión de secretos, sesiones compartidas, límites de solicitudes, registros sin datos sensibles, monitorización y respaldos. Separar propietario, migrador y servicio. No publicar el servidor de Vite.
3. Con autorización, crear una base exclusiva. Validar destino, roles y espacio. Antes de modificar una base con datos, guardar pg_dump -Fc cifrado, comprobar SHA-256 y ensayar pg_restore --exit-on-error en otra base. No usar la base n8n.
4. Aplicar 001_crm.sql, 002_catalogs.sql y 003_access.sql en orden con ON_ERROR_STOP, comparar recuentos y verificar permisos. Probar primero en ensayo. Obtener autorización específica para desplegar.
5. Si falla, suspender escrituras, volver a la versión anterior de la aplicación y preservar las altas. Restaurar en otra base si fuera necesario, conciliar diferencias y autorizar el cambio de conexión. No eliminar el esquema ni sobrescribir una base compartida.
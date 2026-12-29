# Seguimientos en Google Calendar

Cada seguimiento del CRM aparece en el calendario principal del asesor responsable. La sincronización va solo del CRM hacia Google: los cambios hechos en Google no regresan al CRM.

| En el CRM | En Google Calendar |
| --- | --- |
| Programar seguimiento | Crea un evento de 30 minutos (hora de Ciudad de México) |
| Editar actividad, fecha o asesor | Actualiza el evento o lo mueve al nuevo asesor |
| Completar | Antepone ✅ al título |

El evento incluye la actividad, el nombre del contacto, la empresa, el teléfono y la oportunidad. El modo de demostración (`?demo=1`) no sincroniza.

Requisitos: cuentas de Google Workspace y una persona con rol de **superadministrador**.

## 1. Crear el proyecto y activar la API

1. Entrar a <https://console.cloud.google.com> con una cuenta de la empresa.
2. Selector de proyectos → **Proyecto nuevo** → nombre `crm-asiarob`.
3. **APIs y servicios → Biblioteca** → buscar **Google Calendar API** → **Habilitar**.

## 2. Crear la cuenta de servicio

1. **IAM y administración → Cuentas de servicio → Crear cuenta de servicio**, nombre `crm-calendar`. No necesita roles.
2. Abrirla → **Claves → Agregar clave → Crear clave nueva → JSON**. Se descarga un archivo.
3. En **Detalles**, copiar el **ID único** (solo números).

Si la consola no permite crear la clave, la organización tiene activa la política `iam.disableServiceAccountKeyCreation`. El administrador debe desactivarla para este proyecto.

## 3. Autorizar la delegación (superadministrador)

1. Entrar a <https://admin.google.com> → **Seguridad → Acceso y control de datos → Controles de API → Delegación en todo el dominio** → **Agregar nuevo**.
2. **ID de cliente**: el ID único del paso anterior.
3. **Alcance**: `https://www.googleapis.com/auth/calendar.events`
4. **Autorizar**. Puede tardar unos minutos (Google indica hasta 24 horas).

Con esta autorización, quien tenga la clave puede leer y modificar los eventos de cualquier cuenta del dominio. Guardarla solo en el servidor, nunca en el repositorio, correo o chat. Si se filtra, eliminarla en **Claves** y crear otra.

## 4. Configurar el CRM

1. En desarrollo local, guardar el archivo descargado como `%LOCALAPPDATA%\AsiaRobotica-CRM16\google-key.json`. Activar las extensiones de archivo en el Explorador para evitar `google-key.json.json`. Reiniciar la API después de cambiar el archivo.
2. Ejecutar `npm run db:init` una vez. Agrega la columna de correo de usuarios y conserva los datos.
3. `npm run api` (debe mostrar `Google Calendar activado`) y `npm run dev`.
4. Entrar como Sistemas → **Configuración → Administrar** y capturar el **correo de Google** de cada asesor y coordinador. Debe ser una cuenta del dominio de Workspace.

Los correos se leen de la base de datos en cada envío; no hace falta reiniciar al cambiarlos. Cambiar el correo de un usuario no mueve los eventos ya creados.

## 5. Probar

1. Programar un seguimiento a un asesor con correo y revisar su calendario.
2. Para enviar los seguimientos que ya existían, `npm run calendar:sync`. Indica cuáles fallaron y se puede repetir sin duplicar eventos.

| Mensaje | Causa probable |
| --- | --- |
| `unauthorized_client` | Falta el paso 3, el alcance está mal escrito o aún no se propaga |
| `invalid_grant` | El correo no existe en el dominio o el reloj del equipo está desajustado |
| `Calendar API has not been used...` | Falta habilitar la API (paso 1) |
| `Falta el correo de ...` | El usuario no tiene correo en **Configuración** |

Si Google falla, el seguimiento se guarda igual en el CRM y el error aparece en la consola de la API. `npm run calendar:sync` reintenta los pendientes; no repara eventos de actividades ya completadas ni retira los de un asesor anterior.

## 6. Producción (PM2)

Desde la raíz del proyecto en PowerShell, ejecutar `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\pm2\publicar-calendar.ps1`. Compila la web local, copia la clave por SSH fuera del paquete y solicita la contraseña de sudo en la terminal para respaldar, migrar y publicar en automation-ar. Incluye los cambios locales de los archivos publicados. Al terminar, revisar los registros de PM2 y capturar los correos. La sincronización histórica es opcional.

Procedimiento manual equivalente

1. Copiar `google-key.json` a `/home/berny/.config/asiarob-crm/`, propiedad de `berny` y con permisos `600`. La variable `CRM_GOOGLE_KEY` permite usar otra ruta.
2. Respaldar la base y aplicar `db/007_user_email.sql` como `crm_owner` **antes** de publicar el código. Solo agrega una columna; la versión actual de la API sigue funcionando.
3. Publicar `server/calendar.js`, `server/api.js`, `server/pm2.js`, `server/db.js`, `server/read.js`, `server/write.js` y la web compilada. Los scripts `publicar-*.ps1` actuales no hacen esta publicación.
4. Reiniciar `crm-ventas-api`, revisar en `pm2 logs` el mensaje `Google Calendar activado` y capturar los correos en **Configuración**.
5. Para enviar los pendientes existentes, como `berny` y desde `/home/berny/api/crm-ventas`: `node server/pm2.js --calendar-sync`.

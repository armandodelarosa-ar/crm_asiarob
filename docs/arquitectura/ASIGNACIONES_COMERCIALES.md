# Arquitectura de Asignaciones Comerciales — CRM Asia Robótica

## 1. Objetivo
Centralizar, hacer predecible y auditable la determinación, visualización, validación y guardado del responsable de actividades y oportunidades comerciales en el CRM.

## 2. Entidades involucradas
- **Contacto (Persona):** Entidad principal del CRM. Posee un `responsable` (titular del contacto).
- **Oportunidad (`deal`):** Decisión de compra vinculada a un contacto. Posee un `owner` (responsable del trato).
- **Actividad (`task`):** Seguimiento concreto (llamada, demostración, visita, etc.). Posee un `owner` (encargado de la actividad).
- **Asesor (`user`):** Usuario con `role === 'Asesor'` y estado `active` (`true` o `false`).

## 3. Diferencia entre titular, responsable y encargado
- **Titular del contacto:** Custodio principal de la relación comercial con la persona.
- **Responsable de la oportunidad:** Asesor a cargo de llevar a cierre una oportunidad específica.
- **Encargado de la actividad:** Asesor que ejecutará una tarea puntual.

Son **independientes**: compartir o reasignar un contacto no transfiere automáticamente sus oportunidades ni sus actividades, y asignar una actividad a otro asesor no modifica la custodia del contacto ni el responsable de la oportunidad.

## 4. Reglas de asignación
1. Las nuevas asignaciones solo permiten asesores activos.
2. Una actividad existente conserva su responsable original (activo, inactivo o desconocido) salvo reasignación explícita a un asesor activo.
3. Una actividad existente sin asignar (`""`) permanece sin asignar hasta que exista una asignación explícita.
4. Una elección explícita y válida del usuario prevalece sobre cualquier sugerencia automática posterior al cambiar de contacto o de oportunidad.

## 5. Matriz de precedencia
| Operación | Contexto | Resultado |
| --- | --- | --- |
| Edición | Responsable activo / inactivo / desconocido | Conservar `originalOwner` |
| Edición | Sin asignar (`""`) | Conservar `""` |
| Creación | Elección explícita válida | Conservar `selectedOwner` |
| Creación | Trato con asesor activo | Sugerir asesor del trato |
| Creación | Trato con asesor inactivo | Exigir selección explícita (`""`) |
| Creación | Sin trato y titular activo | Sugerir titular del contacto |
| Creación | Sin asesores activos | Bloquear guardado |

## 6. Creación frente a edición
- **Edición (`isExisting = true`):** `selectionSource` inicia en `'original'`.
- **Creación (`isExisting = false`):** `selectionSource` inicia en `'suggested'` o `'pending'`.

## 7. Selección automática frente a elección explícita
Las sugerencias se recalculan al cambiar el contexto. Una elección activa explícita se conserva. Al vaciar el selector de una nueva actividad se guarda `cleared`, que exige una nueva elección incluso si cambia el contacto o el trato.

## 8. Tratamiento de asesores inactivos
- En **edición**, el asesor inactivo se conserva en las opciones como `Nombre (Inactivo)` con aviso explícito.
- En **creación**, los asesores inactivos se excluyen. Si la oportunidad vinculada pertenece a un asesor inactivo, se fuerza `"Seleccionar asesor"` y se muestra `INACTIVE_DEAL_OWNER_MSG`.

## 9. Tratamiento de actividades sin asignar
En edición de actividades, `""` se representa como `"Sin asignar"` y se preserva al editar descripción, fecha, hora o confirmar vencimiento.

## 10. Cambios de contacto y oportunidad
Al cambiar de contacto durante la creación, se limpia cualquier vínculo a una oportunidad que pertenezca al contacto anterior, pero se conserva la elección explícita de asesor si sigue siendo válida.

## 11. Validación de guardado
`validateAssignmentForSave` en `src/lib/assignment.js` y `validateAndResolveSavedOwner` en `src/lib/sales.js` comparten la misma regla e impiden guardar valores vacíos o inactivos en creaciones, así como reasignaciones a asesores inactivos en ediciones.

## 12. Casos límite
- Cero asesores activos: bloquea guardado con `NO_ACTIVE_ADVISORS_MSG`.
- Selección explícita que deja de ser válida: se limpia a `'cleared'` y exige nueva selección.

## 13. Archivos y funciones responsables
- `src/lib/assignment.js`: `createInitialAssignmentState`, `applyContextChange`, `applyExplicitSelection`, `resolveAssignmentView`, `validateAssignmentForSave`.
- `src/components/SalesEditor.jsx`: Integración con el formulario modal.
- `src/components/LeadDetail.jsx` permite registrar notas y programar desde la ficha. La nota no modifica al encargado.
- `src/App.jsx` usa `validateTask` en `commit` y `addFollowup`. Revisa contacto, pertenencia del trato y asesor. Un rechazo devuelve `{ ok: false, error }` y conserva la captura.

## 14. Pruebas relacionadas
- `scripts/test-m0823.mjs`
- `tests/e2e/` cubre las rutas de Contactos, Actividades, Mi día y Oportunidades.
- `scripts/test-m082.mjs`
- `scripts/test-m0821.mjs`
- `scripts/test-m0822.mjs`

## 15. Decisiones comerciales pendientes
Políticas de reasignación masiva por baja de asesor y reglas de custodia automática cuando titular y cerrador difieren (pendientes de Gerencia y Comercial).

```mermaid
flowchart TD
    A["Abrir formulario"] --> B{"¿Es edición?"}
    B -- Sí --> C["Conservar originalOwner"]
    B -- No --> D{"¿Hay elección explícita válida?"}
    D -- Sí --> E["Conservar selectedOwner"]
    D -- No --> K{"¿Se vació la selección?"}
    K -- Sí --> I
    K -- No --> F{"¿Trato vinculado con asesor activo?"}
    F -- Sí --> G["Sugerir asesor del trato"]
    F -- No --> H{"¿Trato con asesor inactivo?"}
    H -- Sí --> I["Exigir selección explícita"]
    H -- No --> J["Sugerir titular activo o pedir selección"]
```

# Plan de construcción por entregas

## Método

Construir recorridos completos y revisables. Cada entrega incluye interfaz, API, permisos, migración y evidencia de pruebas. No estimar una fecha cerrada antes de conocer equipo, datos y canales. Un piloto útil y una operación robusta son hitos diferentes.

| Entrega | Resultado revisable | Condición de salida |
|---|---|---|
| 0 — descubrimiento | Cinco casos reales, glosario, roles y tres informes | Reglas de negocio y volumen inicial documentados |
| 1 — cimientos | Login, organización, membresías, CI, migraciones y telemetría | Aislamiento probado y despliegue repetible |
| 2 — recorrido comercial | Captar, asignar, contactar, convertir y cerrar | Vendedor completa recorrido con historial y permisos |
| 3 — marketing | Campañas, touchpoints, baja y atribución básica | Informe conciliado con casos de ejemplo |
| 4 — volumen | Inbox/outbox, workers, imports y exports | Fallos/reintentos y carga A aprobados |
| 5 — operación | Restauración, alertas, despliegue compatible y runbooks | Ejercicio de recuperación medido |
| 6 — piloto | Equipo pequeño con datos controlados | Métricas y feedback permiten ampliar |
| 7 — crecimiento | Canales y perfiles adicionales | Cada expansión pasa capacidad/seguridad relevante |

## Primer backlog concreto

1. Definir Contact, Lead y Opportunity con ejemplos de Asia Robótica.
2. Acordar quién ve y exporta cada registro/campo.
3. Crear migraciones de organizaciones, miembros, contactos y prospectos.
4. Crear POST/GET de leads con idempotencia, filtros autorizados y cursor.
5. Añadir asignación transaccional y bandeja sin responsable.
6. Añadir tareas y ficha con historial paginado.
7. Convertir prospecto a oportunidad con control concurrente.
8. Registrar campaña y touchpoint sin sobrescribir origen anterior.
9. Incorporar importación con previsualización y errores por fila.
10. Ejecutar el primer ensayo de carga y restauración antes de ampliar canales.

## Decisiones arquitectónicas a registrar

ADR-001 monolito modular; ADR-002 organización/equipos y aislamiento; ADR-003 identidad y roles; ADR-004 consistencia/outbox; ADR-005 modelo de campos personalizados; ADR-006 atribución; ADR-007 retención y recuperación. Cada ADR explica contexto, decisión, alternativas, costo y señal para revisarla.

## Definition of Done

Contrato validado, autorización en servidor, restricciones de datos, escenarios de error, trazabilidad, migración compatible, pruebas de invariantes y documentación de operación. Trabajo pesado fuera del request. Cambios de rendimiento acompañados de medición representativa. Una pantalla con mocks no completa el recorrido.

## Encargo inicial para Codex

> Lee README.md y los documentos numerados. Propón el primer corte vertical para Asia Robótica: inicio de sesión, membresía, captación manual, asignación y ficha de prospecto. Usa los supuestos documentados y señala decisiones de negocio pendientes. Implementa por entregas pequeñas, con migraciones y pruebas de aislamiento, duplicados y concurrencia. No declares escalabilidad sin ejecutar el perfil de carga acordado y registrar ambiente/resultados. No agregues módulos ajenos al alcance.

Usar ese encargo dentro del repositorio real después de decidir stack/versiones. Estos documentos no autorizan publicar, conectar canales reales ni enviar campañas.

## Costos y responsables

Asignar dueño de producto/comercial, responsable técnico y responsable de operación; pueden coincidir en equipo pequeño, pero las responsabilidades deben ser explícitas. Presupuestar base y backups, API, workers, almacenamiento, observabilidad, identidad y cobros por canal. Calcular costo mensual y costo por 1 000 prospectos/procesamientos después del ensayo. No se cotizaron servicios ni se fijan precios en este paquete.

## Pasar a producción

Checklist: reglas confirmadas, matriz de permisos aprobada, restauración verificada, secretos externos, colas supervisadas, alertas atendibles, carga comprometida superada, migración de datos conciliada y rollback documentado. Para migrar desde otro CRM, ensayar carga, deduplicación, conteos por estado, muestreo de relaciones y corte final; conservar identificación de origen.

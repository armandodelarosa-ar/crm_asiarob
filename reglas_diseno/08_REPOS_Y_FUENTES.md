# Repositorios, foros y fuentes

Consulta: 15 de diciembre de 2026. Investigación documental de repositorios oficiales, documentación y experiencias directas publicadas por usuarios. No se clonaron, ejecutaron ni auditaron integralmente estos proyectos. Las páginas y ramas pueden cambiar; antes de reutilizar código fijar release/commit y comprobar licencia de cada componente.

## Referencias comparadas

| Proyecto | Qué aporta como referencia | Qué evaluar para Asia Robótica |
|---|---|---|
| [Twenty](https://github.com/twentyhq/twenty) | CRM configurable, objetos, campos y vistas como código | UX comercial y extensibilidad; no asumir que su modelo completo sea necesario |
| [Frappe CRM](https://github.com/frappe/crm) | Lead/deal, actividades, vistas y plataforma Frappe | Velocidad de adaptación si se adopta su framework; comprobar rama compatible |
| [EspoCRM](https://github.com/espocrm/espocrm) | CRM con SPA y API REST en PHP | Modelado, permisos, personalización y documentación de operación |

Para construir desde cero, estudiar patrones y escribir implementación propia. Un fork acelera funciones existentes pero implica mantenimiento, compatibilidad y licencias. Una extensión sobre plataforma puede ser alternativa si el objetivo cambia a reducir tiempo de entrega. No elegir sólo por estrellas ni por cantidad de módulos.

Twenty declara una licencia principalmente AGPLv3, con archivos comerciales y algunos paquetes MIT, además de una excepción para aplicaciones. EspoCRM identifica AGPL-3.0 en su repositorio. No tratar ninguno como código sin condiciones. La licencia y sus efectos dependen del componente y de la forma de uso; esta guía no constituye evaluación jurídica. [Licencia Twenty](https://github.com/twentyhq/twenty/blob/main/LICENSE). No se verificó aquí el alcance completo de licencias de Frappe y sus dependencias.

## Evidencia y aplicación

| ID | Fuente primaria | Hallazgo acotado | Decisión propuesta |
|---|---|---|---|
| S1 | [Twenty, repositorio](https://github.com/twentyhq/twenty) | Ofrece objetos/campos/vistas definidos como código | Mantener configuración de negocio versionable |
| S2 | [Frappe CRM, repositorio](https://github.com/frappe/crm) | Documenta ficha lead/deal, Kanban y vistas; usa Frappe y UI Vue | Diseñar recorrido comercial coherente antes de añadir módulos |
| S3 | [EspoCRM, repositorio](https://github.com/espocrm/espocrm) | Describe SPA y backend REST PHP | Las fronteras y contratos importan más que copiar un lenguaje |
| S4 | [EspoCRM, rendimiento](https://docs.espocrm.com/administration/performance-tweaking/) | Vincula índices a filtros/orden y advierte del costo de conteos grandes | Diseñar consultas e índices para usos reales; conteo separado |
| S5 | [PostgreSQL, RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) | Políticas por fila y excepciones para roles privilegiados | Aislamiento reforzado con rol restringido y pruebas |
| S6 | [AWS, transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) | Describe fallo de escritura dual y posible duplicación | Outbox transaccional y consumidores idempotentes |
| S7 | [BullMQ, idempotencia](https://docs.bullmq.io/patterns/idempotent-jobs) | Recomienda tareas simples cuyo reintento preserve resultado | Jobs pequeños; pruebas de crash y reejecución |
| S8 | [Grafana k6, carga abierta/cerrada](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/) | Diferencia llegada independiente de finalización | Ensayar llegada abierta y registrar carga efectiva |
| S9 | [PostgreSQL, PITR](https://www.postgresql.org/docs/current/continuous-archiving.html) | Recuperación mediante backup base y WAL archivado | Probar restauración a punto temporal y medir RPO/RTO |
| S10 | [Twenty, issue 24249](https://github.com/twentyhq/twenty/issues/24249) | Autor reporta exportación de 20 000 registros lenta y bloqueo de interfaz | Exportar asíncronamente con memoria acotada |
| S11 | [EspoCRM, historial voluminoso](https://forum.espocrm.com/forum/general/108573-clearing-records-in-action_history_record-table) | Usuario reporta 100 000 leads y más de 5 millones de entradas de historial | Dimensionar tablas secundarias y definir retención |
| S12 | [EspoCRM, notificaciones](https://forum.espocrm.com/forum/feature-requests/124165-reduce-the-clutter-in-notifications) | Usuarios describen saturación de avisos y más de un millón de notificaciones | Agrupación, cuotas y caducidad operativa |

## Cómo interpretar los foros

S10–S12 son reportes de primera mano, útiles para diseñar pruebas, no benchmarks controlados ni prueba de un límite universal. No extrapolar que 20 000 exportados o un millón de notificaciones siempre producen un fallo. Tampoco afirmar que un issue sigue sin corregirse sólo por su descripción histórica. Los comentarios automáticos de diagnóstico no se toman como causa raíz demostrada.

En particular, el hilo S12 menciona mejoras tras reducir retención y frecuencia de actualización: eso no justifica copiar intervalos concretos a Asia Robótica. Primero medir carga y necesidad de actualización.

## Recomendación derivada

La arquitectura de este paquete es una síntesis de ingeniería adaptada al contexto indicado; no está prescrita literalmente por un repositorio. Los escenarios de carga, SLO, prioridades y modelo comercial son propuestas propias. Ninguna fuente consultada demuestra la capacidad del futuro sistema de Asia Robótica.

## Revisión antes de adoptar código

Registrar URL, commit, licencia por componente, dependencias, mecanismo de actualización, historial de cambios incompatibles, instrucciones de backup, seguridad y resultado de un piloto representativo. Comparar costo de mantener un fork con escribir el núcleo específico. No copiar secretos ni datos reales para probar repositorios.

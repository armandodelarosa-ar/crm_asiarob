# Asia Robótica — guía para construir un CRM robusto

Fecha de investigación: 15 de diciembre de 2026. Versión documental: 1.0.

## La receta

Construir un núcleo comercial pequeño, con datos consistentes, permisos verificables y tareas pesadas fuera de las peticiones interactivas. Medir el comportamiento con datos y tráfico realistas antes de declarar capacidad. La robustez incluye recuperar información, evitar duplicados y explicar qué pasó con cada prospecto.

El contexto confirmado es Asia Robótica: marketing, prospectos, vendedores y crecimiento continuo. No se conocen todavía usuarios simultáneos, registros, canales contratados, infraestructura ni presupuesto. Este paquete propone decisiones técnicas; no contiene una aplicación implementada ni benchmarks ejecutados. DataCRM es una referencia de ambición mencionada por el usuario; no se auditó su arquitectura ni se afirma paridad funcional o de capacidad.

## Leer y trabajar en este orden

| Documento | Para qué sirve |
|---|---|
| [01_PRODUCTO.md](01_PRODUCTO.md) | Alcance comercial y expansión sin rehacer el núcleo |
| [02_ARQUITECTURA.md](02_ARQUITECTURA.md) | Stack, módulos, dependencias y decisiones de escalamiento |
| [03_DATOS_Y_API.md](03_DATOS_Y_API.md) | Modelo, integridad, concurrencia y contratos |
| [04_FLUJOS_E_INTEGRACIONES.md](04_FLUJOS_E_INTEGRACIONES.md) | Captación, asignación, marketing, colas e importaciones |
| [05_SEGURIDAD_Y_OPERACION.md](05_SEGURIDAD_Y_OPERACION.md) | Permisos, recuperación, despliegues y observabilidad |
| [06_CAPACIDAD_Y_PRUEBAS.md](06_CAPACIDAD_Y_PRUEBAS.md) | Qué significa flujo pesado y cómo demostrarlo |
| [07_PLAN_DE_CONSTRUCCION.md](07_PLAN_DE_CONSTRUCCION.md) | Entregas y criterios de aceptación |
| [08_REPOS_Y_FUENTES.md](08_REPOS_Y_FUENTES.md) | Investigación trazable, repositorios y lecciones de foros |
| [AGENTS.md](AGENTS.md) | Instrucciones propuestas para implementar con Codex |

## Decisiones iniciales

- Aplicación propia como monolito modular; API y workers desplegables por separado.
- PostgreSQL como registro principal; Redis/BullMQ para trabajo asíncrono; archivos en almacenamiento de objetos.
- Frontend React/TypeScript y backend NestJS/TypeScript como propuesta, sujeta a experiencia del equipo.
- Una organización inicial, Asia Robótica, con equipos, sucursales y líneas de negocio. Preparar claves de organización sin convertir cada sucursal en un cliente SaaS.
- Contactos, cuentas, prospectos, oportunidades, actividades, campañas, asignación y permisos primero.
- Añadir automatizaciones limitadas y versionadas. Posponer un constructor universal de aplicaciones, IA autónoma, ERP completo y microservicios.

## Qué completar antes de dimensionar producción

Registrar cantidad de vendedores y usuarios activos simultáneos, prospectos mensuales, tamaño del histórico, actividad por prospecto, campañas máximas por hora, adjuntos, canales reales y tiempo tolerable de interrupción. Elegir los primeros tres informes y las reglas de acceso de cada equipo.

La siguiente sesión de definición debe usar cinco oportunidades reales anonimizadas y una campaña reciente: de dónde llegaron, quién las atendió, qué se vendió y en qué punto se perdió información. Eso determina mejor el CRM que una lista genérica de funciones.

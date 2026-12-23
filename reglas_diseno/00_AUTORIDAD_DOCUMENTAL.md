# Autoridad Documental — CRM Asia Robótica

Este índice establece la jerarquía y función de cada documento dentro de `reglas_diseno/` para evitar que desarrolladores o agentes de IA mezclen especificaciones de otros proyectos, propuestas futuras o borradores con las reglas vigentes del CRM.

## 1. Reglas comerciales vigentes del CRM
- **`reglas_diseno/CRM_Asia_Robotica_Contexto_Maestro_Auditoria_y_Evolucion.md` (Anexo A — Reglas `CRM-01` a `CRM-13`)**: Fuente funcional autorizada para la Fase 1 del CRM interno de Asia Robótica. Define el comportamiento esperado de contactos, oportunidades, actividades, custodia, colaboración, recompra y comunicaciones.

## 2. Sistema de diseño corporativo y referencias de otros proyectos
- **`reglas_diseno/DESIGN_SYSTEM.md`**: Aporta referencias visuales, paleta, tipografía y tokens de **Asignación de Servicios** como inspiración de diseño corporativo. **No** impone la arquitectura ni las reglas de negocio de Asignación de Servicios sobre este CRM.

## 3. Documentación del Cotizador AR (reservada para Fase 2)
- **`reglas_diseno/REGLAS_NEGOCIO.md`**: Documenta reglas en borrador del **Cotizador AR**. Queda reservada para Fase 2 y **no** sustituye a las reglas `CRM-01` a `CRM-13` ni debe tomarse como especificación del CRM actual.

## 4. Propuestas de arquitectura futura
- **`reglas_diseno/README.md`**: Propuestas de arquitectura futura y referencias a documentos externos no presentes en este repositorio. No representa el estado actual implementado ni una autorización de cambio de stack.
- **`reglas_diseno/07_PLAN_DE_CONSTRUCCION.md`**: Plan de construcción y evolución técnica propuesta.
- **`reglas_diseno/08_REPOS_Y_FUENTES.md`**: Referencia de repositorios y fuentes históricas.

## 5. Auditorías, historial y decisiones pendientes
- **`reglas_diseno/CRM_Asia_Robotica_Contexto_Maestro_Auditoria_y_Evolucion.md` (Secciones 1–25 y Anexo B)**: Contexto maestro de auditoría, inventario de los 17 hallazgos reconciliados (`TEC-*`, `FUN-*`, `UX-*`, `MAD-*`, `REV-001`) y decisiones pendientes de Gerencia, Ventas, Mercadotecnia y Sistemas.
- **`reglas_diseno/Informe-CRM-Asia-Robotica-Microsprints-01-08.md`**: Bitácora histórica de evolución de los microsprints 01 a 08.1.

## Regla de precedencia
1. Ante cualquier duda funcional sobre el CRM actual, prevalecen las reglas **`CRM-01` a `CRM-13`** del Anexo A del documento maestro.
2. Ante dudas de interfaz, se consulta `DESIGN_SYSTEM.md` sin alterar las reglas funcionales del CRM.
3. No se deben ejecutar propuestas de arquitectura futura ni reglas del Cotizador AR sin autorización explícita.

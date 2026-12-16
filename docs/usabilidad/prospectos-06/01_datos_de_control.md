# Prospectos 06 · Datos de control (ficticios)

Celulares deterministas: el registro en la posición *i* (base 1) de cualquier escenario generado recibe `+52 4425` + *i* a seis dígitos (p. ej. `442 500 0001`). No consumen la secuencia aleatoria, así que los controles previos no cambian.

| Control | Valor |
| --- | --- |
| Original | Laura `555 550 0101`, Jorge `…0102`, Patricia `…0103`, Miguel `…0104` |
| Celular compartido (histórico) | Carlos Treviño Salas y Carlos Trevino Salas: `442 999 0001` |
| Marianas homónimas | Celulares distintos (derivados de su posición) |
| Sin empresa | Posición 8 de los escenarios de 25 o más |
| Sin celular histórico | Posición 11 de los escenarios de 25 o más |
| Número libre para altas | `442 999 0099` |

## Pasos sugeridos
1. Cartera individual (250) → Nuevo prospecto: `442 999 0099`, nombre y apellido → guardar (251 registros).
2. Repetir con `4429990099`, `+52 442 999 0099` y `(442) 999-0099`: debe avisar del duplicado.
3. Buscar `442 999` y `Treviño`; buscar un número completo libre y pulsar Nuevo prospecto (se precarga).
4. En la ficha: Compartir o reasignar (reasignar exige motivo y confirmación).

## Decisiones pendientes con Ventas
Mínimos del alta incompleta; si un celular compartido es legítimo; formatos internacionales; reglas territoriales; permisos para reasignar; transferencia de tareas al reasignar (hoy no se transfieren).

Pruebas de lógica: `node scripts/test-m06.mjs`.

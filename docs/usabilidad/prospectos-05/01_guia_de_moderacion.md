# Guía de moderación · Prospectos 05 (solo moderador)

Pregunta del piloto: ¿puede un vendedor reconocer qué requiere atención hoy, distinguir dos personas con el mismo nombre, dejar constancia de una llamada, programar el siguiente contacto y retomar su cartera sin ayuda ni pérdida de contexto?

Todo es ficticio y se borra al recargar. No se contacta a nadie real. Este documento no se muestra al participante.

## Muestra y duración

- Tres sesiones individuales: V01 y V02 vendedores experimentados, V03 incorporación reciente.
- Opcional: una sesión de gerencia y una de marketing (responsable, procedencia, continuidad). Se reportan aparte.
- 25–30 minutos por sesión. Códigos V01–V03; sin nombres, sin datos de clientes y sin grabación por defecto.

## Preparación (ensayo interno aparte, nunca como sesión real)

1. Mismo navegador, versión y tamaño de pantalla por ronda. Anótalos en la CSV (columna `dispositivo`) y registra diferencias.
2. Inicia con `npm run dev` (o `npm run build` y `npm run preview`) y abre la URL. Recarga entre personas para restablecer la demo.
3. Familiarización libre de dos minutos con el escenario **Demostración (25)**.
4. Antes de la primera tarea, genera **Cartera individual (250)** desde «Escenario de prueba» y cierra el panel.
5. En privado, comprueba con la hora local de la sesión los casos de control (T1: Carlos R. + empresas «Muestra AR04»; el panel de escenario muestra los casos). Después vuelve a una lista limpia (sin búsqueda ni filtros, página 1, ficha cerrada). Evita sesiones que crucen medianoche.
6. Si los datos no permiten una tarea, corrige la preparación y registra la incidencia (columna `rescate_previo`) sin penalizar al participante.

## Apertura sugerida

«Estamos evaluando la herramienta. Puedes detenerte cuando quieras. Todo lo que ves es ficticio y se borra al recargar. Usa únicamente los datos del ejercicio. Cuéntame qué esperas que pase mientras trabajas. ¿Estás de acuerdo en que tome notas anónimas?»

## Conducción

- Entrega una tarjeta (archivo `02_tarjetas_participante.md`) por vez. No señales controles, no anticipes nombres de filtros, no demuestres el flujo.
- Cronometra desde el final de la lectura hasta que la persona declare haber terminado o abandone.
- A los 30 s sin progreso pregunta: «¿Qué estás buscando?» (pregunta neutral, no cuenta como pista).
- Si sigue bloqueada, ofrece una pista mínima, regístrala (`pista_recibida`, `peticion_ayuda`) y deja continuar.
- A los 3 minutos cierra la tarea y prepara el punto de partida de la siguiente.
- Si una tarea previa falla, evalúa las siguientes por separado (estado inicial limpio).
- Tras cada tarea: «Del 1 al 7, donde 1 es muy difícil y 7 muy fácil, ¿qué tan fácil fue?».
- Cierre: ¿qué le dio confianza al guardar?, ¿qué le costó distinguir?, ¿qué le hizo perder tiempo?, ¿qué cambiaría primero? Satisfacción general 1–5.
- Si queda tiempo, repite la programación con otra persona ficticia y registra aparte si necesitó menos ayuda.

## Clave privada por tarea

| Tarea | Resultado esperado |
| --- | --- |
| T1 | Adriana Leyva Montes. Distingue la llamada vencida sobre la propuesta de confirmar visita y enviar ficha técnica hoy. Quedó en revisar la propuesta con su equipo. Valida fechas antes de empezar. |
| T2 | Identifica empresa (Sistemas de Empaque del Bajío) y la distingue de Logística Integral Querétaro. Ana P. y LinkedIn corroboran. Registrar si olvida quitar criterios previos. |
| T3 | Una sola interacción de llamada en la ficha correcta, visible al volver a abrir. Observar qué señal de guardado reconoce. |
| T4 | Tarea nueva a la fecha local de mañana a las 10:00. Conserva la nota y los compromisos previos. Verificar la tarea específica aunque otra sea anterior. |
| T5 | Contrastar con el estado observado antes de abrir la ficha. Verificar que la otra Mariana no recibió nota ni tarea. |
| T6 (opcional) | Con 10 000: el moderador cambia el escenario tras verificar T1–T5 y avisar del reinicio. Observar búsqueda global y tolerancia a acentos. Excluir de la tasa principal. |

## Verificación por identificador (T3–T5)

Tras T3 y T4 abre ambas Marianas desde la búsqueda «Mariana Cortés». Confirma que solo la de Sistemas de Empaque del Bajío tiene la nueva llamada y tarea; la de Logística Integral Querétaro queda intacta.

## Clasificación

`exito_autonomo`, `exito_con_ayuda`, `fallo` o `sin_evaluar`. Una pregunta neutral sin indicaciones no es pista.

## Detener el ejercicio

Si aparece pérdida de datos, cruce de personas, acción inaccesible, conteo incorrecto o bloqueo reproducible: detén, documenta el caso (severidad crítica), corrige y vuelve a probar antes de seguir.

## Criterio interno propuesto para decidir el 06

Al menos 2 de 3 vendedores completan T1–T5 sin ayuda, los tres guardan en la persona correcta y no quedan fallos críticos. Si una misma barrera frena a dos personas, corrígela y repite la tarea antes de extender el patrón. Reporta cantidades por tarea, mediana de tiempos de éxitos autónomos con su n y casos individuales. No generalices a la empresa con esta muestra.

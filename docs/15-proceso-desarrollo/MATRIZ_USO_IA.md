# Matriz de utilización de inteligencia artificial

No afirma que una herramienta haya desarrollado sola la aplicación. No hay porcentajes de contribución. Los datos coinciden con [MATRIZ_USO_IA.csv](MATRIZ_USO_IA.csv).

## Planificación de fases

- **Herramienta:** ChatGPT
- **Finalidad:** Ordenar el trabajo antes de editar
- **Entrada:** Contexto de la tesis y restricciones
- **Procesamiento:** El investigador elaboró prompts. El repositorio no guarda la conversación original
- **Salida:** Prompts y criterios de cierre
- **Intervención humana:** El investigador acepta o recorta el alcance
- **Verificación:** Se contrasta con el código y los commits
- **Riesgo:** Seguir una propuesta no verificada
- **Limitación:** No queda el prompt original en Git
- **Evidencia:** ESTADO_PROYECTO.md

## Orientación arquitectónica

- **Herramienta:** ChatGPT
- **Finalidad:** Proponer el flujo de la aplicación
- **Entrada:** Problema y restricciones de presupuesto
- **Procesamiento:** Conversación externa al repositorio
- **Salida:** ADR y documentos de arquitectura
- **Intervención humana:** El investigador eligió Supabase y el plan gratuito
- **Verificación:** ADR-001 y ADR-002
- **Riesgo:** Confundir propuesta con decisión
- **Limitación:** No hay transcripción archivada
- **Evidencia:** docs/10-decisiones/

## Apoyo documental y de investigación

- **Herramienta:** ChatGPT
- **Finalidad:** Organizar la lectura para la tesis
- **Entrada:** Documentos del repositorio
- **Procesamiento:** Síntesis remitida a los archivos
- **Salida:** Índice y paquete técnico
- **Intervención humana:** El investigador valida qué puede entrar a la tesis
- **Verificación:** Enlaces a archivos reales
- **Riesgo:** Inventar resultados
- **Limitación:** Los 40 artículos no están disponibles
- **Evidencia:** docs/09-investigacion/

## Edición de código y documentos

- **Herramienta:** Cursor
- **Finalidad:** Aplicar cambios en archivos
- **Entrada:** Prompts y estado del repositorio
- **Procesamiento:** Lectura, edición y comandos locales
- **Salida:** Commits en develop
- **Intervención humana:** El investigador revisa y autoriza fusión y despliegue
- **Verificación:** git log y pruebas
- **Riesgo:** Un cambio no revisado
- **Limitación:** Git no separa líneas humanas y asistidas
- **Evidencia:** Commits de v1.0.0

## Depuración y pruebas

- **Herramienta:** Cursor
- **Finalidad:** Corregir fallos observados
- **Entrada:** Salida de Vitest, Playwright y SQL
- **Procesamiento:** Ejecución de npm run check y consultas
- **Salida:** Pruebas en verde y correcciones
- **Intervención humana:** El investigador exige el resultado literal
- **Verificación:** EV-021 y EV-026
- **Riesgo:** Ocultar un fallo
- **Limitación:** CI omite tres E2E
- **Evidencia:** frontend/tests/, tests/e2e/

## Gestión de Git

- **Herramienta:** Cursor
- **Finalidad:** Commits, etiqueta y documentación
- **Entrada:** Estado verificado del remoto
- **Procesamiento:** git status, fetch, tag y push de develop
- **Salida:** v1.0.0 y commits documentales
- **Intervención humana:** El investigador fusionó los pull requests
- **Verificación:** La etiqueta apunta a 0bf604d
- **Riesgo:** Mover la etiqueta
- **Limitación:** No hubo force push
- **Evidencia:** EV-027

## Asistente comercial

- **Herramienta:** Gemini
- **Finalidad:** Responder consultas de catálogo
- **Entrada:** Mensaje del cliente y herramientas
- **Procesamiento:** generateContent con function calling
- **Salida:** Texto y tool calls
- **Intervención humana:** La persona puede pedir handoff
- **Verificación:** EV-015
- **Riesgo:** Alucinación de precio o existencia
- **Limitación:** El plan gratuito no es ilimitado
- **Evidencia:** shared/src/ai/

## Tool Calling

- **Herramienta:** Gemini
- **Finalidad:** Consultar datos antes de afirmar
- **Entrada:** Catálogo y conocimiento
- **Procesamiento:** Hasta tres rondas de herramientas
- **Salida:** Productos, precios y conocimiento
- **Intervención humana:** Las operaciones que cambian estado exigen confirmación
- **Verificación:** EV-008
- **Riesgo:** Elegir una presentación distinta
- **Limitación:** La existencia desconocida no siempre se explica
- **Evidencia:** shared/src/ai/tools.ts

## Copiloto

- **Herramienta:** Gemini
- **Finalidad:** Sugerir una respuesta privada
- **Entrada:** Conversación y herramientas de empleado
- **Procesamiento:** seller_copilot guarda sugerencia
- **Salida:** copilot_suggestions
- **Intervención humana:** El empleado decide si la usa
- **Verificación:** EV-008
- **Riesgo:** Publicarla por error
- **Limitación:** No sustituye la atención humana
- **Evidencia:** Bandeja /equipo/bandeja

## Marketing

- **Herramienta:** Gemini
- **Finalidad:** Proponer un texto comercial
- **Entrada:** Producto y políticas
- **Procesamiento:** marketing y revisión del borrador
- **Salida:** Borrador pendiente de aprobación
- **Intervención humana:** Una persona aprueba y publica fuera del sistema
- **Verificación:** EV-018
- **Riesgo:** Afirmación de salud no confirmada
- **Limitación:** No hay publicación automática
- **Evidencia:** Contenido y calendario

## Consulta administrativa

- **Herramienta:** Gemini
- **Finalidad:** Leer indicadores ya calculados
- **Entrada:** commercial_snapshot
- **Procesamiento:** El agregado excluye fixtures por defecto
- **Salida:** Respuesta con cifras del sistema
- **Intervención humana:** El administrador interpreta las cifras
- **Verificación:** EV-014
- **Riesgo:** Confundir fixtures con ventas
- **Limitación:** S/ 0.00 no prueba ausencia de ventas reales
- **Evidencia:** Consulta /admin/consulta

## Decisiones de producto

- **Herramienta:** Investigador
- **Finalidad:** Aceptar alcance, costos y publicación
- **Entrada:** Propuestas de las herramientas
- **Procesamiento:** Revisión humana
- **Salida:** v1.0.0 publicada
- **Intervención humana:** Es la decisión final
- **Verificación:** Confirmaciones del propietario
- **Riesgo:** Delegar una decisión no registrada
- **Limitación:** No hay porcentajes de contribución
- **Evidencia:** EV-013, EV-024, EV-027

## Corrección de disponibilidad

- **Herramienta:** Gemini
- **Finalidad:** Redactar la respuesta comercial
- **Entrada:** Precio devuelto por una herramienta
- **Procesamiento:** El modelo puede omitir que la existencia es desconocida
- **Salida:** Texto con precio
- **Intervención humana:** El investigador exige que el servidor lo aclare
- **Verificación:** Prueba unitaria y una consulta fixture posterior al redespliegue
- **Riesgo:** Afirmar stock inexistente
- **Limitación:** Si el modelo ya dice que la existencia no está confirmada, el servidor no repite la frase preparada. La consulta del 2026-12-03 siguió esa regla
- **Evidencia:** EV-015, EV-037, EV-043, EV-044

## Cierre de v1.0.1

- **Herramienta:** GitHub, Vercel y SonarQube Cloud
- **Finalidad:** Congelar la versión evaluable
- **Entrada:** Fusión manual del Pull Request #3
- **Procesamiento:** Verificación del commit desplegado y de la calidad de `main`
- **Salida:** Etiqueta `v1.0.1`
- **Intervención humana:** El investigador fusionó y autorizó la etiqueta
- **Verificación:** Catálogo público, Actions 47227398147 y Quality Gate OK
- **Riesgo:** Tomar la cobertura nueva como cobertura global
- **Limitación:** La cobertura global de `825b56c` es 83.8 %. La nueva es 95.6 %
- **Evidencia:** EV-046
- **Control:** `v1.0.0` permanece en `0bf604d`
- **Control:** `discloseUnknownAvailability` añade el aviso si el resultado trae `unknown` y el texto no lo dice

## Auditoría y corrección posterior

- **Herramienta:** Cursor
- **Finalidad:** Comprobar y corregir sin ampliar el alcance
- **Entrada:** Informes de auditoría
- **Procesamiento:** Edición local y pruebas
- **Salida:** Migración, pruebas y documentación
- **Intervención humana:** El investigador autoriza producción por separado
- **Verificación:** EV-033 a EV-040
- **Riesgo:** Presentar la corrección local como publicada
- **Limitación:** Los informes de auditoría están fuera de Git
- **Evidencia:** EV-033, EV-035

## Preflight del navegador

- **Herramienta:** Navegador y función `assistant`
- **Finalidad:** Llegar a Gemini desde la aplicación publicada
- **Entrada:** OPTIONS cross-origin con Authorization, apikey y content-type
- **Procesamiento:** La versión 16 respondió 405 antes del POST
- **Salida:** Mensaje del cliente persistido y ninguna respuesta
- **Intervención humana:** El investigador autoriza el redespliegue por separado
- **Verificación:** Logs del 2026-12-04 y pruebas locales de CP-022
- **Riesgo:** Abrir el modelo a cualquier cuenta o subir la cuota
- **Limitación:** `AI_ACCESS_MODE` no se configuró en el proyecto remoto. El límite horario sigue en 40
- **Evidencia:** EV-047

## Publicación de v1.0.2

- **Herramienta:** Navegador, Vercel y SonarQube Cloud
- **Finalidad:** Comprobar el chatbot publicado y congelar la etiqueta
- **Entrada:** Dominio público y cuentas fixture
- **Procesamiento:** Consulta de proteínas, handoff y devolución a la IA
- **Salida:** Etiqueta `v1.0.2`
- **Intervención humana:** El investigador fusionó el Pull Request #4
- **Verificación:** Actions 49173893562 y Quality Gate OK
- **Riesgo:** Tomar la cobertura nueva como cobertura global
- **Limitación:** La cobertura global es 83.6 %. La nueva es 83.4 %. El secreto de correos no se modificó
- **Evidencia:** EV-049

## Publicación de v1.0.3

- **Herramienta:** Navegador, Vercel y SonarQube Cloud
- **Finalidad:** Comprobar las correcciones publicadas y congelar la etiqueta
- **Entrada:** Dominio público y cuentas fixture
- **Procesamiento:** Mensaje durante atención humana y una consulta de creatina de 300 g
- **Salida:** Etiqueta `v1.0.3`
- **Intervención humana:** El investigador fusionó el Pull Request #5
- **Verificación:** Actions 49193944817 y Quality Gate OK del commit `4343bf3`
- **Riesgo:** Tomar la cobertura nueva de 95.9 % como cobertura global
- **Limitación:** La cobertura global es 83.8 %. La sesión personal del propietario no se inició
- **Evidencia:** EV-050

# Guía de demostración para la sustentación

Recorrido de la aplicación publicada en https://nutriland-ai.vercel.app/, etiqueta `v1.0.0`, commit `0bf604d8cd790ea8e4e68e0c874192d4cac8a766`. Si un paso depende de una corrección que todavía no está en producción, la guía lo dice y ofrece la evidencia ya registrada.

## Recorrido

1. **Empresa.** Nutriland Sport, Huancayo. Los datos institucionales usados por el sistema están en `docs/13-base-conocimiento/INFORMACION_EMPRESA.md`.
2. **Problema.** La tienda publica catálogo y precios, pero la existencia importada no está contada y la atención mezcla consulta automática con una persona. El problema no se presenta como un resultado académico.
3. **Arquitectura.** El navegador consulta Supabase con la clave pública. La función `assistant` es la única que llama a Gemini. Diagramas en `docs/03-arquitectura/DIAGRAMAS.md`.
4. **Catálogo.** Abrir `/catalogo`. En la auditoría del 2026-12-03 la portada pública seguía anunciando 237 productos.
5. **Filtros.** Desde el 2026-12-03, categoría y marca cargan en https://nutriland-ai.vercel.app/catalogo. La verificación vio 11 categorías, 34 marcas, 86 productos en Proteínas, 8 de la marca Cbum, 7 al combinarlas y 1 al buscar «chocolate» dentro de esa combinación. El restablecimiento volvió a 237 productos. El 401 anterior queda como antecedente en EV-034.
6. **Consulta mediante Gemini.** Usar una cuenta de prueba ya autorizada, no un cliente de la empresa. Preguntar el precio de la creatina de 300 g. No inventar una respuesta si el proveedor no contesta.
7. **Tool Calling.** La respuesta válida usa herramientas como `search_products`. La lista está en `docs/11-api/HERRAMIENTAS_AGENTE.md`.
8. **RAG textual.** La búsqueda es `search_knowledge_text`. EV-016 recuperó el dato de Jr. Ayacucho 322, Huancayo. No hay embeddings en uso.
9. **Handoff solicitado.** El cliente pide una persona. No crear una conversación nueva en producción durante la sustentación si no hay autorización. EV-017 ya recorrió solicitud, asignación, bloqueo y resolución con procedencia `test`.
10. **Recepción por el vendedor.** La bandeja está en `/equipo/bandeja`. Sin sesión de empleado, la ruta redirige a iniciar sesión.
11. **Copiloto.** La sugerencia queda en `copilot_suggestions` y el cliente no la lee. EV-008 y EV-017 lo comprobaron.
12. **Resolución.** El vendedor resuelve y el control puede volver a la IA. Durante `HUMAN_ACTIVE` la respuesta autónoma al cliente queda bloqueada.
13. **Marketing.** `/admin/contenido` genera un borrador. La publicación en la red es manual. EV-018 no se repitió en la auditoría porque exige la sesión humana.
14. **Supervisión.** `/admin/supervision` filtra eventos. Los de prueba llevan origen `test` y no son una muestra.
15. **Evidencias.** `docs/08-evidencias/REGISTRO_EVIDENCIAS.md`, de EV-001 en adelante.
16. **SonarQube.** El análisis aprobado es el de `0bf604d`, 2026-11-30T19:53:30Z, Quality Gate OK. No hay un análisis de la corrección local.
17. **Limitaciones.** Existencia no registrada, sin embeddings, sin publicación automática, literatura de 40 artículos ausente, capturas autenticadas pendientes y filtros públicos sin corregir en el servidor hasta aplicar la migración.

## Si Gemini o la red no responden

Usar evidencias ya guardadas, sin redactar una respuesta y presentarla como salida del modelo:

- Catálogo y precio de 300 g: EV-011 y las capturas de `docs/14-diseno-ux-ui/capturas-implementacion/`.
- Tool Calling y existencia no citada por el modelo: EV-015.
- RAG textual: EV-016.
- Handoff: EV-017.
- Quality Gate: EV-025.
- Panel con «Límites vigentes»: EV-024.

Esas evidencias tienen fecha 2026-11-30. Se presentan como registros de esa fecha, no como una ejecución hecha en la sustentación.

# Capítulo 12: Proyecto Final 2 — OmniStudio: Suite multimodal de creación de contenidos

## Descripción general del proyecto
OmniStudio es un espacio de trabajo de alto rendimiento para la creación y publicación de contenidos que transforma ideas en campañas multimodales enriquecidas mediante agentes de IA coordinados de Gemini.

---

## Arquitectura y flujos de trabajo
1. **Canal editorial multiagente**:
   - **Agente Estratega**: Analiza la audiencia objetivo y genera esquemas de contenido.
   - **Agente Redactor**: Redacta artículos extensos, textos para redes sociales y boletines informativos por correo electrónico.
   - **Agente Director de Arte Visual**: Formula prompts para imágenes, analiza recursos de marca subidos y sugiere disposiciones visuales.
   - **Agente Crítico de Calidad**: Evalúa el tono de marca, el cumplimiento de SEO y la legibilidad.
2. **Editor avanzado y vista previa en vivo en Angular**: Renderizado de markdown en tiempo real, resaltado de sintaxis y capacidades de exportación (HTML, Markdown, JSON).
3. **Biblioteca de recursos multimodales**: Almacena, inspecciona y genera leyendas para recursos visuales utilizando Gemini Vision.

# Capítulo 11: Proyecto Final 1 — SmartDesk: Mesa de soporte y operaciones autónoma

## Descripción general del proyecto
SmartDesk es un portal de soporte y operaciones de TI agéntico de nivel empresarial construido íntegramente con Angular moderno y modelos Google Gemini.

---

## Capacidades principales
1. **Triaje inteligente de tickets**: Clasifica automáticamente las incidencias entrantes de los usuarios, evalúa la urgencia (P1 a P4) y extrae metadatos estructurados.
2. **Búsqueda autónoma de políticas (RAG)**: Consulta las políticas corporativas de reembolsos, SLA y seguridad para redactar pasos de resolución conformes a las normativas.
3. **Ejecución de acciones mediante herramientas**:
   - `lookupCustomerAccount`: Recupera el estado de la cuenta y el historial de facturación.
   - `processRefund`: Inicia flujos de trabajo de reembolso con aprobación de un supervisor humano.
   - `escalateToEngineer`: Crea incidencias en JIRA / GitHub para fallos y errores de software.
4. **Flujo de actividad en vivo y revisión con intervención humana**: Actualizaciones en tiempo real mediante signals que muestran el razonamiento del agente, las herramientas invocadas y los registros de ejecución.

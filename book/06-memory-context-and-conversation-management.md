# Capítulo 6: Gestión de memoria, contexto y conversaciones

## Requisitos técnicos
- Signal Stores / Servicios de Angular 19+
- Almacenamiento del navegador (IndexedDB / LocalStorage)

---

## 6.1 Memoria de trabajo a corto plazo vs. Memoria agéntica a largo plazo

1. **Memoria de trabajo a corto plazo**: La ventana activa de tokens que contiene los turnos recientes de conversación y los resultados temporales de invocación de herramientas.
2. **Memoria episódica a largo plazo**: Historial persistente almacenado en IndexedDB o Firestore, indexado por ID de sesión y etiquetado con los temas de la conversación.
3. **Memoria semántica**: Embeddings de conocimiento recuperados mediante RAG cuando resultan pertinentes.

---

## 6.2 Compactación de ventana de contexto y ventanas deslizantes

A medida que las conversaciones se expanden, los límites de tokens y los costes de API se incrementan. Implementamos una estrategia de compactación automatizada:

```typescript
export function compactHistory(messages: ChatMessage[], maxTurns = 10): ChatMessage[] {
  if (messages.length <= maxTurns) return messages;
  const recent = messages.slice(-maxTurns);
  const systemSummary: ChatMessage = {
    id: 'summary',
    role: 'system',
    content: `[Resumen de conversación previa]: El usuario discutió previamente artículos de facturas y solicitó actualizaciones en las métricas del panel de control.`,
    timestamp: new Date()
  };
  return [systemSummary, ...recent];
}
```

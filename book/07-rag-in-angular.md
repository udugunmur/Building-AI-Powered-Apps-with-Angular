# Capítulo 7: Generación Aumentada por Recuperación (RAG) en Angular

## Requisitos técnicos
- API de Embeddings de Google GenAI (`text-embedding-004`)
- Cálculo de similitud vectorial (Similitud coseno en TypeScript)
- Utilidades de fragmentación (chunking) e indexación del lado del cliente

---

## 7.1 Arquitectura de RAG del lado del cliente

```
[Documentos de Conocimiento]
         │
         ▼ (Fragmentación / Chunking)
[Fragmentos de Texto: 250-500 tokens]
         │
         ▼ (Embeddings: text-embedding-004)
[Índice Vectorial en Memoria / IndexedDB]
         │
Consulta del Usuario ──> [Embedding de Consulta] ──> [Búsqueda por Similitud Coseno] ──> [Top K Fragmentos]
                                                                                               │
                                                                                               ▼
                                                       [Modelo Gemini con Contexto Fundamentado]
                                                                                               │
                                                                                               ▼
                                                                                   [Respuesta Fundamentada]
```

---

## 7.2 Embeddings vectoriales y búsqueda por similitud en el navegador

```typescript
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
```

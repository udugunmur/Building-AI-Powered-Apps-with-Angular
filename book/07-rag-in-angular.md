# Chapter 7: Retrieval-Augmented Generation (RAG) in Angular

## Technical Requirements
- Google GenAI Embedding API (`text-embedding-004`)
- Vector Similarity Math (Cosine similarity in TypeScript)
- Client-side chunking and indexing utilities

---

## 7.1 Architecture of Client-Side RAG

```
[Knowledge Documents]
        │
        ▼ (Chunking)
[Text Chunks: 250-500 tokens]
        │
        ▼ (Embeddings: text-embedding-004)
[Vector Index in Memory / IndexedDB]
        │
User Query ──> [Query Embedding] ──> [Cosine Similarity Search] ──> [Top K Chunks]
                                                                         │
                                                                         ▼
                                     [Gemini Model with Grounding Context]
                                                                         │
                                                                         ▼
                                                                  [Grounded Answer]
```

---

## 7.2 In-Browser Vector Embeddings & Similarity Search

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

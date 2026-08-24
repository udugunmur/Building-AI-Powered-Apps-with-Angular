# Chapter 6: Memory, Context & Conversation Management

## Technical Requirements
- Angular 19+ Signal Stores / Services
- Browser Storage (IndexedDB / LocalStorage)

---

## 6.1 Short-Term vs Long-Term Agentic Memory

1. **Short-Term Working Memory**: The active token window containing recent turns of conversation and temporary tool invocation results.
2. **Episodic Long-Term Memory**: Persistent history stored in IndexedDB or Firestore, indexed by session ID and tagged with conversation topics.
3. **Semantic Memory**: Knowledge embeddings retrieved via RAG when relevant.

---

## 6.2 Context Window Compaction & Sliding Windows

As conversations expand, token limits and API costs increase. We implement an automated compaction strategy:

```typescript
export function compactHistory(messages: ChatMessage[], maxTurns = 10): ChatMessage[] {
  if (messages.length <= maxTurns) return messages;
  const recent = messages.slice(-maxTurns);
  const systemSummary: ChatMessage = {
    id: 'summary',
    role: 'system',
    content: `[Previous conversation summary]: User previously discussed invoice items and requested dashboard metric updates.`,
    timestamp: new Date()
  };
  return [systemSummary, ...recent];
}
```

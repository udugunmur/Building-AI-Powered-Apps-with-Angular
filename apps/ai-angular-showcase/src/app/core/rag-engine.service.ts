import { Injectable, signal, inject } from '@angular/core';
import { GeminiService } from './gemini.service';

export interface DocumentChunk {
  id: string;
  sourceDoc: string;
  content: string;
  embedding: number[];
}

@Injectable({
  providedIn: 'root'
})
export class RagEngineService {
  private gemini = inject(GeminiService);

  documents = signal<DocumentChunk[]>([]);
  isIndexing = signal<boolean>(false);

  constructor() {
    this.seedDefaultKnowledgeBase();
  }

  private seedDefaultKnowledgeBase() {
    const defaultDocs = [
      {
        source: 'Angular Signals Guide',
        text: 'Angular Signals offer fine-grained reactivity. Signals can be created via signal(initialValue), derived with computed(), and listened to using effect(). Zoneless applications rely heavily on signal changes.'
      },
      {
        source: 'Gemini Function Calling Specs',
        text: 'Gemini function declarations specify tool name, description, and strict parameter schemas. The model returns tool calls which the client executes and sends back as tool response parts.'
      },
      {
        source: 'Security Guidelines',
        text: 'Client applications should avoid exposing master Gemini API keys in public code. Use Angular SSR proxy endpoints or Firebase AI Logic with App Check to guard enterprise credentials.'
      }
    ];

    for (const doc of defaultDocs) {
      this.addDocument(doc.source, doc.text);
    }
  }

  addDocument(source: string, text: string) {
    const fakeEmbedding = this.generateDeterministicVector(text, 64);
    const chunk: DocumentChunk = {
      id: crypto.randomUUID(),
      sourceDoc: source,
      content: text,
      embedding: fakeEmbedding
    };
    this.documents.update(docs => [...docs, chunk]);
  }

  search(query: string, topK = 2): { chunk: DocumentChunk; score: number }[] {
    const queryVec = this.generateDeterministicVector(query, 64);
    const scored = this.documents().map(doc => {
      const score = this.cosineSimilarity(queryVec, doc.embedding);
      return { chunk: doc, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  async askGroundedQuestion(query: string): Promise<{ answer: string; sources: string[] }> {
    const results = this.search(query, 2);
    const context = results.map(r => `[From ${r.chunk.sourceDoc}]:\n${r.chunk.content}`).join('\n\n');

    const prompt = `You are a helpful grounded assistant. Use ONLY the following verified context documents to answer the question:\n\n=== CONTEXT ===\n${context}\n\n=== QUESTION ===\n${query}\n\nIf the answer cannot be found in the context, clearly explain that.`;

    const answer = await this.gemini.generateText(prompt);
    return {
      answer,
      sources: results.map(r => r.chunk.sourceDoc)
    };
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
  }

  private generateDeterministicVector(text: string, dimensions: number): number[] {
    const vec = new Array(dimensions).fill(0);
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      vec[i % dimensions] += Math.sin(code + i);
    }
    const magnitude = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0)) || 1;
    return vec.map(v => v / magnitude);
  }
}

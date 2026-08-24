import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RagEngineService, DocumentChunk } from '../../core/rag-engine.service';

@Component({
  selector: 'app-client-rag',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-info">Chapter 7</span>
          <h2>Client-Side Semantic RAG & In-Browser Embeddings</h2>
        </div>
      </div>

      <div class="rag-grid">
        <!-- Knowledge Base Panel -->
        <div class="panel">
          <div class="panel-head">
            <h3>1. Active Knowledge Base ({{ rag.documents().length }} docs)</h3>
          </div>

          <div class="add-doc-box">
            <input type="text" [(ngModel)]="newDocSource" placeholder="Doc Title (e.g. Deployment SLA)" />
            <textarea [(ngModel)]="newDocText" rows="3" placeholder="Paste knowledge text content to vectorize..."></textarea>
            <button (click)="addDoc()" [disabled]="!newDocText.trim()" class="btn-add">+ Index Document</button>
          </div>

          <div class="doc-list">
            @for (doc of rag.documents(); track doc.id) {
              <div class="doc-card">
                <strong>📄 {{ doc.sourceDoc }}</strong>
                <p>{{ doc.content }}</p>
              </div>
            }
          </div>
        </div>

        <!-- Semantic Search & Q&A -->
        <div class="panel">
          <h3>2. Grounded Semantic Q&A</h3>
          <p class="desc">Ask questions that require grounding in the active knowledge base:</p>

          <div class="qa-box">
            <input type="text" [(ngModel)]="query" placeholder="e.g. How does Gemini function calling work?" />
            <button (click)="ask()" [disabled]="isAsking() || !query.trim()" class="btn-ask">
              {{ isAsking() ? 'Searching Vectors & Synthesizing...' : 'Ask Grounded Assistant' }}
            </button>
          </div>

          @if (groundedAnswer()) {
            <div class="answer-card">
              <h4>Verified Grounded Answer:</h4>
              <p>{{ groundedAnswer() }}</p>
              
              <div class="sources-tag">
                <span>Sources used: <strong>{{ sources().join(', ') }}</strong></span>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .rag-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .panel {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .panel h3 { font-size: 1.1rem; color: #fff; }
    .desc { font-size: 0.85rem; color: var(--text-muted); }
    .add-doc-box { display: flex; flex-direction: column; gap: 8px; background: var(--bg-input); padding: 12px; border-radius: 8px; }
    .btn-add { background: var(--accent); color: #0b0f19; font-weight: 700; padding: 8px; border-radius: 6px; }
    .doc-list { display: flex; flex-direction: column; gap: 10px; max-height: 280px; overflow-y: auto; }
    .doc-card { background: var(--bg-input); border-left: 3px solid var(--accent); padding: 10px; border-radius: 6px; font-size: 0.85rem; }
    .doc-card strong { color: #fff; display: block; margin-bottom: 4px; }
    .doc-card p { color: var(--text-muted); }
    .qa-box { display: flex; flex-direction: column; gap: 10px; }
    .btn-ask { background: #4f46e5; color: #fff; font-weight: 700; padding: 12px; border-radius: 8px; }
    .answer-card { background: var(--bg-input); border: 1px solid var(--border); padding: 16px; border-radius: 8px; }
    .answer-card h4 { color: #22d3ee; margin-bottom: 8px; font-size: 0.95rem; }
    .sources-tag { margin-top: 12px; font-size: 0.8rem; color: var(--text-muted); }
    .sources-tag strong { color: #fff; }
    @media (max-width: 860px) { .rag-grid { grid-template-columns: 1fr; } }
  `]
})
export class ClientRagComponent {
  rag = inject(RagEngineService);

  newDocSource = '';
  newDocText = '';
  query = 'How does Angular Signals reactivity work with Gemini function calling?';
  isAsking = signal<boolean>(false);
  groundedAnswer = signal<string>('');
  sources = signal<string[]>([]);

  addDoc() {
    if (!this.newDocText.trim()) return;
    this.rag.addDocument(this.newDocSource || 'Custom Document', this.newDocText);
    this.newDocSource = '';
    this.newDocText = '';
  }

  async ask() {
    if (!this.query.trim() || this.isAsking()) return;
    this.isAsking.set(true);

    try {
      const res = await this.rag.askGroundedQuestion(this.query);
      this.groundedAnswer.set(res.answer);
      this.sources.set(res.sources);
    } catch (err: any) {
      this.groundedAnswer.set(`RAG Error: ${err.message}`);
    } finally {
      this.isAsking.set(false);
    }
  }
}

import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../core/gemini.service';

@Component({
  selector: 'app-omnistudio-capstone',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-info">Chapter 12 Capstone</span>
          <h2>OmniStudio: Multimodal AI Content Creation Suite</h2>
        </div>
      </div>

      <div class="omni-grid">
        <!-- Creation Controls -->
        <div class="panel control-panel">
          <h3>1. Campaign Creative Brief</h3>
          <div class="input-group">
            <label>Topic / Product</label>
            <input type="text" [(ngModel)]="topic" placeholder="e.g. Launching Gemini 2.5 for Angular Developers" />
          </div>

          <div class="input-group">
            <label>Content Format</label>
            <select [(ngModel)]="format">
              <option value="technical_blog">Technical Blog Post & Code Samples</option>
              <option value="newsletter">Developer Newsletter Edition</option>
              <option value="social_thread">Engaging Social Launch Thread</option>
            </select>
          </div>

          <div class="input-group">
            <label>Target Audience Tone</label>
            <select [(ngModel)]="tone">
              <option value="expert">Senior Software Architect (Deep Technical)</option>
              <option value="friendly">Accessible & Inspirational</option>
              <option value="enterprise">Enterprise Executive Summary</option>
            </select>
          </div>

          <button (click)="generateCampaign()" [disabled]="isGenerating()" class="btn-generate">
            {{ isGenerating() ? 'Multi-Agent Suite Generating...' : '✨ Generate Multimodal Campaign' }}
          </button>
        </div>

        <!-- Live Content Workspace -->
        <div class="panel workspace-panel">
          <div class="panel-header">
            <h3>2. Live Content Preview & Export</h3>
            <div class="actions">
              <button (click)="copyContent()" class="btn-copy">📋 Copy Markdown</button>
            </div>
          </div>

          @if (generatedContent()) {
            <div class="content-preview">
              <pre>{{ generatedContent() }}</pre>
            </div>
          } @else {
            <div class="empty-workspace">
              Fill in the creative brief and click Generate to produce high-impact multimodal content.
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .omni-grid { display: grid; grid-template-columns: 340px 1fr; gap: 20px; height: calc(100vh - 160px); }
    .panel {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      overflow: hidden;
    }
    .panel h3 { font-size: 1.1rem; color: #fff; }
    .input-group { display: flex; flex-direction: column; gap: 6px; }
    .input-group label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); }
    .btn-generate { background: var(--accent); color: #0b0f19; font-weight: 700; padding: 12px; border-radius: 8px; margin-top: 8px; }
    .panel-header { display: flex; justify-content: space-between; align-items: center; }
    .btn-copy { background: var(--bg-input); border: 1px solid var(--border); color: #d1d5db; padding: 6px 12px; border-radius: 6px; font-size: 0.85rem; }
    .content-preview {
      flex: 1;
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 20px;
      overflow-y: auto;
    }
    .content-preview pre { font-size: 0.9rem; color: #f3f4f6; white-space: pre-wrap; font-family: var(--font-sans); line-height: 1.7; }
    .empty-workspace { margin: auto; color: var(--text-muted); text-align: center; }
    @media (max-width: 860px) { .omni-grid { grid-template-columns: 1fr; } }
  `]
})
export class OmnistudioCapstoneComponent {
  private gemini = inject(GeminiService);

  topic = 'Building AI-Powered Apps with Angular & Gemini 2.5';
  format = 'technical_blog';
  tone = 'expert';
  isGenerating = signal<boolean>(false);
  generatedContent = signal<string>('');

  async generateCampaign() {
    if (!this.topic.trim() || this.isGenerating()) return;
    this.isGenerating.set(true);

    try {
      const prompt = `You are OmniStudio Creative Director. Generate a complete, publication-ready piece of content based on:
Topic: "${this.topic}"
Format: ${this.format}
Tone: ${this.tone}

Include:
- Catchy Headline & Subtitle
- Executive Takeaway Summary
- In-depth Technical Section with code examples
- Multimodal Asset Prompts (for accompanying diagrams & header artwork)
- Call-to-action`;

      const res = await this.gemini.generateText(prompt);
      this.generatedContent.set(res);
    } catch (err: any) {
      this.generatedContent.set(`Generation error: ${err.message}`);
    } finally {
      this.isGenerating.set(false);
    }
  }

  copyContent() {
    if (this.generatedContent()) {
      navigator.clipboard.writeText(this.generatedContent());
      alert('Content copied to clipboard!');
    }
  }
}

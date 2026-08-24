import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../core/gemini.service';

@Component({
  selector: 'app-multimodal-vision',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-info">Chapter 3</span>
          <h2>Multimodal Vision & Document Inspector</h2>
        </div>
      </div>

      <div class="multimodal-grid">
        <!-- Upload Zone -->
        <div class="panel upload-panel">
          <h3>1. Upload or Drop Image / Document</h3>
          <div class="dropzone" (drop)="onDrop($event)" (dragover)="$event.preventDefault()">
            @if (imagePreview()) {
              <img [src]="imagePreview()" alt="Preview" class="preview-img"/>
            } @else {
              <div class="drop-placeholder">
                <span class="icon">🖼️</span>
                <p>Drag and drop an image or click below</p>
              </div>
            }
            <input type="file" (change)="onFileChange($event)" accept="image/*" class="file-input" />
          </div>

          <div class="prompt-section">
            <label>Inspection Prompt</label>
            <input type="text" [(ngModel)]="prompt" placeholder="e.g. Describe this diagram in detail..." />
            <button (click)="inspect()" [disabled]="!imageBase64() || isProcessing()" class="btn-action">
              {{ isProcessing() ? 'Inspecting with Gemini Vision...' : 'Run Vision Inspection' }}
            </button>
          </div>
        </div>

        <!-- Result Zone -->
        <div class="panel result-panel">
          <h3>2. Vision AI Inspection Results</h3>
          @if (result()) {
            <div class="result-card">
              <pre>{{ result() }}</pre>
            </div>
          } @else {
            <div class="empty-result">
              <span>Awaiting visual payload...</span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .page-header h2 {
      font-size: 1.5rem;
      color: #fff;
      margin-top: 4px;
    }
    .multimodal-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .panel {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .panel h3 {
      font-size: 1.1rem;
      color: #fff;
    }
    .dropzone {
      border: 2px dashed var(--border);
      border-radius: var(--radius-md);
      min-height: 220px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      background: var(--bg-input);
      overflow: hidden;
    }
    .drop-placeholder {
      text-align: center;
      color: var(--text-muted);
    }
    .drop-placeholder .icon {
      font-size: 2.5rem;
      display: block;
      margin-bottom: 8px;
    }
    .preview-img {
      max-width: 100%;
      max-height: 260px;
      object-fit: contain;
    }
    .file-input {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      opacity: 0;
      cursor: pointer;
    }
    .prompt-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .prompt-section label {
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .btn-action {
      background: var(--accent);
      color: #0b0f19;
      font-weight: 700;
      padding: 12px;
      border-radius: 8px;
    }
    .btn-action:hover:not(:disabled) {
      filter: brightness(1.1);
    }
    .result-card {
      background: var(--bg-input);
      border: 1px solid var(--border);
      padding: 16px;
      border-radius: 8px;
      flex: 1;
      overflow-y: auto;
    }
    .result-card pre {
      white-space: pre-wrap;
      color: #f3f4f6;
      font-size: 0.9rem;
    }
    .empty-result {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
      border: 1px dashed var(--border);
      border-radius: 8px;
    }
    @media (max-width: 860px) {
      .multimodal-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class MultimodalVisionComponent {
  private gemini = inject(GeminiService);

  imagePreview = signal<string | null>(null);
  imageBase64 = signal<string | null>(null);
  mimeType = signal<string>('image/jpeg');
  prompt = signal<string>('Examine this image and describe the objects, diagram architecture, and text content.');
  isProcessing = signal<boolean>(false);
  result = signal<string>('');

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) this.loadFile(file);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files.length) {
      this.loadFile(event.dataTransfer.files[0]);
    }
  }

  private loadFile(file: File) {
    this.mimeType.set(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      this.imagePreview.set(url);
      this.imageBase64.set(url.split(',')[1]);
    };
    reader.readAsDataURL(file);
  }

  async inspect() {
    if (!this.imageBase64() || this.isProcessing()) return;
    this.isProcessing.set(true);

    try {
      const output = await this.gemini.generateMultimodal(this.prompt(), this.imageBase64()!, this.mimeType());
      this.result.set(output);
    } catch (err: any) {
      this.result.set(`Error: ${err.message}`);
    } finally {
      this.isProcessing.set(false);
    }
  }
}

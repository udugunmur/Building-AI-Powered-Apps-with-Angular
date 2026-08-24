import { Component, signal, inject, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../core/gemini.service';

@Component({
  selector: 'app-api-key-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>⚡ Configure Google AI Studio Key</h3>
          <button class="close-btn" (click)="close.emit()">✕</button>
        </div>

        <div class="modal-body">
          <p class="desc">
            Enter your Google Gemini API key to activate live model streaming, vision inspection, and tool execution.
          </p>

          <div class="input-group">
            <label>Gemini API Key</label>
            <input 
              type="password" 
              [(ngModel)]="tempKey" 
              placeholder="AIzaSy..." 
              class="key-input"
            />
          </div>

          <div class="model-select-group">
            <label>Active Default Model</label>
            <select [ngModel]="gemini.selectedModel()" (ngModelChange)="gemini.setModel($event)">
              @for (m of gemini.availableModels(); track m.id) {
                <option [value]="m.id">{{ m.name }} — {{ m.description }}</option>
              }
            </select>
          </div>

          <div class="tip-box">
            <span>🔒 <strong>Local Privacy:</strong> Your key is stored strictly in your browser's <code>localStorage</code> and never sent to any third-party telemetry server.</span>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-clear" (click)="clearKey()">Clear Key (Demo Mode)</button>
          <button class="btn-save" (click)="saveKey()">Save & Connect</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.75);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.2s ease;
    }
    .modal-card {
      background: #111827;
      border: 1px solid #374151;
      border-radius: 16px;
      width: 90%;
      max-width: 520px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.6);
      overflow: hidden;
    }
    .modal-header {
      padding: 18px 24px;
      border-bottom: 1px solid #1f2937;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .modal-header h3 {
      font-size: 1.15rem;
      font-weight: 700;
      color: #f9fafb;
    }
    .close-btn {
      background: transparent;
      color: #9ca3af;
      font-size: 1.2rem;
      padding: 4px 8px;
      border-radius: 4px;
    }
    .close-btn:hover {
      color: #fff;
      background: #1f2937;
    }
    .modal-body {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .desc {
      font-size: 0.9rem;
      color: #9ca3af;
    }
    .input-group, .model-select-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #d1d5db;
    }
    .key-input, select {
      width: 100%;
    }
    .tip-box {
      background: rgba(79, 70, 229, 0.1);
      border: 1px solid rgba(99, 102, 241, 0.3);
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 0.82rem;
      color: #c7d2fe;
    }
    .modal-footer {
      padding: 16px 24px;
      border-top: 1px solid #1f2937;
      display: flex;
      justify-content: space-between;
      background: #0b0f19;
    }
    .btn-clear {
      background: transparent;
      color: #ef4444;
      padding: 8px 14px;
      border-radius: 6px;
      font-size: 0.9rem;
    }
    .btn-clear:hover { background: rgba(239, 68, 68, 0.1); }
    .btn-save {
      background: #4f46e5;
      color: white;
      padding: 8px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .btn-save:hover { background: #4338ca; }
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
  `]
})
export class ApiKeyModalComponent {
  gemini = inject(GeminiService);
  close = output<void>();

  tempKey = signal<string>(this.gemini.apiKey());

  saveKey() {
    this.gemini.setApiKey(this.tempKey());
    this.close.emit();
  }

  clearKey() {
    this.tempKey.set('');
    this.gemini.setApiKey('');
    this.close.emit();
  }
}

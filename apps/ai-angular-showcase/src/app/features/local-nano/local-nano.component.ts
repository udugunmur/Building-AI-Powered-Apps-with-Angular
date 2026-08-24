import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LocalNanoService } from '../../core/local-nano.service';

@Component({
  selector: 'app-local-nano',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-success">Chapter 9</span>
          <h2>Edge AI with Local Gemini Nano & Chrome Built-in AI</h2>
        </div>
      </div>

      <div class="nano-grid">
        <!-- Detection & Status Panel -->
        <div class="panel status-panel">
          <h3>Hardware & Engine Status</h3>
          <div class="status-box" [class.nano-active]="nano.isNanoAvailable()">
            <div class="engine-title">
              <span class="indicator"></span>
              <strong>Active Engine: {{ nano.activeEngine() }}</strong>
            </div>
            <p class="engine-desc">
              @if (nano.isNanoAvailable()) {
                Chrome Built-in AI detected! Running on-device neural processing with zero latency and 100% data privacy.
              } @else {
                Chrome Built-in AI Prompt API not detected in this browser session. Hybrid routing will seamlessly execute queries on Cloud Gemini 2.5.
              }
            </p>
          </div>

          <div class="features-list">
            <h4>On-Device Nano Benefits:</h4>
            <ul>
              <li>⚡ <strong>Zero Latency:</strong> Sub-100ms local inference execution.</li>
              <li>🔒 <strong>Local Privacy:</strong> Inputs never leave browser memory.</li>
              <li>💰 <strong>Zero Token Cost:</strong> Operates completely free on user hardware.</li>
              <li>📶 <strong>Offline Ready:</strong> Works with zero network connectivity.</li>
            </ul>
          </div>
        </div>

        <!-- Hybrid Execution Playground -->
        <div class="panel play-panel">
          <h3>Run On-Device / Hybrid Task</h3>
          <div class="input-group">
            <label>Prompt / Text</label>
            <textarea [(ngModel)]="prompt" rows="4" placeholder="Type text to analyze or summarize..."></textarea>
          </div>

          <div class="button-row">
            <button (click)="run(false)" [disabled]="isRunning()" class="btn-hybrid">
              {{ isRunning() ? 'Processing...' : 'Run Auto Hybrid Route' }}
            </button>
            <button (click)="run(true)" [disabled]="isRunning()" class="btn-cloud">
              Force Cloud Route (Gemini 2.5)
            </button>
          </div>

          @if (output()) {
            <div class="output-box">
              <div class="output-header">
                <span>Routed to: <strong>{{ executedEngine() }}</strong></span>
                <span>Latency: <strong>{{ latency() }}ms</strong></span>
              </div>
              <pre>{{ output() }}</pre>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .nano-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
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
    .status-box {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
    }
    .status-box.nano-active { border-color: #10b981; background: rgba(16, 185, 129, 0.05); }
    .engine-title { display: flex; align-items: center; gap: 8px; font-size: 1rem; color: #fff; margin-bottom: 6px; }
    .indicator { width: 10px; height: 10px; border-radius: 50%; background: #10b981; }
    .engine-desc { font-size: 0.85rem; color: var(--text-muted); }
    .features-list h4 { font-size: 0.9rem; color: #fff; margin-bottom: 8px; }
    .features-list ul { list-style: none; display: flex; flex-direction: column; gap: 8px; font-size: 0.85rem; color: var(--text-muted); }
    .button-row { display: flex; gap: 10px; }
    .btn-hybrid { background: #10b981; color: #0b0f19; font-weight: 700; padding: 10px 16px; border-radius: 8px; flex: 1; }
    .btn-cloud { background: var(--bg-input); border: 1px solid var(--border); color: #fff; padding: 10px 16px; border-radius: 8px; }
    .output-box { background: var(--bg-input); border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-top: 10px; }
    .output-header { display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 8px; border-bottom: 1px solid var(--border); padding-bottom: 6px; }
    .output-header strong { color: var(--accent); }
    .output-box pre { font-size: 0.85rem; color: #f3f4f6; white-space: pre-wrap; }
    @media (max-width: 860px) { .nano-grid { grid-template-columns: 1fr; } }
  `]
})
export class LocalNanoComponent {
  nano = inject(LocalNanoService);

  prompt = 'Proofread and analyze tone: "Dear user, we is pleased to inform you that your cloud deployment was successfully pushed with 0 errors."';
  isRunning = signal<boolean>(false);
  output = signal<string>('');
  executedEngine = signal<string>('');
  latency = signal<number>(0);

  async run(forceCloud: boolean) {
    if (!this.prompt.trim() || this.isRunning()) return;
    this.isRunning.set(true);

    try {
      const res = await this.nano.runHybridTask(this.prompt, forceCloud);
      this.output.set(res.result);
      this.executedEngine.set(res.engine);
      this.latency.set(res.latencyMs);
    } catch (e: any) {
      this.output.set(`Error: ${e.message}`);
    } finally {
      this.isRunning.set(false);
    }
  }
}

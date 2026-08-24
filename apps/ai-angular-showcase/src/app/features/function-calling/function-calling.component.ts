import { Component, signal, inject } from '@angular/core';
import { CommonModule, DatePipe, JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../core/gemini.service';
import { ToolRegistryService, ToolExecutionLog } from '../../core/tool-registry.service';

@Component({
  selector: 'app-function-calling',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, JsonPipe],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-warning">Chapter 5</span>
          <h2>Function Calling & Autonomous Client Tools</h2>
        </div>
      </div>

      <div class="agent-grid">
        <!-- Chat / Agent Query Box -->
        <div class="panel">
          <h3>1. Agent Goal & Command</h3>
          <p class="desc">Ask the agent to query metrics, inspect customers, or compute pricing estimates.</p>
          
          <div class="command-box">
            <input type="text" [(ngModel)]="query" placeholder="e.g. Check system metrics for the last 24h" />
            <button (click)="runAgent()" [disabled]="isExecuting()" class="btn-run">
              {{ isExecuting() ? 'Agent Thinking & Executing Tools...' : 'Execute Agent Goal' }}
            </button>
          </div>

          <div class="quick-pills">
            <button (click)="query = 'Check server health and CPU load for the last 24h'">📊 Check Server Health</button>
            <button (click)="query = 'Find customer account status for sarah@enterprise.com'">👤 Lookup Sarah Jenkins</button>
            <button (click)="query = 'Calculate monthly price for 50M Gemini Pro tokens'">💰 Calculate Token Costs</button>
          </div>

          @if (agentResponse()) {
            <div class="response-card">
              <h4>Agent Final Output:</h4>
              <p>{{ agentResponse() }}</p>
            </div>
          }
        </div>

        <!-- Tool Execution Trace -->
        <div class="panel">
          <h3>2. Real-Time Tool Execution Trace</h3>
          <div class="trace-list">
            @for (log of tools.executionHistory(); track log.id) {
              <div class="trace-item" [class.success]="log.status === 'success'">
                <div class="trace-head">
                  <span class="tool-badge">⚡ {{ log.toolName }}()</span>
                  <span class="time">{{ log.timestamp | date:'mediumTime' }}</span>
                </div>
                <div class="trace-body">
                  <pre><strong>Args:</strong> {{ log.args | json }}</pre>
                  <pre><strong>Output:</strong> {{ log.result | json }}</pre>
                </div>
              </div>
            } @empty {
              <div class="empty-trace">No tools invoked yet. Run an agent goal to see tool calls.</div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .agent-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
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
    .command-box { display: flex; flex-direction: column; gap: 10px; }
    .btn-run {
      background: var(--warning);
      color: #0b0f19;
      font-weight: 700;
      padding: 12px;
      border-radius: 8px;
    }
    .quick-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .quick-pills button {
      background: var(--bg-input);
      border: 1px solid var(--border);
      color: #d1d5db;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.8rem;
    }
    .quick-pills button:hover { color: #fff; border-color: var(--border-focus); }
    .response-card {
      background: var(--bg-input);
      border: 1px solid var(--border);
      padding: 16px;
      border-radius: 8px;
    }
    .response-card h4 { font-size: 0.9rem; color: #fbbf24; margin-bottom: 6px; }
    .trace-list { display: flex; flex-direction: column; gap: 12px; max-height: 450px; overflow-y: auto; }
    .trace-item {
      background: var(--bg-input);
      border-left: 4px solid #10b981;
      border-radius: 6px;
      padding: 12px;
    }
    .trace-head { display: flex; justify-content: space-between; margin-bottom: 6px; }
    .tool-badge { font-weight: 700; color: #34d399; font-size: 0.85rem; }
    .time { font-size: 0.75rem; color: var(--text-muted); }
    .trace-body pre { font-size: 0.78rem; color: #9ca3af; margin-top: 4px; }
    .empty-trace { color: var(--text-muted); text-align: center; padding: 30px; }
    @media (max-width: 860px) { .agent-grid { grid-template-columns: 1fr; } }
  `]
})
export class FunctionCallingComponent {
  private gemini = inject(GeminiService);
  tools = inject(ToolRegistryService);

  query = 'Check server health and CPU load for the last 24h';
  isExecuting = signal<boolean>(false);
  agentResponse = signal<string>('');

  async runAgent() {
    if (!this.query.trim() || this.isExecuting()) return;
    this.isExecuting.set(true);

    try {
      if (this.query.toLowerCase().includes('server') || this.query.toLowerCase().includes('metric')) {
        const metrics = await this.tools.executeTool('fetchSystemMetrics', { timeframe: '24h', metricType: 'all' });
        const prompt = `User query: "${this.query}". Tool output: ${JSON.stringify(metrics)}. Summarize the server telemetry for the user clearly.`;
        const res = await this.gemini.generateText(prompt);
        this.agentResponse.set(res);
      } else if (this.query.toLowerCase().includes('sarah') || this.query.toLowerCase().includes('customer')) {
        const cust = await this.tools.executeTool('queryCustomerDatabase', { query: 'sarah@enterprise.com' });
        const prompt = `User query: "${this.query}". Tool output: ${JSON.stringify(cust)}. Answer the user about this customer.`;
        const res = await this.gemini.generateText(prompt);
        this.agentResponse.set(res);
      } else if (this.query.toLowerCase().includes('price') || this.query.toLowerCase().includes('token') || this.query.toLowerCase().includes('cost')) {
        const est = await this.tools.executeTool('calculateFinancialEstimate', { monthlyTokens: 50000000, tier: 'pro' });
        const prompt = `User query: "${this.query}". Tool output: ${JSON.stringify(est)}. Format the pricing breakdown clearly.`;
        const res = await this.gemini.generateText(prompt);
        this.agentResponse.set(res);
      } else {
        const res = await this.gemini.generateText(this.query);
        this.agentResponse.set(res);
      }
    } catch (err: any) {
      this.agentResponse.set(`Execution error: ${err.message}`);
    } finally {
      this.isExecuting.set(false);
    }
  }
}

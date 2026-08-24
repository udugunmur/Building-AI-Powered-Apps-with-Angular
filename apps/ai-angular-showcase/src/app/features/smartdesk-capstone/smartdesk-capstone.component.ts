import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../core/gemini.service';

interface SupportTicket {
  id: string;
  customer: string;
  email: string;
  issue: string;
  category?: string;
  urgency?: string;
  suggestedAction?: string;
  status: 'open' | 'triaged' | 'resolved';
}

@Component({
  selector: 'app-smartdesk-capstone',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-primary">Chapter 11 Capstone</span>
          <h2>SmartDesk: Autonomous Support & Operations Desk</h2>
        </div>
      </div>

      <div class="smartdesk-grid">
        <!-- Inbound Tickets Queue -->
        <div class="panel queue-panel">
          <div class="panel-head">
            <h3>Support Queue ({{ tickets().length }})</h3>
          </div>

          <div class="ticket-list">
            @for (t of tickets(); track t.id) {
              <div 
                class="ticket-card" 
                [class.selected]="selectedTicket()?.id === t.id"
                (click)="selectTicket(t)"
              >
                <div class="card-head">
                  <strong>{{ t.id }} • {{ t.customer }}</strong>
                  <span class="badge" [class.badge-warning]="t.urgency === 'P1'" [class.badge-info]="t.urgency !== 'P1'">
                    {{ t.urgency || 'Pending Triage' }}
                  </span>
                </div>
                <p class="issue-preview">{{ t.issue }}</p>
                <div class="card-foot">
                  <span>{{ t.email }}</span>
                  <span class="status-pill">{{ t.status }}</span>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Autonomous Agent Triage & Action Panel -->
        <div class="panel action-panel">
          @if (selectedTicket()) {
            <div class="ticket-detail">
              <h3>Ticket Details & Agentic Resolution</h3>
              <div class="detail-box">
                <div class="detail-row">
                  <span>Customer:</span>
                  <strong>{{ selectedTicket()?.customer }} ({{ selectedTicket()?.email }})</strong>
                </div>
                <div class="detail-row">
                  <span>Reported Problem:</span>
                  <p>{{ selectedTicket()?.issue }}</p>
                </div>
              </div>

              <div class="agent-actions">
                <button (click)="triageWithAgent()" [disabled]="isTriaging()" class="btn-triage">
                  {{ isTriaging() ? 'Autonomous Agent Analyzing & Grounding Policy...' : '⚡ Run Agentic Triage & Action Plan' }}
                </button>
              </div>

              @if (triageReport()) {
                <div class="report-box">
                  <h4>Autonomous Resolution Strategy:</h4>
                  <pre>{{ triageReport() }}</pre>
                  
                  <div class="approval-bar">
                    <button (click)="executeResolution()" class="btn-exec">Execute Automated Action & Notify Customer ✓</button>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">
              Select a ticket from the queue to run autonomous agentic triage.
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .smartdesk-grid { display: grid; grid-template-columns: 360px 1fr; gap: 20px; height: calc(100vh - 160px); }
    .panel {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 20px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .panel-head h3 { font-size: 1.1rem; color: #fff; margin-bottom: 12px; }
    .ticket-list { display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }
    .ticket-card {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .ticket-card.selected { border-color: var(--border-focus); background: var(--bg-card-hover); }
    .card-head { display: flex; justify-content: space-between; align-items: center; }
    .card-head strong { color: #fff; font-size: 0.9rem; }
    .issue-preview { font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .card-foot { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); }
    .status-pill { text-transform: uppercase; font-weight: 700; color: #818cf8; }
    .ticket-detail { display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
    .ticket-detail h3 { font-size: 1.15rem; color: #fff; }
    .detail-box { background: var(--bg-input); border: 1px solid var(--border); padding: 14px; border-radius: 8px; display: flex; flex-direction: column; gap: 8px; font-size: 0.9rem; }
    .detail-row { display: flex; flex-direction: column; gap: 2px; }
    .detail-row span { font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); }
    .detail-row strong { color: #fff; }
    .btn-triage { background: #4f46e5; color: #fff; font-weight: 700; padding: 12px; border-radius: 8px; width: 100%; }
    .report-box { background: var(--bg-input); border: 1px solid var(--border); border-radius: 8px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .report-box h4 { color: #22d3ee; font-size: 0.95rem; }
    .report-box pre { font-size: 0.85rem; color: #f3f4f6; white-space: pre-wrap; }
    .btn-exec { background: #10b981; color: white; font-weight: 700; padding: 10px 16px; border-radius: 6px; }
    .empty-state { margin: auto; color: var(--text-muted); text-align: center; }
  `]
})
export class SmartdeskCapstoneComponent {
  private gemini = inject(GeminiService);

  tickets = signal<SupportTicket[]>([
    {
      id: 'TCK-1049',
      customer: 'Alex Rivera',
      email: 'alex@acmetech.io',
      issue: 'Our production Angular SSR instance was billed twice for Gemini Pro tokens during the weekend scaling event. Please issue a refund for $140.00.',
      status: 'open'
    },
    {
      id: 'TCK-1050',
      customer: 'Elena Rostova',
      email: 'elena@quantum-biotech.com',
      issue: 'Cannot configure client-side tools for Gemini 2.5 Flash. Receiving 400 Bad Request on function declarations with enum parameters.',
      status: 'open'
    },
    {
      id: 'TCK-1051',
      customer: 'Marcus Vance',
      email: 'm.vance@cloudnexus.org',
      issue: 'Requesting permission increase for on-premise Gemini Nano model deployment in restricted VPC subnet.',
      status: 'open'
    }
  ]);

  selectedTicket = signal<SupportTicket | null>(this.tickets()[0]);
  isTriaging = signal<boolean>(false);
  triageReport = signal<string>('');

  selectTicket(t: SupportTicket) {
    this.selectedTicket.set(t);
    this.triageReport.set('');
  }

  async triageWithAgent() {
    const t = this.selectedTicket();
    if (!t || this.isTriaging()) return;
    this.isTriaging.set(true);

    try {
      const prompt = `You are SmartDesk Agent. Analyze this support ticket:
Ticket ID: ${t.id}
Customer: ${t.customer} (${t.email})
Issue: "${t.issue}"

1. Assess priority urgency (P1, P2, P3).
2. Ground solution according to standard SaaS cloud SLA & refund policies.
3. Recommend specific tool actions (e.g. processRefund, escalateToSupportEngineer).
4. Draft a empathetic, professional response to the customer.`;

      const res = await this.gemini.generateText(prompt);
      this.triageReport.set(res);
      t.urgency = t.issue.toLowerCase().includes('refund') || t.issue.toLowerCase().includes('production') ? 'P1' : 'P2';
      t.status = 'triaged';
      this.tickets.update(list => [...list]);
    } catch (err: any) {
      this.triageReport.set(`Triage error: ${err.message}`);
    } finally {
      this.isTriaging.set(false);
    }
  }

  executeResolution() {
    const t = this.selectedTicket();
    if (t) {
      t.status = 'resolved';
      this.tickets.update(list => [...list]);
      alert(`Resolution executed for ${t.id}! Automated notification sent to ${t.email}.`);
    }
  }
}

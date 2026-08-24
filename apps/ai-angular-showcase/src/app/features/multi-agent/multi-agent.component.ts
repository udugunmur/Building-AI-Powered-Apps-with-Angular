import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AgentOrchestratorService } from '../../core/agent-orchestrator.service';

@Component({
  selector: 'app-multi-agent',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-warning">Chapter 8</span>
          <h2>Multi-Agent Team Orchestration & Human-in-the-Loop</h2>
        </div>
      </div>

      <div class="orchestrator-layout">
        <!-- Goal Trigger -->
        <div class="panel goal-panel">
          <h3>🎯 Define Autonomous Mission</h3>
          <div class="goal-input-row">
            <input type="text" [(ngModel)]="missionGoal" placeholder="e.g. Build an Angular 19 reactive theme switcher with Signals and LocalStorage" />
            <button (click)="launchMission()" [disabled]="orchestrator.isRunning()" class="btn-launch">
              {{ orchestrator.isRunning() ? 'Agents Executing Pipeline...' : 'Deploy Agent Team' }}
            </button>
          </div>

          <!-- Human in the loop approval banner -->
          @if (orchestrator.requiresApproval()) {
            <div class="hitl-banner">
              <div class="hitl-info">
                <h4>🛡️ Human-In-The-Loop Approval Gate</h4>
                <p>Critic Agent completed quality & security audit. Review evaluation before committing.</p>
              </div>
              <div class="hitl-actions">
                <button (click)="orchestrator.rejectStep()" class="btn-reject">Reject / Abort</button>
                <button (click)="orchestrator.approveStep()" class="btn-approve">Approve Execution ✓</button>
              </div>
            </div>
          }
        </div>

        <!-- Multi-Agent Stepper Flow -->
        <div class="panel flow-panel">
          <h3>🤖 Autonomous Agent Pipeline</h3>
          <div class="steps-flow">
            @for (step of orchestrator.steps(); track step.id) {
              <div class="step-card" [class]="'role-' + step.agentRole.toLowerCase()">
                <div class="step-header">
                  <div class="role-pill">
                    <span>{{ getRoleIcon(step.agentRole) }}</span>
                    <strong>{{ step.agentRole }} Agent</strong>
                  </div>
                  <span class="status-badge" [class]="step.status">{{ step.status }}</span>
                </div>
                <div class="step-action">{{ step.action }}</div>
                @if (step.output) {
                  <div class="step-output">
                    <pre>{{ step.output }}</pre>
                  </div>
                }
              </div>
            } @empty {
              <div class="empty-flow">
                Launch a mission above to watch Planner, Researcher, Coder, and Critic agents collaborate.
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .orchestrator-layout { display: flex; flex-direction: column; gap: 20px; }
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
    .goal-input-row { display: flex; gap: 12px; }
    .goal-input-row input { flex: 1; }
    .btn-launch { background: var(--warning); color: #0b0f19; font-weight: 700; padding: 0 20px; border-radius: 8px; }
    .hitl-banner {
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid #f59e0b;
      border-radius: 8px;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .hitl-info h4 { color: #fbbf24; font-size: 1rem; margin-bottom: 4px; }
    .hitl-info p { color: #d1d5db; font-size: 0.85rem; }
    .hitl-actions { display: flex; gap: 10px; }
    .btn-approve { background: #10b981; color: white; padding: 8px 16px; border-radius: 6px; font-weight: 700; }
    .btn-reject { background: #ef4444; color: white; padding: 8px 16px; border-radius: 6px; font-weight: 600; }
    .steps-flow { display: flex; flex-direction: column; gap: 16px; }
    .step-card {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .step-card.role-planner { border-left: 4px solid #6366f1; }
    .step-card.role-researcher { border-left: 4px solid #06b6d4; }
    .step-card.role-coder { border-left: 4px solid #10b981; }
    .step-card.role-critic { border-left: 4px solid #f59e0b; }
    .step-header { display: flex; justify-content: space-between; align-items: center; }
    .role-pill { display: flex; align-items: center; gap: 8px; font-size: 0.95rem; color: #fff; }
    .status-badge { font-size: 0.75rem; text-transform: uppercase; font-weight: 700; padding: 2px 8px; border-radius: 4px; }
    .status-badge.in_progress { background: rgba(99, 102, 241, 0.2); color: #818cf8; }
    .status-badge.completed { background: rgba(16, 185, 129, 0.2); color: #34d399; }
    .status-badge.waiting_hitl { background: rgba(245, 158, 11, 0.3); color: #fbbf24; animation: pulse 1.5s infinite; }
    .step-action { font-size: 0.85rem; color: var(--text-muted); }
    .step-output pre {
      background: #0b0f19;
      border: 1px solid var(--border);
      padding: 12px;
      border-radius: 6px;
      font-size: 0.82rem;
      color: #e5e7eb;
      white-space: pre-wrap;
      max-height: 200px;
      overflow-y: auto;
    }
    .empty-flow { text-align: center; color: var(--text-muted); padding: 40px; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
  `]
})
export class MultiAgentComponent {
  orchestrator = inject(AgentOrchestratorService);

  missionGoal = 'Build an Angular 19 reactive theme switcher using Signals and LocalStorage';

  launchMission() {
    if (!this.missionGoal.trim()) return;
    this.orchestrator.runWorkflow(this.missionGoal);
  }

  getRoleIcon(role: string): string {
    switch (role) {
      case 'Planner': return '📋';
      case 'Researcher': return '🔍';
      case 'Coder': return '💻';
      case 'Critic': return '🛡️';
      default: return '🤖';
    }
  }
}

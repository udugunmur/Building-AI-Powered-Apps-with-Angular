import { Injectable, signal, inject } from '@angular/core';
import { GeminiService } from './gemini.service';

export interface AgentStep {
  id: string;
  agentRole: 'Planner' | 'Researcher' | 'Coder' | 'Critic';
  action: string;
  output: string;
  status: 'pending' | 'in_progress' | 'completed' | 'waiting_hitl';
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AgentOrchestratorService {
  private gemini = inject(GeminiService);

  steps = signal<AgentStep[]>([]);
  isRunning = signal<boolean>(false);
  currentGoal = signal<string>('');
  requiresApproval = signal<boolean>(false);
  pendingApprovalStep = signal<AgentStep | null>(null);

  async runWorkflow(goal: string) {
    this.currentGoal.set(goal);
    this.isRunning.set(true);
    this.steps.set([]);

    // Step 1: Planner
    const plannerStep: AgentStep = {
      id: crypto.randomUUID(),
      agentRole: 'Planner',
      action: 'Decomposing objective into tactical execution stages...',
      output: '',
      status: 'in_progress',
      timestamp: new Date()
    };
    this.steps.set([plannerStep]);

    const planOutput = await this.gemini.generateText(
      `Goal: "${goal}". You are a master planner agent. Break down this goal into a 3-step structured execution plan. Be concise and actionable.`
    );
    plannerStep.output = planOutput;
    plannerStep.status = 'completed';
    this.steps.update(s => [...s]);

    // Step 2: Researcher
    const researcherStep: AgentStep = {
      id: crypto.randomUUID(),
      agentRole: 'Researcher',
      action: 'Gathering contextual technical knowledge and best practices...',
      output: '',
      status: 'in_progress',
      timestamp: new Date()
    };
    this.steps.update(s => [...s, researcherStep]);

    const researchOutput = await this.gemini.generateText(
      `Based on the plan: "${planOutput}", research key Angular 19+ architecture requirements and Google Gemini API integration patterns needed.`
    );
    researcherStep.output = researchOutput;
    researcherStep.status = 'completed';
    this.steps.update(s => [...s]);

    // Step 3: Coder
    const coderStep: AgentStep = {
      id: crypto.randomUUID(),
      agentRole: 'Coder',
      action: 'Drafting high-performance Angular code implementation...',
      output: '',
      status: 'in_progress',
      timestamp: new Date()
    };
    this.steps.update(s => [...s, coderStep]);

    const codeOutput = await this.gemini.generateText(
      `Synthesize the research: "${researchOutput}". Produce clean, modern TypeScript / Angular 19 code with Signals.`
    );
    coderStep.output = codeOutput;
    coderStep.status = 'completed';
    this.steps.update(s => [...s]);

    // Step 4: Critic & Human In The Loop
    const criticStep: AgentStep = {
      id: crypto.randomUUID(),
      agentRole: 'Critic',
      action: 'Evaluating security, reactivity performance and edge cases...',
      output: '',
      status: 'waiting_hitl',
      timestamp: new Date()
    };
    this.steps.update(s => [...s, criticStep]);

    const criticReview = await this.gemini.generateText(
      `Review this generated code: "${codeOutput}". Provide a critical assessment and rate readiness from 1 to 10.`
    );
    criticStep.output = criticReview;
    this.pendingApprovalStep.set(criticStep);
    this.requiresApproval.set(true);
    this.steps.update(s => [...s]);
  }

  approveStep() {
    if (this.pendingApprovalStep()) {
      const step = this.pendingApprovalStep()!;
      step.status = 'completed';
      this.requiresApproval.set(false);
      this.pendingApprovalStep.set(null);
      this.isRunning.set(false);
      this.steps.update(s => [...s]);
    }
  }

  rejectStep() {
    this.requiresApproval.set(false);
    this.pendingApprovalStep.set(null);
    this.isRunning.set(false);
  }
}

import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GeminiService } from '../../core/gemini.service';

interface ShowcaseModule {
  chapter: string;
  title: string;
  badge: string;
  badgeType: string;
  description: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="dashboard-container">
      <!-- Hero Section -->
      <section class="hero-card">
        <div class="hero-content">
          <div class="badge badge-primary">Angular 19+ & Google AI Guide</div>
          <h1>Building AI-Powered Apps with Angular</h1>
          <p class="subtitle">
            Hands-on guide to creating reactive, autonomous agentic web applications with Signals, Resource APIs, and Google Gemini models.
          </p>
          <div class="hero-stats">
            <div class="stat">
              <span class="stat-value">12</span>
              <span class="stat-label">Chapters & Modules</span>
            </div>
            <div class="stat">
              <span class="stat-value">Gemini 2.5</span>
              <span class="stat-label">Pro & Flash Ready</span>
            </div>
            <div class="stat">
              <span class="stat-value">{{ gemini.isMockMode() ? 'Demo Mode' : 'Connected' }}</span>
              <span class="stat-label">Model Status</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Modules Grid -->
      <section class="modules-section">
        <h2>Interactive Showcase Modules</h2>
        <div class="grid">
          @for (mod of modules; track mod.route) {
            <a [routerLink]="mod.route" class="card module-card">
              <div class="card-top">
                <span class="icon">{{ mod.icon }}</span>
                <span class="badge" [class]="'badge-' + mod.badgeType">{{ mod.badge }}</span>
              </div>
              <h3>{{ mod.title }}</h3>
              <p class="chapter-tag">{{ mod.chapter }}</p>
              <p class="desc">{{ mod.description }}</p>
              <div class="card-footer">
                <span>Explore Interactive Module →</span>
              </div>
            </a>
          }
        </div>
      </section>
    </div>
  `,
  styles: [`
    .dashboard-container {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .hero-card {
      background: linear-gradient(135deg, rgba(79, 70, 229, 0.15) 0%, rgba(6, 182, 212, 0.1) 100%);
      border: 1px solid rgba(99, 102, 241, 0.3);
      border-radius: var(--radius-lg);
      padding: 40px 32px;
      box-shadow: var(--shadow-card);
    }
    .hero-content h1 {
      font-size: 2.3rem;
      font-weight: 800;
      color: #fff;
      margin: 12px 0;
      letter-spacing: -0.02em;
    }
    .subtitle {
      font-size: 1.1rem;
      color: var(--text-muted);
      max-width: 720px;
      margin-bottom: 24px;
    }
    .hero-stats {
      display: flex;
      gap: 32px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding-top: 20px;
    }
    .stat {
      display: flex;
      flex-direction: column;
    }
    .stat-value {
      font-size: 1.4rem;
      font-weight: 700;
      color: #fff;
    }
    .stat-label {
      font-size: 0.8rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .modules-section h2 {
      font-size: 1.4rem;
      font-weight: 700;
      margin-bottom: 20px;
      color: #fff;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
    }
    .module-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: transform 0.2s ease, border-color 0.2s ease;
      color: inherit;
    }
    .module-card:hover {
      transform: translateY(-3px);
      border-color: var(--border-focus);
      text-decoration: none;
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .icon {
      font-size: 1.6rem;
    }
    .module-card h3 {
      font-size: 1.15rem;
      font-weight: 700;
      color: #fff;
    }
    .chapter-tag {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--accent);
      text-transform: uppercase;
    }
    .desc {
      font-size: 0.9rem;
      color: var(--text-muted);
      flex-grow: 1;
    }
    .card-footer {
      font-size: 0.85rem;
      font-weight: 600;
      color: #818cf8;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
  `]
})
export class DashboardComponent {
  gemini = inject(GeminiService);

  modules: ShowcaseModule[] = [
    {
      chapter: 'Chapter 2',
      title: 'Streaming Conversational Agent',
      badge: 'Streaming',
      badgeType: 'primary',
      description: 'Real-time token streaming with Angular Signals, live cursor effect, token counter, and latency metrics.',
      route: '/streaming-chat',
      icon: '💬'
    },
    {
      chapter: 'Chapter 3',
      title: 'Multimodal Vision & Audio Inspector',
      badge: 'Multimodal',
      badgeType: 'info',
      description: 'Upload images, documents, or screenshots for instant multimodal analysis and spatial inspection.',
      route: '/multimodal-vision',
      icon: '👁️'
    },
    {
      chapter: 'Chapter 4',
      title: 'Structured Output & Schema Forms',
      badge: 'JSON Schema',
      badgeType: 'success',
      description: 'Constrained decoding with strict JSON schemas to auto-populate typed Angular Reactive Forms.',
      route: '/structured-forms',
      icon: '📋'
    },
    {
      chapter: 'Chapter 5',
      title: 'Function Calling & Autonomous Tools',
      badge: 'Agentic Tools',
      badgeType: 'warning',
      description: 'Agent with client-side tool registry to query dashboard telemetry, compute pricing, and trigger UI state.',
      route: '/function-calling',
      icon: '⚙️'
    },
    {
      chapter: 'Chapter 6',
      title: 'Memory & Context Window Manager',
      badge: 'Context Store',
      badgeType: 'primary',
      description: 'Persistent multi-session conversation history, token pruning, and automated history compaction.',
      route: '/memory-store',
      icon: '🧠'
    },
    {
      chapter: 'Chapter 7',
      title: 'Client-Side Semantic RAG',
      badge: 'Embeddings',
      badgeType: 'info',
      description: 'In-browser vector embeddings, cosine similarity search, and grounded document retrieval.',
      route: '/client-rag',
      icon: '🔍'
    },
    {
      chapter: 'Chapter 8',
      title: 'Multi-Agent Team Orchestration',
      badge: 'Multi-Agent',
      badgeType: 'warning',
      description: 'Coordinated Planner -> Researcher -> Coder -> Critic pipeline with Human-in-the-Loop review gates.',
      route: '/multi-agent',
      icon: '🤖'
    },
    {
      chapter: 'Chapter 9',
      title: 'Edge AI with Local Gemini Nano',
      badge: 'On-Device',
      badgeType: 'success',
      description: 'Chrome Built-in AI (window.ai) with zero latency and automatic hybrid cloud failover.',
      route: '/local-nano',
      icon: '⚡'
    },
    {
      chapter: 'Chapter 11',
      title: 'Capstone: SmartDesk Support Portal',
      badge: 'Full Capstone',
      badgeType: 'primary',
      description: 'Enterprise IT support ticketing triage, automated policy grounding, and tool-assisted refunds.',
      route: '/smartdesk',
      icon: '🏢'
    },
    {
      chapter: 'Chapter 12',
      title: 'Capstone: OmniStudio Content Suite',
      badge: 'Full Capstone',
      badgeType: 'info',
      description: 'Collaborative AI creation suite with multi-role agents, live markdown preview, and asset generation.',
      route: '/omnistudio',
      icon: '🎨'
    }
  ];
}

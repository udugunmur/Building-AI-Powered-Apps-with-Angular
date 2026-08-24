import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { GeminiService } from './core/gemini.service';
import { ApiKeyModalComponent } from './shared/components/api-key-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ApiKeyModalComponent],
  template: `
    <div class="app-layout">
      <!-- Top Navigation Bar -->
      <header class="top-navbar">
        <div class="nav-left">
          <a routerLink="/" class="brand-logo">
            <span class="logo-gemini">✨</span>
            <span class="brand-text">Angular <span>AI</span></span>
          </a>
          <span class="edition-badge">Gemini 2.5 Agentic Guide</span>
        </div>

        <div class="nav-right">
          <div class="model-status-chip" (click)="showSettingsModal.set(true)">
            <span class="pulse-dot" [class.connected]="!gemini.isMockMode()"></span>
            <span class="model-name">{{ gemini.selectedModel() }}</span>
            <span class="mode-tag">{{ gemini.isMockMode() ? 'Demo Mode' : 'Live' }}</span>
          </div>

          <button class="settings-btn" (click)="showSettingsModal.set(true)">
            ⚙️ API Settings
          </button>
        </div>
      </header>

      <!-- Sidebar Navigation + Main View -->
      <div class="body-layout">
        <aside class="sidebar">
          <div class="sidebar-group">
            <span class="group-title">Overview</span>
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="nav-item">
              <span>🏠</span> Dashboard Hub
            </a>
          </div>

          <div class="sidebar-group">
            <span class="group-title">Foundations</span>
            <a routerLink="/streaming-chat" routerLinkActive="active" class="nav-item">
              <span>💬</span> Ch 2: Streaming Chat
            </a>
            <a routerLink="/multimodal-vision" routerLinkActive="active" class="nav-item">
              <span>👁️</span> Ch 3: Multimodal Vision
            </a>
          </div>

          <div class="sidebar-group">
            <span class="group-title">Agentic Patterns</span>
            <a routerLink="/structured-forms" routerLinkActive="active" class="nav-item">
              <span>📋</span> Ch 4: Structured Forms
            </a>
            <a routerLink="/function-calling" routerLinkActive="active" class="nav-item">
              <span>⚙️</span> Ch 5: Function Calling
            </a>
            <a routerLink="/memory-store" routerLinkActive="active" class="nav-item">
              <span>🧠</span> Ch 6: Memory & State
            </a>
          </div>

          <div class="sidebar-group">
            <span class="group-title">Advanced Workflows</span>
            <a routerLink="/client-rag" routerLinkActive="active" class="nav-item">
              <span>🔍</span> Ch 7: In-Browser RAG
            </a>
            <a routerLink="/multi-agent" routerLinkActive="active" class="nav-item">
              <span>🤖</span> Ch 8: Multi-Agent Team
            </a>
            <a routerLink="/local-nano" routerLinkActive="active" class="nav-item">
              <span>⚡</span> Ch 9: Edge Gemini Nano
            </a>
          </div>

          <div class="sidebar-group">
            <span class="group-title">Production Capstones</span>
            <a routerLink="/smartdesk" routerLinkActive="active" class="nav-item">
              <span>🏢</span> Ch 11: SmartDesk Portal
            </a>
            <a routerLink="/omnistudio" routerLinkActive="active" class="nav-item">
              <span>🎨</span> Ch 12: OmniStudio Suite
            </a>
          </div>
        </aside>

        <!-- Main Content Area -->
        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Settings / API Key Modal -->
      @if (showSettingsModal()) {
        <app-api-key-modal (close)="showSettingsModal.set(false)"></app-api-key-modal>
      }
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .top-navbar {
      height: 64px;
      background: var(--bg-card);
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 24px;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .nav-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: #fff;
    }
    .logo-gemini {
      font-size: 1.5rem;
    }
    .brand-text {
      font-size: 1.25rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .brand-text span {
      color: #818cf8;
    }
    .edition-badge {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--accent);
      background: rgba(6, 182, 212, 0.1);
      padding: 2px 8px;
      border-radius: 9999px;
      border: 1px solid rgba(6, 182, 212, 0.2);
    }
    .nav-right {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .model-status-chip {
      background: var(--bg-input);
      border: 1px solid var(--border);
      padding: 6px 12px;
      border-radius: 9999px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.8rem;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .model-status-chip:hover {
      border-color: var(--border-focus);
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #f59e0b;
    }
    .pulse-dot.connected {
      background: #10b981;
    }
    .model-name {
      color: #fff;
      font-weight: 600;
    }
    .mode-tag {
      color: var(--text-muted);
      font-size: 0.75rem;
    }
    .settings-btn {
      background: #4f46e5;
      color: #fff;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 0.85rem;
    }
    .settings-btn:hover {
      background: #4338ca;
    }
    .body-layout {
      display: flex;
      flex: 1;
    }
    .sidebar {
      width: 250px;
      background: #0d121f;
      border-right: 1px solid var(--border);
      padding: 20px 14px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .sidebar-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .group-title {
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0 10px;
      margin-bottom: 4px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 8px;
      color: #d1d5db;
      font-size: 0.88rem;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.15s ease;
    }
    .nav-item:hover {
      background: var(--bg-card-hover);
      color: #fff;
      text-decoration: none;
    }
    .nav-item.active {
      background: rgba(79, 70, 229, 0.2);
      color: #818cf8;
      font-weight: 600;
      border: 1px solid rgba(99, 102, 241, 0.3);
    }
    .main-content {
      flex: 1;
      padding: 28px;
      overflow-y: auto;
    }
    @media (max-width: 900px) {
      .sidebar {
        display: none;
      }
      .main-content {
        padding: 16px;
      }
    }
  `]
})
export class AppComponent {
  gemini = inject(GeminiService);
  showSettingsModal = signal<boolean>(false);
}

import { Component, signal, inject } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MemoryStoreService } from '../../core/memory-store.service';
import { GeminiService, ChatMessage } from '../../core/gemini.service';

@Component({
  selector: 'app-memory-store',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-primary">Chapter 6</span>
          <h2>Memory, Context & Session Management</h2>
        </div>
      </div>

      <div class="memory-grid">
        <!-- Sessions Sidebar -->
        <div class="panel sidebar-panel">
          <div class="sidebar-top">
            <h3>Saved Sessions</h3>
            <button (click)="createSession()" class="btn-new">+ New</button>
          </div>
          <div class="session-list">
            @for (s of memory.sessions(); track s.id) {
              <div 
                class="session-item" 
                [class.active]="s.id === memory.activeSessionId()"
                (click)="memory.activeSessionId.set(s.id)"
              >
                <strong>{{ s.title }}</strong>
                <span class="meta">{{ s.messages.length }} msgs • {{ s.totalTokens | number:'1.0-0' }} tokens</span>
              </div>
            }
          </div>
        </div>

        <!-- Active Conversation & Compaction -->
        <div class="panel main-panel">
          <div class="panel-header">
            <h3>Active Session: {{ memory.getActiveSession()?.title }}</h3>
            <button 
              (click)="compactHistory()" 
              [disabled]="(memory.getActiveSession()?.messages?.length || 0) < 4" 
              class="btn-compact"
            >
              🧹 Compact History
            </button>
          </div>

          <div class="message-feed">
            @for (m of memory.getActiveSession()?.messages; track m.id) {
              <div class="msg" [class.system]="m.role === 'system'" [class.user]="m.role === 'user'">
                <span class="role-tag">{{ m.role }}</span>
                <p>{{ m.content }}</p>
              </div>
            } @empty {
              <div class="empty">No messages in this session yet.</div>
            }
          </div>

          <div class="input-row">
            <input type="text" [(ngModel)]="userText" (keyup.enter)="send()" placeholder="Add a memory turn..." />
            <button (click)="send()" class="btn-send">Send</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .memory-grid { display: grid; grid-template-columns: 280px 1fr; gap: 20px; height: calc(100vh - 160px); }
    .panel {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 20px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .sidebar-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .btn-new { background: #4f46e5; color: #fff; padding: 4px 10px; border-radius: 6px; font-weight: 600; }
    .session-list { display: flex; flex-direction: column; gap: 8px; overflow-y: auto; }
    .session-item {
      background: var(--bg-input);
      border: 1px solid var(--border);
      padding: 10px 12px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .session-item.active { border-color: var(--border-focus); background: var(--bg-card-hover); }
    .meta { font-size: 0.75rem; color: var(--text-muted); }
    .panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .btn-compact { background: var(--bg-input); border: 1px solid var(--border); color: #fbbf24; padding: 6px 12px; border-radius: 6px; font-size: 0.85rem; }
    .message-feed { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px; }
    .msg { background: var(--bg-input); padding: 12px; border-radius: 8px; }
    .msg.system { background: rgba(245, 158, 11, 0.1); border-left: 3px solid #f59e0b; }
    .msg.user { background: rgba(79, 70, 229, 0.15); border-left: 3px solid #4f46e5; }
    .role-tag { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); display: block; margin-bottom: 4px; }
    .input-row { display: flex; gap: 10px; }
    .input-row input { flex: 1; }
    .btn-send { background: #4f46e5; color: white; padding: 0 18px; border-radius: 6px; font-weight: 600; }
  `]
})
export class MemoryStoreComponent {
  memory = inject(MemoryStoreService);
  private gemini = inject(GeminiService);

  userText = '';

  createSession() {
    const title = prompt('Enter session title:', 'Project Architecture Discussion');
    if (title) this.memory.createSession(title);
  }

  compactHistory() {
    this.memory.compactSession(this.memory.activeSessionId());
  }

  async send() {
    if (!this.userText.trim()) return;
    const text = this.userText;
    this.userText = '';

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    this.memory.addMessageToActive(userMsg);

    const res = await this.gemini.generateText(text);
    const modelMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'model',
      content: res,
      timestamp: new Date()
    };
    this.memory.addMessageToActive(modelMsg);
  }
}

import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeminiService, ChatMessage } from '../../core/gemini.service';

@Component({
  selector: 'app-streaming-chat',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-primary">Chapter 2</span>
          <h2>Real-Time Streaming Conversational Agent</h2>
        </div>
        <div class="metrics-bar">
          <span class="metric">Latency: <strong>{{ gemini.lastLatencyMs() }}ms</strong></span>
          <span class="metric">Processed: <strong>{{ gemini.totalTokensProcessed() }} tokens</strong></span>
        </div>
      </div>

      <div class="chat-wrapper">
        <div class="messages-scroll">
          @if (messages().length === 0) {
            <div class="empty-state">
              <span class="icon">💬</span>
              <h3>Start a conversation with Gemini</h3>
              <p>Type a message below to test token-by-token streaming with Angular Signals.</p>
              <div class="suggestions">
                <button (click)="sendPreset('Explain Angular Signals and how they benefit streaming LLMs')">
                  "Explain Angular Signals & streaming"
                </button>
                <button (click)="sendPreset('Write a high performance TypeScript function for debounce')">
                  "Write a TypeScript debounce function"
                </button>
              </div>
            </div>
          }

          @for (msg of messages(); track msg.id) {
            <div class="chat-message" [class.user-msg]="msg.role === 'user'" [class.model-msg]="msg.role === 'model'">
              <div class="avatar">{{ msg.role === 'user' ? '👤' : '✨' }}</div>
              <div class="content">
                <div class="sender">{{ msg.role === 'user' ? 'You' : 'Gemini AI' }}</div>
                <div class="text">{{ msg.content }}</div>
                @if (msg.isStreaming) {
                  <span class="cursor">▌</span>
                }
              </div>
            </div>
          }
        </div>

        <div class="input-container">
          <input 
            type="text" 
            [(ngModel)]="userInput" 
            (keyup.enter)="send()" 
            [disabled]="isSending()"
            placeholder="Ask Gemini anything..." 
          />
          <button (click)="send()" [disabled]="!userInput().trim() || isSending()" class="send-btn">
            {{ isSending() ? 'Streaming...' : 'Send' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page {
      display: flex;
      flex-direction: column;
      height: calc(100vh - 120px);
      gap: 16px;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .page-header h2 {
      font-size: 1.5rem;
      color: #fff;
      margin-top: 4px;
    }
    .metrics-bar {
      display: flex;
      gap: 16px;
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .metrics-bar strong {
      color: var(--accent);
    }
    .chat-wrapper {
      flex: 1;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .messages-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .empty-state {
      margin: auto;
      text-align: center;
      max-width: 440px;
    }
    .empty-state .icon {
      font-size: 3rem;
      margin-bottom: 12px;
      display: block;
    }
    .empty-state h3 {
      font-size: 1.2rem;
      color: #fff;
      margin-bottom: 6px;
    }
    .empty-state p {
      color: var(--text-muted);
      font-size: 0.9rem;
      margin-bottom: 16px;
    }
    .suggestions {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .suggestions button {
      background: var(--bg-input);
      border: 1px solid var(--border);
      color: #d1d5db;
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 0.85rem;
    }
    .suggestions button:hover {
      background: var(--bg-card-hover);
      border-color: var(--border-focus);
      color: #fff;
    }
    .chat-message {
      display: flex;
      gap: 12px;
      max-width: 80%;
    }
    .user-msg {
      align-self: flex-end;
      flex-direction: row-reverse;
    }
    .model-msg {
      align-self: flex-start;
    }
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--bg-input);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      flex-shrink: 0;
    }
    .content {
      background: var(--bg-input);
      border: 1px solid var(--border);
      padding: 12px 16px;
      border-radius: 12px;
    }
    .user-msg .content {
      background: #4f46e5;
      border-color: #6366f1;
      color: #fff;
    }
    .sender {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-muted);
      margin-bottom: 4px;
      text-transform: uppercase;
    }
    .user-msg .sender {
      color: #c7d2fe;
    }
    .text {
      white-space: pre-wrap;
      font-size: 0.95rem;
      line-height: 1.5;
    }
    .cursor {
      animation: blink 0.8s infinite;
      color: var(--accent);
    }
    .input-container {
      padding: 16px 20px;
      border-top: 1px solid var(--border);
      background: #0b0f19;
      display: flex;
      gap: 12px;
    }
    .input-container input {
      flex: 1;
    }
    .send-btn {
      background: #4f46e5;
      color: #fff;
      font-weight: 600;
      padding: 0 24px;
      border-radius: 8px;
    }
    .send-btn:hover:not(:disabled) {
      background: #4338ca;
    }
    .send-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0; }
    }
  `]
})
export class StreamingChatComponent {
  gemini = inject(GeminiService);

  messages = signal<ChatMessage[]>([]);
  userInput = signal<string>('');
  isSending = signal<boolean>(false);

  sendPreset(text: string) {
    this.userInput.set(text);
    this.send();
  }

  async send() {
    const text = this.userInput().trim();
    if (!text || this.isSending()) return;

    this.userInput.set('');
    this.isSending.set(true);

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    const modelMsgId = crypto.randomUUID();
    const modelMsg: ChatMessage = {
      id: modelMsgId,
      role: 'model',
      content: '',
      timestamp: new Date(),
      isStreaming: true
    };

    this.messages.update(msgs => [...msgs, userMsg, modelMsg]);

    try {
      const stream = this.gemini.streamText(text);
      for await (const chunk of stream) {
        this.messages.update(msgs =>
          msgs.map(m => m.id === modelMsgId ? { ...m, content: m.content + chunk } : m)
        );
      }
    } catch (err: any) {
      this.messages.update(msgs =>
        msgs.map(m => m.id === modelMsgId ? { ...m, content: `Error: ${err.message}` } : m)
      );
    } finally {
      this.messages.update(msgs =>
        msgs.map(m => m.id === modelMsgId ? { ...m, isStreaming: false } : m)
      );
      this.isSending.set(false);
    }
  }
}

import { Injectable, signal } from '@angular/core';
import { ChatMessage } from './gemini.service';

export interface ChatSession {
  id: string;
  title: string;
  createdAt: Date;
  messages: ChatMessage[];
  totalTokens: number;
}

@Injectable({
  providedIn: 'root'
})
export class MemoryStoreService {
  sessions = signal<ChatSession[]>([]);
  activeSessionId = signal<string>('');

  constructor() {
    this.loadSessions();
  }

  createSession(title = 'New Agent Conversation'): ChatSession {
    const session: ChatSession = {
      id: crypto.randomUUID(),
      title,
      createdAt: new Date(),
      messages: [],
      totalTokens: 0
    };
    this.sessions.update(s => [session, ...s]);
    this.activeSessionId.set(session.id);
    this.saveSessions();
    return session;
  }

  getActiveSession(): ChatSession | undefined {
    return this.sessions().find(s => s.id === this.activeSessionId());
  }

  addMessageToActive(msg: ChatMessage) {
    const activeId = this.activeSessionId();
    if (!activeId) return;

    this.sessions.update(sessions =>
      sessions.map(s => {
        if (s.id === activeId) {
          const updatedMsgs = [...s.messages, msg];
          return {
            ...s,
            messages: updatedMsgs,
            totalTokens: s.totalTokens + (msg.content.length / 4)
          };
        }
        return s;
      })
    );
    this.saveSessions();
  }

  compactSession(sessionId: string) {
    this.sessions.update(sessions =>
      sessions.map(s => {
        if (s.id === sessionId && s.messages.length > 4) {
          const recent = s.messages.slice(-4);
          const summaryMsg: ChatMessage = {
            id: 'summary-' + Date.now(),
            role: 'system',
            content: `[Compressed History]: Conversation covered AI Angular architectural setup and tool integration.`,
            timestamp: new Date()
          };
          return {
            ...s,
            messages: [summaryMsg, ...recent]
          };
        }
        return s;
      })
    );
    this.saveSessions();
  }

  private saveSessions() {
    try {
      localStorage.setItem('angular_ai_sessions', JSON.stringify(this.sessions()));
    } catch (e) {
      console.warn('Failed to persist sessions in localStorage', e);
    }
  }

  private loadSessions() {
    try {
      const stored = localStorage.getItem('angular_ai_sessions');
      if (stored) {
        this.sessions.set(JSON.parse(stored));
        if (this.sessions().length > 0) {
          this.activeSessionId.set(this.sessions()[0].id);
        }
      } else {
        this.createSession('Initial Exploration');
      }
    } catch (e) {
      this.createSession('Initial Exploration');
    }
  }
}

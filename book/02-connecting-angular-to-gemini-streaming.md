# Chapter 2: Connecting Angular to Gemini: Core Integrations & Streaming

## Technical Requirements
- Angular 19+ standalone application
- `@google/genai` or `@google/generative-ai`
- Markdown parser (`marked` or lightweight custom sanitizer)

---

## 2.1 Building the Core `GeminiService`

To provide robust, injectable AI access across the entire Angular application, we create a centralized `GeminiService`.

```typescript
import { Injectable, signal } from '@angular/core';
import { GoogleGenAI } from '@google/genai';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private aiClient: GoogleGenAI | null = null;
  
  apiKey = signal<string>(localStorage.getItem('gemini_api_key') || '');
  currentModel = signal<string>('gemini-2.5-flash');
  isInitialized = signal<boolean>(false);

  constructor() {
    if (this.apiKey()) {
      this.initClient(this.apiKey());
    }
  }

  initClient(apiKey: string) {
    this.apiKey.set(apiKey);
    localStorage.setItem('gemini_api_key', apiKey);
    this.aiClient = new GoogleGenAI({ apiKey });
    this.isInitialized.set(true);
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    if (!this.aiClient) throw new Error('Gemini client not initialized.');
    
    const response = await this.aiClient.models.generateContent({
      model: this.currentModel(),
      contents: prompt,
      config: {
        systemInstruction
      }
    });

    return response.text || '';
  }

  async *streamText(prompt: string, systemInstruction?: string): AsyncGenerator<string, void, unknown> {
    if (!this.aiClient) throw new Error('Gemini client not initialized.');

    const stream = await this.aiClient.models.generateContentStream({
      model: this.currentModel(),
      contents: prompt,
      config: {
        systemInstruction
      }
    });

    for await (const chunk of stream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  }
}
```

---

## 2.2 Streaming AI Responses with Angular Signals

Streaming eliminates user wait times by rendering tokens in real-time as they are emitted by Gemini.

```typescript
import { Component, signal, inject } from '@angular/core';
import { GeminiService, ChatMessage } from '../../core/services/gemini.service';

@Component({
  selector: 'app-streaming-chat',
  standalone: true,
  template: `
    <div class="chat-container">
      <div class="messages">
        @for (msg of messages(); track msg.id) {
          <div class="message" [class.user]="msg.role === 'user'" [class.model]="msg.role === 'model'">
            <strong>{{ msg.role === 'user' ? 'You' : 'Gemini' }}:</strong>
            <p>{{ msg.content }}</p>
            @if (msg.isStreaming) { <span class="typing-cursor">▌</span> }
          </div>
        }
      </div>

      <div class="input-row">
        <input #inputField (keyup.enter)="sendMessage(inputField.value); inputField.value = ''" placeholder="Type a message..." />
        <button (click)="sendMessage(inputField.value); inputField.value = ''">Send</button>
      </div>
    </div>
  `
})
export class StreamingChatComponent {
  private gemini = inject(GeminiService);

  messages = signal<ChatMessage[]>([]);

  async sendMessage(text: string) {
    if (!text.trim()) return;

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
    }
  }
}
```

---

## 2.3 Error Handling, Retries & Fallbacks
- Automatic backoff on HTTP 429 (Rate Limits).
- Local fallback simulation when no API key is provided during offline development.
- Graceful stream abort handling using `AbortController`.

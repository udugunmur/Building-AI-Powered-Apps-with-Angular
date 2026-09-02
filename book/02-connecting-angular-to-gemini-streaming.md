# Capítulo 2: Conectando Angular con Gemini: Integraciones principales y Streaming

## Requisitos técnicos
- Aplicación independiente (standalone) de Angular 19+
- `@google/genai` o `@google/generative-ai`
- Analizador de Markdown (`marked` o un sanitizador personalizado ligero)

---

## 2.1 Construcción del servicio principal `GeminiService`

Para proporcionar un acceso a la IA robusto e inyectable en toda la aplicación Angular, creamos un servicio centralizado `GeminiService`.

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

## 2.2 Transmisión (Streaming) de respuestas de IA con Signals de Angular

El streaming elimina los tiempos de espera del usuario al renderizar tokens en tiempo real a medida que son emitidos por Gemini.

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
            <strong>{{ msg.role === 'user' ? 'Tú' : 'Gemini' }}:</strong>
            <p>{{ msg.content }}</p>
            @if (msg.isStreaming) { <span class="typing-cursor">▌</span> }
          </div>
        }
      </div>

      <div class="input-row">
        <input #inputField (keyup.enter)="sendMessage(inputField.value); inputField.value = ''" placeholder="Escribe un mensaje..." />
        <button (click)="sendMessage(inputField.value); inputField.value = ''">Enviar</button>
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

## 2.3 Manejo de errores, reintentos y alternativas (Fallbacks)
- Retroceso exponencial automático ante errores HTTP 429 (Límites de tasa / Rate Limits).
- Simulación de respuesta alternativa local cuando no se proporciona clave de API durante el desarrollo sin conexión.
- Cancelación controlada de transmisiones mediante `AbortController`.

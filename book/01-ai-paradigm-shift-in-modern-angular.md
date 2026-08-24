# Chapter 1: The AI Paradigm Shift in Modern Angular

## Technical Requirements
- Node.js version 20 LTS or 22+
- Angular CLI version 19+ (`npm install -g @angular/cli`)
- A valid Google AI Studio API Key ([Get one here](https://aistudio.google.com/))
- IDE: Visual Studio Code with the Angular Language Service extension

---

## 1.1 Modern Angular Evolution: Signals, Zoneless, and Resource APIs

Modern Angular represents a dramatic architectural evolution focused on reactivity, performance, and developer ergonomics. The introduction of fine-grained reactivity via **Signals** (`signal()`, `computed()`, `effect()`), the move towards **Zoneless change detection**, and the asynchronous **Resource API** provide the ideal foundation for AI-native applications.

```typescript
import { Component, signal, computed, inject } from '@angular/core';

@Component({
  selector: 'app-ai-status',
  standalone: true,
  template: `
    <div class="status-badge" [class.ready]="isReady()">
      <span class="dot"></span>
      <span>Model: {{ activeModel() }} ({{ latency() }}ms)</span>
    </div>
  `
})
export class AiStatusComponent {
  activeModel = signal<string>('gemini-2.5-flash');
  latency = signal<number>(140);
  isReady = computed(() => this.latency() < 1000);
}
```

---

## 1.2 Understanding Generative AI & Google Gemini Models

Google's Gemini model family is architected natively for multimodal reasoning and agentic workflows:

- **Gemini 2.5 Pro**: Designed for complex reasoning, multi-step problem solving, and large context windows (up to 2M tokens).
- **Gemini 2.5 Flash / 2.0 Flash**: Ultra-fast, lightweight, highly cost-effective, optimized for sub-second streaming and tool calling.
- **Gemini Nano**: On-device model running locally in supported browsers via the Chrome Built-in AI APIs.

---

## 1.3 Setting Up Your Angular Workspace & Google Gen AI SDK

### Installing Dependencies
Install the official Google GenAI SDK:

```bash
npm install @google/genai
# or alternative legacy package:
npm install @google/generative-ai
```

### Environment Configuration Strategy
Create an environment definition in `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  geminiApiKey: '', // Set via runtime injection or local storage in demo mode
  defaultModel: 'gemini-2.5-flash'
};
```

---

## 1.4 Architecture of an AI-First Angular App

```
┌──────────────────────────────────────────────────────────┐
│                   Angular UI Layer                       │
│  (Signals, Modern Control Flow @if/@for, Standalone)     │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                 Core AI Services Layer                   │
│   • GeminiService (Streaming, Token Counter, Prompts)    │
│   • ToolRegistryService (Function Calling Registry)      │
│   • SessionMemoryService (Context Window, Storage)       │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│               Google Generative AI SDK                   │
│        (@google/genai -> Gemini 2.5 Pro / Flash)         │
└──────────────────────────────────────────────────────────┘
```

---

## 1.5 Hands-on Exercise: Your First Prompt Execution

Create a simple `PromptRunnerComponent` using Angular 19 signals to trigger a prompt:

```typescript
import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../core/services/gemini.service';

@Component({
  selector: 'app-prompt-runner',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="prompt-box">
      <textarea [(ngModel)]="prompt" placeholder="Ask Gemini anything..."></textarea>
      <button (click)="execute()" [disabled]="isLoading()">
        @if (isLoading()) { Thinking... } @else { Send Prompt }
      </button>

      @if (response()) {
        <div class="output">{{ response() }}</div>
      }
    </div>
  `
})
export class PromptRunnerComponent {
  private gemini = inject(GeminiService);
  
  prompt = signal<string>('Explain Angular signals in 2 sentences.');
  response = signal<string>('');
  isLoading = signal<boolean>(false);

  async execute() {
    this.isLoading.set(true);
    try {
      const res = await this.gemini.generateText(this.prompt());
      this.response.set(res);
    } catch (err: any) {
      this.response.set(`Error: ${err.message}`);
    } finally {
      this.isLoading.set(false);
    }
  }
}
```

---

## 1.6 Summary & Key Takeaways
- Angular's modern signal-based reactivity matches the asynchronous, stream-oriented nature of LLMs.
- Google Gemini provides industry-leading multimodal reasoning, fast streaming latency, and native function calling.
- Always isolate AI interactions within dedicated Angular services to ensure testability and clean separation of concerns.

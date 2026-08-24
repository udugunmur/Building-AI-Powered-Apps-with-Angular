import { Injectable, signal, computed } from '@angular/core';
import { GoogleGenAI } from '@google/genai';
import { environment } from '../../environments/environment';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  tokens?: number;
  metadata?: Record<string, any>;
}

export interface ModelOption {
  id: string;
  name: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private aiClient: GoogleGenAI | null = null;

  apiKey = signal<string>(localStorage.getItem('gemini_api_key') || environment.geminiApiKey || '');
  selectedModel = signal<string>(environment.defaultModel);
  isMockMode = signal<boolean>(!this.apiKey());
  availableModels = signal<ModelOption[]>(environment.supportedModels);
  totalTokensProcessed = signal<number>(0);
  lastLatencyMs = signal<number>(0);

  isReady = computed(() => !this.isMockMode() || true);

  constructor() {
    if (this.apiKey()) {
      this.initClient(this.apiKey());
    }
  }

  setApiKey(key: string) {
    const trimmed = key.trim();
    this.apiKey.set(trimmed);
    localStorage.setItem('gemini_api_key', trimmed);
    if (trimmed) {
      this.initClient(trimmed);
      this.isMockMode.set(false);
    } else {
      this.aiClient = null;
      this.isMockMode.set(true);
    }
  }

  setModel(modelId: string) {
    this.selectedModel.set(modelId);
  }

  private initClient(key: string) {
    try {
      this.aiClient = new GoogleGenAI({ apiKey: key });
    } catch (e) {
      console.warn('Failed to initialize GoogleGenAI client, falling back to mock mode', e);
      this.isMockMode.set(true);
    }
  }

  async generateText(prompt: string, systemInstruction?: string): Promise<string> {
    const startTime = performance.now();

    if (this.isMockMode() || !this.aiClient) {
      await new Promise(r => setTimeout(r, 600));
      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
      this.totalTokensProcessed.update(t => t + Math.round(prompt.length / 4) + 40);
      return `[Demo Mode - Gemini 2.5 Flash Response]\n\nReceived your prompt: "${prompt}".\n\nAngular with Google AI provides seamless reactivity via Signals, robust streaming, and type-safe tool calling. (Set your Google AI Studio API key in Settings to connect to live Gemini models).`;
    }

    try {
      const response = await this.aiClient.models.generateContent({
        model: this.selectedModel(),
        contents: prompt,
        config: {
          systemInstruction
        }
      });

      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
      const text = response.text || '';
      this.totalTokensProcessed.update(t => t + Math.round((prompt.length + text.length) / 4));
      return text;
    } catch (err: any) {
      console.error('Gemini API call failed:', err);
      throw new Error(`Gemini API Error: ${err.message || err}`);
    }
  }

  async *streamText(prompt: string, systemInstruction?: string): AsyncGenerator<string, void, unknown> {
    const startTime = performance.now();

    if (this.isMockMode() || !this.aiClient) {
      const mockWords = `Hello! This is a real-time streaming preview from the Gemini Angular integration. As you can see, Angular Signals update the UI smoothly token by token. You can configure your Gemini API key in the top navigation bar to execute live queries against Gemini 2.5 Flash and Pro.`.split(' ');
      
      for (const word of mockWords) {
        await new Promise(r => setTimeout(r, 60));
        yield word + ' ';
      }
      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
      this.totalTokensProcessed.update(t => t + 50);
      return;
    }

    try {
      const stream = await this.aiClient.models.generateContentStream({
        model: this.selectedModel(),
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
      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
    } catch (err: any) {
      console.error('Gemini stream failed:', err);
      throw new Error(`Stream Error: ${err.message || err}`);
    }
  }

  async generateMultimodal(prompt: string, base64Data: string, mimeType: string): Promise<string> {
    const startTime = performance.now();

    if (this.isMockMode() || !this.aiClient) {
      await new Promise(r => setTimeout(r, 800));
      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
      return `[Demo Vision Inspection]\n\nImage Format: ${mimeType}\nDimensions & Payload: ${Math.round(base64Data.length * 0.75 / 1024)} KB\n\nIdentified visual components:\n- Primary subject: Well-structured technical UI component / diagram\n- High clarity and contrast detected\n- Gemini Multimodal Vision accurately extracts text, barcodes, UI layouts, and defects.`;
    }

    try {
      const response = await this.aiClient.models.generateContent({
        model: this.selectedModel(),
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  data: base64Data,
                  mimeType
                }
              }
            ]
          }
        ]
      });

      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
      return response.text || '';
    } catch (err: any) {
      throw new Error(`Multimodal Error: ${err.message || err}`);
    }
  }

  async generateStructured<T = any>(prompt: string, schema: any): Promise<T> {
    const startTime = performance.now();

    if (this.isMockMode() || !this.aiClient) {
      await new Promise(r => setTimeout(r, 500));
      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
      return {
        vendorName: 'Acme Cloud Services Inc.',
        invoiceNumber: 'INV-2026-8891',
        invoiceDate: '2026-08-24',
        lineItems: [
          { description: 'Cloud AI Compute Units (Gemini 2.5)', quantity: 250, unitPrice: 0.12, total: 30.00 },
          { description: 'Angular SSR Hosting Tier', quantity: 1, unitPrice: 45.00, total: 45.00 }
        ],
        subtotal: 75.00,
        tax: 7.50,
        grandTotal: 82.50
      } as unknown as T;
    }

    try {
      const response = await this.aiClient.models.generateContent({
        model: this.selectedModel(),
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema
        }
      });

      this.lastLatencyMs.set(Math.round(performance.now() - startTime));
      const parsed = JSON.parse(response.text || '{}');
      return parsed as T;
    } catch (err: any) {
      throw new Error(`Structured Output Error: ${err.message || err}`);
    }
  }
}

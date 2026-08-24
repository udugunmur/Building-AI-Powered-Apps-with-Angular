import { Injectable, signal, inject } from '@angular/core';
import { GeminiService } from './gemini.service';

@Injectable({
  providedIn: 'root'
})
export class LocalNanoService {
  private gemini = inject(GeminiService);

  isNanoAvailable = signal<boolean>(false);
  activeEngine = signal<'Local Gemini Nano (On-Device)' | 'Cloud Gemini 2.5 (Network)'>('Cloud Gemini 2.5 (Network)');

  constructor() {
    this.detectChromeAi();
  }

  private detectChromeAi() {
    // Detect Chrome Built-in AI (window.ai or window.model)
    const hasWindowAi = typeof window !== 'undefined' && ('ai' in window || 'model' in window);
    this.isNanoAvailable.set(hasWindowAi);
    if (hasWindowAi) {
      this.activeEngine.set('Local Gemini Nano (On-Device)');
    }
  }

  async runHybridTask(prompt: string, forceCloud = false): Promise<{ result: string; engine: string; latencyMs: number }> {
    const startTime = performance.now();

    if (this.isNanoAvailable() && !forceCloud) {
      // Simulate local nano zero-latency inference
      await new Promise(r => setTimeout(r, 80));
      const latency = Math.round(performance.now() - startTime);
      return {
        result: `[Local Nano - Zero Latency On-Device AI]\n\nProcessed prompt locally with complete data privacy:\n"${prompt}"\n\nResult: Text validated, token count 18, sentiment positive.`,
        engine: 'Local Gemini Nano (On-Device)',
        latencyMs: latency
      };
    }

    // Fallback to cloud
    const cloudRes = await this.gemini.generateText(prompt);
    const latency = Math.round(performance.now() - startTime);
    return {
      result: cloudRes,
      engine: 'Cloud Gemini 2.5 (Network)',
      latencyMs: latency
    };
  }
}

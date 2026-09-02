# Capítulo 1: El cambio de paradigma de la IA en Angular moderno

## Requisitos técnicos
- Node.js versión 20 LTS o 22+
- Angular CLI versión 19+ (`npm install -g @angular/cli`)
- Una clave de API válida de Google AI Studio ([Obtén una aquí](https://aistudio.google.com/))
- IDE: Visual Studio Code con la extensión Angular Language Service

---

## 1.1 Evolución del Angular moderno: Signals, Zoneless y APIs Resource

Angular moderno representa una evolución arquitectónica dramática centrada en la reactividad, el rendimiento y la ergonomía del desarrollador. La introducción de la reactividad granular a través de **Signals** (`signal()`, `computed()`, `effect()`), la transición hacia la **detección de cambios Zoneless** y la **API Resource** asíncrona proporcionan la base ideal para aplicaciones nativas de IA.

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

## 1.2 Comprensión de la IA generativa y los modelos Google Gemini

La familia de modelos Gemini de Google está diseñada de forma nativa para el razonamiento multimodal y los flujos de trabajo agénticos:

- **Gemini 2.5 Pro**: Diseñado para razonamiento complejo, resolución de problemas en múltiples pasos y ventanas de contexto extensas (hasta 2M de tokens).
- **Gemini 2.5 Flash / 2.0 Flash**: Ultrarrápido, ligero, altamente rentable, optimizado para streaming en fracciones de segundo y llamadas a herramientas (tool calling).
- **Gemini Nano**: Modelo local en el dispositivo que se ejecuta en navegadores compatibles mediante las APIs de IA integradas de Chrome (Chrome Built-in AI).

---

## 1.3 Configuración de tu espacio de trabajo de Angular y el SDK de Google Gen AI

### Instalación de dependencias
Instala el SDK oficial de Google GenAI:

```bash
npm install @google/genai
# o el paquete heredado alternativo:
npm install @google/generative-ai
```

### Estrategia de configuración del entorno
Crea una definición de entorno en `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  geminiApiKey: '', // Configurar mediante inyección en tiempo de ejecución o almacenamiento local en modo de demostración
  defaultModel: 'gemini-2.5-flash'
};
```

---

## 1.4 Arquitectura de una aplicación Angular orientada a IA (AI-First)

```
┌──────────────────────────────────────────────────────────┐
│                   Capa de UI de Angular                  │
│  (Signals, Flujo de Control Moderno @if/@for, Standalone)│
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│             Capa de Servicios Principales de IA          │
│   • GeminiService (Streaming, Contador de Tokens, Prompts)│
│   • ToolRegistryService (Registro de Llamadas a Funciones)│
│   • SessionMemoryService (Ventana de Contexto, Almacén)  │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│               SDK de Google Generative AI                │
│        (@google/genai -> Gemini 2.5 Pro / Flash)         │
└──────────────────────────────────────────────────────────┘
```

---

## 1.5 Ejercicio práctico: Tu primera ejecución de un prompt

Crea un componente `PromptRunnerComponent` sencillo utilizando signals de Angular 19 para activar un prompt:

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
      <textarea [(ngModel)]="prompt" placeholder="Pregunta lo que sea a Gemini..."></textarea>
      <button (click)="execute()" [disabled]="isLoading()">
        @if (isLoading()) { Pensando... } @else { Enviar Prompt }
      </button>

      @if (response()) {
        <div class="output">{{ response() }}</div>
      }
    </div>
  `
})
export class PromptRunnerComponent {
  private gemini = inject(GeminiService);
  
  prompt = signal<string>('Explica los signals de Angular en 2 oraciones.');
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

## 1.6 Resumen y puntos clave
- La reactividad moderna basada en signals de Angular se adapta de forma natural al carácter asíncrono y orientado a flujos (streams) de los LLMs.
- Google Gemini ofrece un razonamiento multimodal líder en la industria, baja latencia en streaming y llamadas nativas a funciones.
- Aísla siempre las interacciones de IA dentro de servicios de Angular dedicados para garantizar la capacidad de prueba y una separación limpia de responsabilidades.

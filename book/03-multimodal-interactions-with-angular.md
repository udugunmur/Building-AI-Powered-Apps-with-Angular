# Capítulo 3: Interacciones multimodales con Angular

## Requisitos técnicos
- Componentes independientes (standalone) de Angular 19+
- API MediaDevices del navegador (Cámara / Micrófono)
- Utilidades de serialización binaria a Base64

---

## 3.1 Comprensión de la ingesta multimodal en Gemini

Gemini comprende y fusiona de forma nativa diversas modalidades, incluidas imágenes de alta resolución, clips de video, pistas de audio y documentos PDF.

En aplicaciones web, las imágenes y los archivos se convierten en partes `inlineData`:

```typescript
export interface InlineDataPart {
  inlineData: {
    data: string; // Cadena codificada en Base64 sin el prefijo data:image/png;base64,
    mimeType: string;
  };
}
```

---

## 3.2 Construcción de un componente de inspección de imágenes de arrastrar y soltar (Drag & Drop)

```typescript
import { Component, signal, inject } from '@angular/core';
import { GeminiService } from '../../core/services/gemini.service';

@Component({
  selector: 'app-multimodal-inspector',
  standalone: true,
  template: `
    <div class="inspector-card">
      <div class="upload-zone" (drop)="onDrop($event)" (dragover)="$event.preventDefault()">
        @if (imagePreview()) {
          <img [src]="imagePreview()" alt="Vista previa" class="preview-img"/>
        } @else {
          <p>Arrastra y suelta una imagen o haz clic para subir</p>
        }
        <input type="file" (change)="onFileSelected($event)" accept="image/*" />
      </div>

      <div class="analysis-panel">
        <button (click)="analyzeImage()" [disabled]="!imageBase64() || isAnalyzing()">
          {{ isAnalyzing() ? 'Analizando con Gemini Vision...' : 'Analizar Imagen' }}
        </button>

        @if (analysisResult()) {
          <div class="result-box">
            <h4>Resultados de la inspección visual:</h4>
            <p>{{ analysisResult() }}</p>
          </div>
        }
      </div>
    </div>
  `
})
export class MultimodalInspectorComponent {
  private gemini = inject(GeminiService);

  imagePreview = signal<string | null>(null);
  imageBase64 = signal<string | null>(null);
  mimeType = signal<string>('image/jpeg');
  isAnalyzing = signal<boolean>(false);
  analysisResult = signal<string>('');

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) this.processFile(file);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files.length) {
      this.processFile(event.dataTransfer.files[0]);
    }
  }

  private processFile(file: File) {
    this.mimeType.set(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const fullDataUrl = reader.result as string;
      this.imagePreview.set(fullDataUrl);
      const base64Data = fullDataUrl.split(''+''+,+''+'')[1];
      this.imageBase64.set(base64Data);
    };
    reader.readAsDataURL(file);
  }

  async analyzeImage() {
    if (!this.imageBase64()) return;
    this.isAnalyzing.set(true);

    try {
      const prompt = 'Inspecciona esta imagen a fondo. Identifica objetos, defectos, texto y proporciona información estructurada.';
      const res = await this.gemini.generateMultimodal(prompt, this.imageBase64()!, this.mimeType());
      this.analysisResult.set(res);
    } catch (err: any) {
      this.analysisResult.set(`Error de análisis: ${err.message}`);
    } finally {
      this.isAnalyzing.set(false);
    }
  }
}
```

---

## 3.3 Procesamiento de PDFs y documentos

Gemini puede procesar documentos PDF de múltiples páginas de forma nativa pasando `application/pdf` en `inlineData`, lo que permite el resumen instantáneo de documentos, la auditoría de contratos y la extracción de tablas directamente desde los archivos del cliente.

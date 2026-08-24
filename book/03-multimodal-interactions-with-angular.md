# Chapter 3: Multimodal Interactions with Angular

## Technical Requirements
- Angular 19+ standalone components
- Browser MediaDevices API (Camera / Microphone)
- Base64 binary serialization utilities

---

## 3.1 Understanding Multimodal Ingestion in Gemini

Gemini natively understands and fuses diverse modalities including high-resolution images, video clips, audio tracks, and PDF documents.

In web applications, images and files are converted into `inlineData` parts:

```typescript
export interface InlineDataPart {
  inlineData: {
    data: string; // Base64 encoded string without data:image/png;base64, prefix
    mimeType: string;
  };
}
```

---

## 3.2 Building a Drag-and-Drop Image Inspector Component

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
          <img [src]="imagePreview()" alt="Preview" class="preview-img"/>
        } @else {
          <p>Drag & drop an image or click to upload</p>
        }
        <input type="file" (change)="onFileSelected($event)" accept="image/*" />
      </div>

      <div class="analysis-panel">
        <button (click)="analyzeImage()" [disabled]="!imageBase64() || isAnalyzing()">
          {{ isAnalyzing() ? 'Analyzing with Gemini Vision...' : 'Analyze Image' }}
        </button>

        @if (analysisResult()) {
          <div class="result-box">
            <h4>Vision Inspection Insights:</h4>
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
      const base64Data = fullDataUrl.split(',')[1];
      this.imageBase64.set(base64Data);
    };
    reader.readAsDataURL(file);
  }

  async analyzeImage() {
    if (!this.imageBase64()) return;
    this.isAnalyzing.set(true);

    try {
      const prompt = 'Inspect this image thoroughly. Identify objects, defects, text, and provide structured insights.';
      const res = await this.gemini.generateMultimodal(prompt, this.imageBase64()!, this.mimeType());
      this.analysisResult.set(res);
    } catch (err: any) {
      this.analysisResult.set(`Analysis error: ${err.message}`);
    } finally {
      this.isAnalyzing.set(false);
    }
  }
}
```

---

## 3.3 Processing PDFs and Documents

Gemini can digest multi-page PDF documents natively by passing `application/pdf` in `inlineData`, enabling instant document summarization, contract auditing, and table extraction directly from client files.

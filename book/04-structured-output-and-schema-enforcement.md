# Capítulo 4: Salida estructurada y validación de esquemas con Zod y TypeScript

## Requisitos técnicos
- Formularios reactivos de Angular 19+ (`ReactiveFormsModule`)
- `zod` para definición y validación de esquemas en tiempo de ejecución
- Soporte de esquema de respuesta JSON en el SDK de Google Gen AI

---

## 4.1 Eliminación de alucinaciones con esquemas JSON garantizados

La ingeniería de prompts tradicional que solicita "Por favor devuelve JSON válido" a menudo produce cadenas mal formadas, delimitadores de markdown no deseados (````json ... ````) o campos faltantes.

Gemini admite **Salidas Estructuradas Estrictas** (Strict Structured Outputs) donde la decodificación de tokens del modelo está matemáticamente restringida por un esquema JSON.

```typescript
import { Type } from '@google/genai';

export const InvoiceSchema = {
  type: Type.OBJECT,
  properties: {
    vendorName: { type: Type.STRING },
    invoiceNumber: { type: Type.STRING },
    invoiceDate: { type: Type.STRING },
    lineItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
          unitPrice: { type: Type.NUMBER },
          total: { type: Type.NUMBER }
        },
        required: ['description', 'quantity', 'unitPrice', 'total']
      }
    },
    subtotal: { type: Type.NUMBER },
    tax: { type: Type.NUMBER },
    grandTotal: { type: Type.NUMBER }
  },
  required: ['vendorName', 'invoiceNumber', 'lineItems', 'grandTotal']
};
```

---

## 4.2 Autocompletado de formularios reactivos en Angular

Mediante salidas estructuradas, un recibo de texto no estructurado o una imagen de factura puede completar automáticamente y al instante los controles de formulario tipados de Angular:

```typescript
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GeminiService } from '../../core/services/gemini.service';
import { InvoiceSchema } from '.\+/invoice.schema\;

@Component({
  selector: 'app-smart-invoice-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <input formControlName="vendorName" placeholder="Proveedor" />
      <input formControlName="invoiceNumber" placeholder="Nº de Factura" />
      <input formControlName="grandTotal" type="number" placeholder="Total" />
    </form>
  `
})
export class SmartInvoiceFormComponent {
  private fb = inject(FormBuilder);
  private gemini = inject(GeminiService);

  form = this.fb.group({
    vendorName: ['', Validators.required],
    invoiceNumber: ['', Validators.required],
    grandTotal: [0, Validators.required]
  });

  async extractFromText(rawText: string) {
    const data = await this.gemini.generateStructured(rawText, InvoiceSchema);
    this.form.patchValue(data);
  }
}
```

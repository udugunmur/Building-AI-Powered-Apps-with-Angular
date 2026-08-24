# Chapter 4: Structured Output & Schema Enforcement with Zod and TypeScript

## Technical Requirements
- Angular 19+ Reactive Forms (`ReactiveFormsModule`)
- `zod` for runtime schema definition and validation
- Google Gen AI SDK JSON response schema support

---

## 4.1 Eliminating Hallucinations with Guaranteed JSON Schemas

Traditional prompt engineering requesting "Please return valid JSON" often results in malformed strings, unwanted markdown ticks (````json ... ````), or missing fields.

Gemini supports **Strict Structured Outputs** where the model's token decoding is mathematically constrained by a JSON Schema.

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

## 4.2 Auto-Populating Angular Reactive Forms

Using structured outputs, an unstructured text receipt or invoice image can instantly auto-populate typed Angular form controls:

```typescript
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GeminiService } from '../../core/services/gemini.service';
import { InvoiceSchema } from './invoice.schema';

@Component({
  selector: 'app-smart-invoice-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form">
      <input formControlName="vendorName" placeholder="Vendor" />
      <input formControlName="invoiceNumber" placeholder="Invoice #" />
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

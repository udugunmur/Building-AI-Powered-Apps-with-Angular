import { Component, signal, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { GeminiService } from '../../core/gemini.service';

@Component({
  selector: 'app-structured-forms',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  template: `
    <div class="feature-page">
      <div class="page-header">
        <div>
          <span class="badge badge-success">Chapter 4</span>
          <h2>Structured Output & Schema-Enforced Forms</h2>
        </div>
      </div>

      <div class="forms-grid">
        <!-- Input Raw Text -->
        <div class="panel">
          <h3>1. Unstructured Input Text</h3>
          <p class="desc">Paste an unstructured email or text snippet describing an invoice or order:</p>
          <textarea [(ngModel)]="rawText" rows="7" class="raw-input"></textarea>
          <button (click)="extractStructured()" [disabled]="isExtracting()" class="btn-extract">
            {{ isExtracting() ? 'Extracting via JSON Schema...' : 'Extract & Auto-Fill Angular Form' }}
          </button>
        </div>

        <!-- Typed Reactive Form -->
        <div class="panel">
          <h3>2. Auto-Populated Angular Reactive Form</h3>
          <form [formGroup]="invoiceForm" class="invoice-form">
            <div class="form-row">
              <div class="form-group">
                <label>Vendor Name</label>
                <input formControlName="vendorName" type="text" />
              </div>
              <div class="form-group">
                <label>Invoice Number</label>
                <input formControlName="invoiceNumber" type="text" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Invoice Date</label>
                <input formControlName="invoiceDate" type="date" />
              </div>
              <div class="form-group">
                <label>Grand Total ($)</label>
                <input formControlName="grandTotal" type="number" />
              </div>
            </div>

            <div class="items-preview">
              <label>Extracted Line Items ({{ extractedItems().length }})</label>
              <div class="items-table">
                @for (item of extractedItems(); track item.description) {
                  <div class="item-row">
                    <span>{{ item.description }}</span>
                    <span>{{ item.quantity }}x</span>
                    <span>\${{ item.total }}</span>
                  </div>
                }
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-page { display: flex; flex-direction: column; gap: 20px; }
    .page-header h2 { font-size: 1.5rem; color: #fff; margin-top: 4px; }
    .forms-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .panel {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .panel h3 { font-size: 1.1rem; color: #fff; }
    .desc { font-size: 0.85rem; color: var(--text-muted); }
    .raw-input { width: 100%; resize: vertical; }
    .btn-extract {
      background: var(--success);
      color: #0b0f19;
      font-weight: 700;
      padding: 12px;
      border-radius: 8px;
    }
    .invoice-form { display: flex; flex-direction: column; gap: 14px; }
    .form-row { display: flex; gap: 14px; }
    .form-group { flex: 1; display: flex; flex-direction: column; gap: 6px; }
    .form-group label, .items-preview label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); }
    .items-table {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px;
      margin-top: 6px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .item-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 4px;
    }
    @media (max-width: 860px) { .forms-grid { grid-template-columns: 1fr; } }
  `]
})
export class StructuredFormsComponent {
  private fb = inject(FormBuilder);
  private gemini = inject(GeminiService);

  rawText = `Hi Team, please find invoice INV-2026-8891 from Acme Cloud Services Inc. dated August 24, 2026. The bill contains 250 Cloud AI Compute Units (Gemini 2.5) at $0.12 each ($30.00 total) and 1 Angular SSR Hosting Tier for $45.00. Subtotal is $75.00, with $7.50 tax, bringing the grand total to $82.50.`;

  isExtracting = signal<boolean>(false);
  extractedItems = signal<any[]>([]);

  invoiceForm = this.fb.group({
    vendorName: ['', Validators.required],
    invoiceNumber: ['', Validators.required],
    invoiceDate: ['2026-08-24', Validators.required],
    grandTotal: [0, Validators.required]
  });

  async extractStructured() {
    this.isExtracting.set(true);
    try {
      const schema = {
        type: 'OBJECT',
        properties: {
          vendorName: { type: 'STRING' },
          invoiceNumber: { type: 'STRING' },
          invoiceDate: { type: 'STRING' },
          grandTotal: { type: 'NUMBER' },
          lineItems: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                description: { type: 'STRING' },
                quantity: { type: 'NUMBER' },
                unitPrice: { type: 'NUMBER' },
                total: { type: 'NUMBER' }
              }
            }
          }
        },
        required: ['vendorName', 'invoiceNumber', 'grandTotal']
      };

      const prompt = `Extract all invoice properties from the following text according to schema:\n${this.rawText}`;
      const data = await this.gemini.generateStructured<any>(prompt, schema);

      this.invoiceForm.patchValue({
        vendorName: data.vendorName || '',
        invoiceNumber: data.invoiceNumber || '',
        invoiceDate: data.invoiceDate || '2026-08-24',
        grandTotal: data.grandTotal || 0
      });

      this.extractedItems.set(data.lineItems || []);
    } catch (e: any) {
      console.error(e);
    } finally {
      this.isExtracting.set(false);
    }
  }
}

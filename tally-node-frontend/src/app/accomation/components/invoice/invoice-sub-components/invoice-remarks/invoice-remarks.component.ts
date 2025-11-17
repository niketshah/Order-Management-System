import { Component, inject } from '@angular/core';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { FloatLabelModule } from 'primeng/floatlabel';
import { TextareaModule } from 'primeng/textarea';
import { ControlContainer, FormControl, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
@Component({
  selector: 'app-invoice-remarks',
  imports: [FloatLabelModule, TextareaModule, ReactiveFormsModule, PanelModule],
  templateUrl: './invoice-remarks.component.html',
  styleUrl: './invoice-remarks.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class InvoiceRemarksComponent {
  formService = inject(InvoiceFormService);

  get remarksControl() {
    return this.formService.invoiceForm.get('remarks') as FormControl;
  }
}

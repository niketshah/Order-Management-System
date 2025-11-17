import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { ReactiveFormsModule, FormsModule, FormGroupDirective, ControlContainer } from '@angular/forms';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { PanelModule } from 'primeng/panel';
import { InputTextModule } from 'primeng/inputtext';
import { IInvoiceForm } from '../../../../../shared/models/invoice.model';
@Component({
  selector: 'app-other-details',
  imports: [CommonModule, ReactiveFormsModule, FormsModule, PanelModule, InputTextModule, InputComponent],
  templateUrl: './other-details.component.html',
  styleUrl: './other-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class OtherDetailsComponent implements OnInit {
  _formService = inject(InvoiceFormService);

  ngOnInit(): void {}

  getBasicDetailForm(controlName: keyof IInvoiceForm) {
    return this._formService.getControls(controlName);
  }
}

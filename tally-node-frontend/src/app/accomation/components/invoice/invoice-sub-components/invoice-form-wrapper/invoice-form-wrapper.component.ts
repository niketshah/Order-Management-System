import { Component, inject, Input } from '@angular/core';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { InvoiceItemDetailsComponent } from '../invoice-item-details/invoice-item-details.component';
import { OtherDetailsComponent } from '../other-details/other-details.component';
import { InvoiceRemarksComponent } from '../invoice-remarks/invoice-remarks.component';
import { InvoiceHeaderComponent } from '../invoice-header/invoice-header.component';
import { InvoiceBasicDetails } from '../invoice-basic-details/invoice-basic-details.component';
import { InvoiceAdditionalDetailsComponent } from '../invoice-additional-details/invoice-additional-details.component';
import { InvoiceTcsDetailsComponent } from '../invoice-tcs-details/invoice-tcs-details.component';
import { ButtonTabsComponent } from '../../../../../shared/components/button-tabs/button-tabs.component';
import { IButtonTypeModel } from '../../../../../shared/models/common.model';
import { EInvoiceModuleType } from '../../../../../shared/models/invoice.model';
@Component({
  selector: 'app-invoice-form-wrapper',
  imports: [
    InvoiceBasicDetails,
    ReactiveFormsModule,
    InvoiceAdditionalDetailsComponent,
    InvoiceItemDetailsComponent,
    OtherDetailsComponent,
    InvoiceRemarksComponent,
    InvoiceHeaderComponent,
    InvoiceTcsDetailsComponent,
    ButtonTabsComponent
  ],
  templateUrl: './invoice-form-wrapper.component.html',
  styleUrl: './invoice-form-wrapper.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class InvoiceFormWrapperComponent {
  _formService = inject(InvoiceFormService);

  options: IButtonTypeModel[] = [
    { value: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM, label: 'Without and Journal' },
    { value: EInvoiceModuleType.WITH_ITEM, label: 'With Item' }
  ];
}

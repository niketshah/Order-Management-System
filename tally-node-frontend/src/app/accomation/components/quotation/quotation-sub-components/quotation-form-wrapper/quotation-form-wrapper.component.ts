import { Component, inject, Input } from '@angular/core';
import { ButtonTabsComponent } from '../../../../../shared/components/button-tabs/button-tabs.component';
import { IButtonTypeModel } from '../../../../../shared/models/common.model';
import { ReactiveFormsModule } from '@angular/forms';
import { QuotationBasicDetailsComponent } from '../quotation-basic-details/quotation-basic-details.component';
import { QuotationItemDetailsComponent } from '../quotation-item-details/quotation-item-details.component';
import { QuotationAdditionalDetailsComponent } from '../quotation-additional-details/quotation-additional-details.component';
import { EQuotationType } from '../../../../../shared/models/quotation.model';
import { QuotationFormService } from '../../../../services/quotation-form.service';

@Component({
  selector: 'app-quotation-form-wrapper',
  imports: [ButtonTabsComponent, ReactiveFormsModule, QuotationBasicDetailsComponent, QuotationItemDetailsComponent, QuotationAdditionalDetailsComponent],
  templateUrl: './quotation-form-wrapper.component.html',
  styleUrl: './quotation-form-wrapper.component.scss'
})
export class QuotationFormWrapperComponent {
  _formService = inject(QuotationFormService);

  options: IButtonTypeModel[] = [
    { value: EQuotationType.WITHOUT_JOURNAL_ITEM, label: 'Without and Journal' },
    { value: EQuotationType.WITH_ITEM, label: 'With Item' }
  ];
}

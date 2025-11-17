import { Component, inject, Input } from '@angular/core';
import { ButtonTabsComponent } from '../../../../../shared/components/button-tabs/button-tabs.component';
import { SalesFormService } from '../../../../services/sales-form.service';
import { IButtonTypeModel } from '../../../../../shared/models/common.model';
import { ESaleType } from '../../../../../shared/models/sales.model';
import { ReactiveFormsModule } from '@angular/forms';
import { SalesBasicDetailsComponent } from '../sales-basic-details/sales-basic-details.component';
import { SalesItemDetailsComponent } from '../sales-item-details/sales-item-details.component';
import { SalesAdditionalDetailsComponent } from '../sales-additional-details/sales-additional-details.component';
import { SalesGstDetailsComponent } from '../sales-gst-details/sales-gst-details.component';
import { SalesTcsTdsDetailsComponent } from '../sales-tcs-tds-details/sales-tcs-tds-details.component';
import { SalesNarrationComponent } from '../sales-narration/sales-narration.component';

@Component({
  selector: 'app-sales-form-wrapper',
  imports: [
    ButtonTabsComponent,
    ReactiveFormsModule,
    SalesBasicDetailsComponent,
    SalesItemDetailsComponent,
    SalesAdditionalDetailsComponent,
    SalesGstDetailsComponent,
    SalesTcsTdsDetailsComponent,
    SalesNarrationComponent
  ],
  templateUrl: './sales-form-wrapper.component.html',
  styleUrl: './sales-form-wrapper.component.scss'
})
export class SalesFormWrapperComponent {
  @Input() isFullScreen: boolean = false;
  _formService = inject(SalesFormService);

  options: IButtonTypeModel[] = [
    { value: ESaleType.WITHOUT_ITEM, label: 'Without Item' },
    { value: ESaleType.WITH_ITEM, label: 'With Item' },
    { value: ESaleType.JOURNAL, label: 'Journal' }
  ];
}

import { Component, inject, Input } from '@angular/core';
import { ExpenseFormService } from '../../../../services/expense-form.service';
import { EExpenseType, IButtonTypeModel } from '../../../../../shared/models/common.model';
import { ButtonTabsComponent } from '../../../../../shared/components/button-tabs/button-tabs.component';
import { ExpenseItemDetailsComponent } from '../expense-item-details/expense-item-details.component';
import { ExpenseTcsTdsDetailsComponent } from '../expense-tcs-tds-details/expense-tcs-tds-details.component';
import { ExpenseNarrationComponent } from '../expense-narration/expense-narration.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ExpenseAdditionalDetailsComponent } from '../expense-additional-details/expense-additional-details.component';
import { ExpenseBasicDetailsComponent } from '../expense-basic-details/expense-basic-details.component';
import { ExpenseGstDetailsComponent } from '../expense-gst-details/expense-gst-details.component';

@Component({
  selector: 'app-expense-form-wrapper',
  imports: [
    ButtonTabsComponent,
    ReactiveFormsModule,
    ExpenseItemDetailsComponent,
    ExpenseAdditionalDetailsComponent,
    ExpenseBasicDetailsComponent,
    ExpenseGstDetailsComponent,
    ExpenseNarrationComponent,
    ExpenseTcsTdsDetailsComponent
  ],
  templateUrl: './expense-form-wrapper.component.html',
  styleUrl: './expense-form-wrapper.component.scss'
})
export class ExpenseFormWrapperComponent {
  @Input() isFullScreen: boolean = false;
  _formService = inject(ExpenseFormService);

  options: IButtonTypeModel[] = [
    { value: EExpenseType.WITHOUT_ITEM, label: 'Without Item Invoice' },
    { value: EExpenseType.WITH_ITEM, label: 'With Item Invoice' },
    { value: EExpenseType.JOURNAL, label: 'Journal' }
  ];
}

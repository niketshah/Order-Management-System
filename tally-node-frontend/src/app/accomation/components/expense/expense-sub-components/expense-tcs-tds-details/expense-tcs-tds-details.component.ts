import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { ReactiveFormsModule, ControlContainer, FormGroupDirective } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ExpenseFormService } from '../../../../services/expense-form.service';
import { ToolbarModule } from 'primeng/toolbar';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { ILedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ELedgerType } from '../../../../../shared/models/ledger.model';
import { TagModule } from 'primeng/tag';
import { AsyncPipe } from '@angular/common';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-expense-tcs-tds-details',
  imports: [
    ReactiveFormsModule,
    PanelModule,
    TableModule,
    TagModule,
    TooltipModule,
    TableInputComponent,
    ToolbarModule,
    LedgerSelectComponent,
    AsyncPipe,
    ButtonComponent,
    FormatDecimalPipe
  ],
  templateUrl: './expense-tcs-tds-details.component.html',
  styleUrl: './expense-tcs-tds-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class ExpenseTcsTdsDetailsComponent implements OnInit, OnDestroy {
  @Input({ required: true }) formLabel!: 'tcs' | 'tds';
  @Input({ required: true }) header!: string;
  _formService = inject(ExpenseFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _store = inject(Store);
  subscriptions: Subscription[] = [];
  ledgerData: ILedgerDataModel[] = [];
  buttonType = EButtonType;
  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.GST_LEDGER_EXPENSE]).subscribe((res) => {
        this.ledgerData = res[ELedgerType.GST_LEDGER_EXPENSE];
      })
    );
  }

  get tdsTcsItems() {
    if (this.formLabel === 'tds') return this._formService.expenseTdsDetailsForm;
    return this._formService.expenseTcsDetailsForm;
  }

  addNewItem() {
    if (this.formLabel === 'tds') {
      this._formService.addExpenseTdsDetails();
    } else {
      this._formService.addExpenseTcsDetails();
    }
  }

  removeItem(index: number) {
    if (this.formLabel === 'tds') {
      this._formService.removeExpenseTdsDetails(index);
    } else {
      this._formService.removeExpenseTcsDetails(index);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

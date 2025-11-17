import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ReactiveFormsModule, ControlContainer, FormGroupDirective } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ExpenseFormService } from '../../../../services/expense-form.service';
import { ToolbarModule } from 'primeng/toolbar';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { AsyncPipe } from '@angular/common';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { Subscription } from 'rxjs';
import { TagModule } from 'primeng/tag';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-expense-gst-details',
  imports: [
    ReactiveFormsModule,
    PanelModule,
    TableModule,
    TagModule,
    ButtonModule,
    AsyncPipe,
    TooltipModule,
    TableInputComponent,
    ToolbarModule,
    LedgerSelectComponent,
    FormatDecimalPipe
  ],
  templateUrl: './expense-gst-details.component.html',
  styleUrl: './expense-gst-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class ExpenseGstDetailsComponent implements OnInit, OnDestroy {
  _formService = inject(ExpenseFormService);
  _masterDataService = inject(MasterDataService);
  _ledgerMapper = inject(LedgerMapperService);
  _store = inject(Store);
  ledgerData: ILedger[] = [];
  subscriptions: Subscription[] = [];

  ngOnInit() {
    this._store.select(selectMasterData).subscribe((masterData) => {
      const ledgers = this._masterDataService.getMasterData(masterData, EMasterDataType.LEDGERS);
      this.ledgerData = ledgers;
    });
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.GST_LEDGER_EXPENSE]).subscribe((res) => {
        this.ledgerData = res[ELedgerType.GST_LEDGER_EXPENSE];
      })
    );
  }

  get gstItems() {
    return this._formService.expenseGstDetailsForm;
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

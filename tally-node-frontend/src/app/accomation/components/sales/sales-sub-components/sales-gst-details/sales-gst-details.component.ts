import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { TagModule } from 'primeng/tag';
import { SalesFormService } from '../../../../services/sales-form.service';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ILedger, ELedgerType } from '../../../../../shared/models/ledger.model';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { ControlContainer, FormGroupDirective } from '@angular/forms';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-sales-gst-details',
  imports: [PanelModule, TableModule, ToolbarModule, TagModule, AsyncPipe, LedgerSelectComponent, TableInputComponent, FormatDecimalPipe],
  templateUrl: './sales-gst-details.component.html',
  styleUrl: './sales-gst-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class SalesGstDetailsComponent {
  _formService = inject(SalesFormService);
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
      this._ledgerMapper.getLedgers$([ELedgerType.GST_LEDGER_SALES]).subscribe((res) => {
        this.ledgerData = res[ELedgerType.GST_LEDGER_SALES];
      })
    );
  }

  get gstItems() {
    return this._formService.salesGstDetailsForm;
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

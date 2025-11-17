import { Component, inject, Input } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { SalesFormService } from '../../../../services/sales-form.service';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ELedgerType } from '../../../../../shared/models/ledger.model';
import { ILedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { AsyncPipe } from '@angular/common';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-sales-tcs-tds-details',
  imports: [
    PanelModule,
    TableModule,
    TooltipModule,
    ReactiveFormsModule,
    AsyncPipe,
    ToolbarModule,
    TagModule,
    TableInputComponent,
    LedgerSelectComponent,
    ButtonComponent,
    FormatDecimalPipe
  ],
  templateUrl: './sales-tcs-tds-details.component.html',
  styleUrl: './sales-tcs-tds-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class SalesTcsTdsDetailsComponent {
  @Input({ required: true }) formLabel!: 'tcs' | 'tds';
  @Input({ required: true }) header!: string;
  _formService = inject(SalesFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _store = inject(Store);
  buttonType = EButtonType;
  subscriptions: Subscription[] = [];
  ledgerData: ILedgerDataModel[] = [];

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.GST_LEDGER_SALES]).subscribe((res) => {
        this.ledgerData = res[ELedgerType.GST_LEDGER_SALES];
      })
    );
  }

  get tdsTcsItems() {
    if (this.formLabel === 'tds') return this._formService.salesTdsDetailsForm;
    return this._formService.salesTcsDetailsForm;
  }

  addNewItem() {
    if (this.formLabel === 'tds') {
      this._formService.addSalesTdsDetails();
    } else {
      this._formService.addSalesTcsDetails();
    }
  }

  removeItem(index: number) {
    if (this.formLabel === 'tds') {
      this._formService.removeSalesTdsDetails(index);
    } else {
      this._formService.removeSalesTcsDetails(index);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

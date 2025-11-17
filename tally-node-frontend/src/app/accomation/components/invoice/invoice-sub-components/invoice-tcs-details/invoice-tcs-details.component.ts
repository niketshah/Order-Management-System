import { Component, inject, Input } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { ILedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { AsyncPipe } from '@angular/common';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';

@Component({
  selector: 'app-invoice-tcs-details',
  imports: [PanelModule, TableModule, TooltipModule, ReactiveFormsModule, AsyncPipe, ToolbarModule, TagModule, TableInputComponent, ButtonComponent, InputSearchComponent],
  templateUrl: './invoice-tcs-details.component.html',
  styleUrl: './invoice-tcs-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class InvoiceTcsDetailsComponent {
  _formService = inject(InvoiceFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _store = inject(Store);
  buttonType = EButtonType;
  subscriptions: Subscription[] = [];
  ledgerData: ILedgerDataModel[] = [];

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.INVOICE_LEDGER]).subscribe((res) => {
        this.ledgerData = res[ELedgerType.INVOICE_LEDGER];
      })
    );
  }

  get tdsTcsItems() {
    return this._formService.invoiceTcsDetailsForm;
  }

  addNewItem() {
    this._formService.addInvoiceTcsDetails();
  }

  removeItem(index: number) {
    this._formService.removeInvoiceTcsDetails(index);
  }

  onLedgerSelected(index: number, tEntity: ILedger) {
    this.tdsTcsItems
      .at(index)
      .get('ledger')
      ?.setValue(tEntity?.mailingName || tEntity?.ledger || null);
    this.tdsTcsItems
      .at(index)
      .get('ledgerGUID')
      ?.setValue(tEntity?.guid || null);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ControlContainer, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { TagModule } from 'primeng/tag';
import { OrderApprovalFormService } from '../../../../services/order-approval-form.service';
import { Subscription } from 'rxjs';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { Store } from '@ngrx/store';
import { LedgerMapperService } from '../../../../../accomation/services/ledger-mapper.service';
import { IOrderApprovalForm } from '../../../../models/order-approval.model';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';

@Component({
  selector: 'app-order-approval-basic-details',
  imports: [ReactiveFormsModule, PanelModule, LedgerSelectComponent, TagModule],
  templateUrl: './order-approval-basic-details.component.html',
  styleUrl: './order-approval-basic-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class OrderApprovalBasicDetailsComponent implements OnInit, OnDestroy {
  _formService = inject(OrderApprovalFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _localStorageService = inject(LocalStorageService);
  _store = inject(Store);
  subscriptions: Subscription[] = [];
  partyLedgerData: ILedger[] = [];

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.PARTY_LEDGER, ELedgerType.PURCHASE_LEDGER]).subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
        const partyLedgerGUID = this._localStorageService.getPartyGUID();
        if (partyLedgerGUID) {
          const partyLedger = this.partyLedgerData.find((e) => e.guid === partyLedgerGUID);
          if (partyLedger) {
            this.getBasicDetailForm('partyLedger').setValue(partyLedger.ledger);
            this.getBasicDetailForm('partyLedgerGUID').setValue(partyLedger.guid);
            this.getBasicDetailForm('partyLedgerGUID').disable();
            this.getBasicDetailForm('partyLedgerGUID').updateValueAndValidity();
          }
        }
      })
    );
  }

  getBasicDetailForm(controlName: keyof IOrderApprovalForm) {
    return this._formService.getControls(controlName);
  }
  ngOnDestroy() {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

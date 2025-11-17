import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { Subscription } from 'rxjs';
import { ILedger, ELedgerType } from '../../../../../shared/models/ledger.model';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { SalesFormService } from '../../../../services/sales-form.service';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { ISaleForm } from '../../../../../shared/models/sales.model';

@Component({
  selector: 'app-sales-header',
  imports: [ToolbarModule, TagModule, AsyncPipe, LedgerSelectComponent, FormatDecimalPipe, ButtonComponent],
  templateUrl: './sales-header.component.html',
  styleUrl: './sales-header.component.scss'
})
export class SalesHeaderComponent {
  _formService = inject(SalesFormService);
  _ledgerMapper = inject(LedgerMapperService);

  buttonType = EButtonType;

  ledgerData: ILedger[] = [];
  subscriptions: Subscription[] = [];

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.ROUND_OFF_LEDGER_SALES]).subscribe((res) => {
        this.ledgerData = res[ELedgerType.ROUND_OFF_LEDGER_SALES];
      })
    );
  }

  getBasicDetailForm(controlName: keyof ISaleForm) {
    return this._formService.getControls(controlName);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

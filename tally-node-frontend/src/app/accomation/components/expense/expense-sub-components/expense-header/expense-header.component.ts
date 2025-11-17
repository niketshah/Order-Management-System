import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ExpenseFormService } from '../../../../services/expense-form.service';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { AsyncPipe } from '@angular/common';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { Subscription } from 'rxjs';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { TagModule } from 'primeng/tag';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { IExpenseForm } from '../../../../../shared/models/expense.model';

@Component({
  selector: 'app-expense-header',
  imports: [ToolbarModule, LedgerSelectComponent, AsyncPipe, TagModule, FormatDecimalPipe, ButtonComponent],
  templateUrl: './expense-header.component.html',
  styleUrl: './expense-header.component.scss'
})
export class ExpenseHeaderComponent implements OnInit, OnDestroy {
  _formService = inject(ExpenseFormService);
  _ledgerMapper = inject(LedgerMapperService);

  buttonType = EButtonType;

  ledgerData: ILedger[] = [];
  subscriptions: Subscription[] = [];

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.ROUND_OFF_LEDGER_EXPENSE]).subscribe((res) => {
        this.ledgerData = res[ELedgerType.ROUND_OFF_LEDGER_EXPENSE];
      })
    );
  }

  getBasicDetailForm(controlName: keyof IExpenseForm) {
    return this._formService.getControls(controlName);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

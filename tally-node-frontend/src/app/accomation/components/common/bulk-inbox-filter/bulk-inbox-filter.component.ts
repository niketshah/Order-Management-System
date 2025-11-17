import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { ExpenseService } from '../../../services/expense.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ILedger } from '../../../../shared/models/ledger.model';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import moment from 'moment';
import { EModuleType, IBulkFilterForm } from '../../../../shared/models/bulkUpload.model';
import { IStockItemLedgerDataModel } from '../../../../shared/models/tallyMasterData.model';

@Component({
  selector: 'app-bulk-inbox-filter',
  imports: [DialogModule, ReactiveFormsModule, InputComponent, ButtonComponent, LedgerSelectComponent],
  templateUrl: './bulk-inbox-filter.component.html',
  styleUrl: './bulk-inbox-filter.component.scss'
})
export class BulkInboxFilterComponent {
  _expenseService = inject(ExpenseService);
  _messageHandlerService = inject(MessageHandlerService);
  @Input({ required: true }) filterDialog: boolean = false;
  @Input({ required: true }) appConfig!: AppConfig;
  @Input({ required: true }) module!: EModuleType;
  @Input({ required: true }) isWithItemInvoices: boolean = false;
  @Input({ required: true }) partyLedgers: ILedger[] = [];
  @Input({ required: true }) additionalItemLedgers: ILedger[] = [];
  @Input({ required: true }) stockLedgers: IStockItemLedgerDataModel[] = [];
  @Input({ required: true }) itemLedgers: ILedger[] = [];
  bulkModule = EModuleType;
  _fb = inject(FormBuilder);
  @Output() filterApplied = new EventEmitter<FormGroup<IBulkFilterForm>>();
  @Output() filterDialogChange = new EventEmitter<boolean>();
  @Input() isFilterApplied!: boolean;
  buttonType = EButtonType;
  filterForm = this._fb.group<IBulkFilterForm>({
    invoiceDate: this._fb.control(null),
    searchInvoiceDateFrom: this._fb.control(null),
    searchInvoiceDateTo: this._fb.control(null),
    searchInvoiceNumber: this._fb.control(null),
    searchPartyName: this._fb.control(null),
    searchPartyLedger: this._fb.control(null),
    searchPartyLedgerGUID: this._fb.control(null),
    searchPartyGSTIN: this._fb.control(null),
    searchSaleName: this._fb.control(null),
    searchSaleLedger: this._fb.control(null),
    searchSaleLedgerGUID: this._fb.control(null),
    searchPurchaseExpenseName: this._fb.control(null),
    searchPurchaseExpenseLedger: this._fb.control(null),
    searchPurchaseExpenseLedgerGUID: this._fb.control(null),
    searchBaseAmountFrom: this._fb.control(null),
    searchBaseAmountTo: this._fb.control(null),
    searchCGSTRate: this._fb.control(null),
    searchSGSTRate: this._fb.control(null),
    searchIGSTRate: this._fb.control(null),
    searchTotalAmountFrom: this._fb.control(null),
    searchTotalAmountTo: this._fb.control(null),
    searchTDSRate: this._fb.control(null),
    searchTCSRate: this._fb.control(null),
    searchNarration: this._fb.control(null),
    searchAdditionalLedger: this._fb.control(null),
    searchAdditionalLedgerGUID: this._fb.control(null),
    searchStockLedger: this._fb.control(null),
    searchStockLedgerGUID: this._fb.control(null)
  });

  ngOnInit() {
    this.initFilterForm();
  }

  initFilterForm() {}

  getFormControls(controlName: keyof IBulkFilterForm): FormControl {
    return this.filterForm.get(controlName) as FormControl;
  }

  onFilterFormSubmit() {
    if (this.filterForm.valid) {
      this.filterApplied.emit(this.filterForm);
    }
  }
  clearForm() {
    this.filterForm.reset();
  }

  closeDialog() {
    this.filterDialog = false;
    this.filterDialogChange.emit(false);
  }

  patchDate() {
    const invoiceDate = this.filterForm.controls.invoiceDate.value;
    this.filterForm.patchValue({
      searchInvoiceDateFrom: invoiceDate?.[0] ? moment(invoiceDate[0]).format('YYYY-MM-DD HH:mm:ss') : null,
      searchInvoiceDateTo: invoiceDate?.[1] ? moment(invoiceDate[1]).format('YYYY-MM-DD HH:mm:ss') : null
    });
  }
}

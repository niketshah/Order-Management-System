import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  ISplitEntryForm,
  ISetOffEntry,
  IBankTransaction,
  ISetOffDataForSplitEntry,
  IAddSetOffEntry,
  ISetOffFormModel,
  BANK_TRANSACTION_TYPE
} from '../../../../../shared/models/bank.model';
import { Table, TableModule } from 'primeng/table';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { ILedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { DialogModule } from 'primeng/dialog';
import { CommonModule } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { SetOffComponent } from '../set-off/set-off.component';
import { ELedgerType } from '../../../../../shared/models/ledger.model';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ConfirmationService } from 'primeng/api';
import { BankService } from '../../../../services/bank.service';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { EBankStatus } from '../../../../../shared/models/common.model';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { toFixedNumber } from '../../../../../shared/utilities/general';
import { LedgerGroupName } from '../../../../../shared/constant/ledger.constants';
import { Subject, Subscription } from 'rxjs';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { FileUploadModule } from 'primeng/fileupload';
import { ImportExcelSplitEntryComponent } from './import-excel-split-entry/import-excel-split-entry.component';
import { SplitEntryFilterPipe } from '../../../../../shared/pipes/split-entry-filter.pipe';

@Component({
  selector: 'app-split-entry',
  imports: [
    TableModule,
    CommonModule,
    DialogModule,
    TooltipModule,
    ReactiveFormsModule,
    LedgerSelectComponent,
    SetOffComponent,
    TableInputComponent,
    ButtonComponent,
    FormatDecimalPipe,
    FileUploadModule,
    ImportExcelSplitEntryComponent,
    SplitEntryFilterPipe
  ],
  templateUrl: './split-entry.component.html',
  styleUrl: './split-entry.component.scss'
})
export class SplitEntryComponent implements OnInit {
  @Input() splitEntryHeader!: string;
  @Input() splitEntryDialog: boolean = false;
  @Input() splitEntryData!: IBankTransaction;
  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();

  @ViewChild('dt') dt!: Table;

  _fb = inject(FormBuilder);
  _ledgerMapper = inject(LedgerMapperService);
  _messageHandlerService = inject(MessageHandlerService);
  _confirmationService = inject(ConfirmationService);
  _localStorageService = inject(LocalStorageService);
  _bankService = inject(BankService);
  appConfig = new AppConfig(this._fb);
  private readonly destroy$ = new Subject<void>();
  subscriptions: Subscription[] = [];
  toFixedNumber = toFixedNumber;

  splitEntryForm = this._fb.array<FormGroup<ISplitEntryForm>>([]);

  partyLedgerData: ILedgerDataModel[] = [];
  contrPartyLedgerData: ILedgerDataModel[] = [];
  setOffDataForSplitEntry!: ISetOffDataForSplitEntry;

  splitEntryAmount: number = 0;
  totalSettleAmount: number = 0;
  totalRemainingAmount: number = 0;
  setOffEntryDialog: boolean = false;

  setOffHeader!: string;
  transactionType!: string;

  typeContra = BANK_TRANSACTION_TYPE.CONTRA;
  buttonType = EButtonType;
  isReviewAchieve!: boolean;
  splitEntryExcelDialog: boolean = false;

  ngOnInit(): void {
    this.transactionType = this.splitEntryData.type ?? '';
    this.fetchPartyLedger();
    this.getSplitEntryAmount();
    this.getSplitEntry();
    this.bankTransactionStatus();
    this.initTableFilterForm();
  }

  bankTransactionStatus() {
    this.isReviewAchieve =
      this.splitEntryData?.processStatus !== EBankStatus.NEW &&
      this.splitEntryData?.processStatus !== EBankStatus.PROCESSING &&
      this.splitEntryData?.processStatus !== EBankStatus.UPLOADED &&
      this.splitEntryData?.processStatus !== EBankStatus.COMPLETED;
  }

  getSplitEntry() {
    if (this.splitEntryData.id) {
      const companyId = this._localStorageService.getCompanyId();
      const userParam = `?companyId=${companyId}`;

      this._bankService.getSplitEntry(this.splitEntryData.id, userParam).subscribe({
        next: (response) => {
          this.splitEntryForm.clear();
          if (response.data.length) {
            this.patchFormValue(response.data);
          } else {
            this.addSplitEntryItem();
          }
          this.getTotalSettleAmount();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  fetchPartyLedger() {
    this._ledgerMapper.getBankPartyLedgersForTransaction$().subscribe((res) => {
      this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
      this.contrPartyLedgerData = res[ELedgerType.CONTRA_PARTY_LEDGER];
    });
  }

  //  Form Level Initialization
  addSplitEntryItem() {
    const itemGroup: FormGroup<ISplitEntryForm> = this._fb.group<ISplitEntryForm>({
      id: this._fb.control(null),
      partyLedger: this._fb.control(null),
      description: this._fb.control({ value: null, disabled: this.isReviewAchieve }),
      partyLedgerGUID: this._fb.control({ value: null, disabled: this.isReviewAchieve }, Validators.required),
      amount: this._fb.control({ value: null, disabled: this.isReviewAchieve }, Validators.required),
      bankSetOff: this._fb.array<FormGroup<ISetOffFormModel>>([])
    });
    this.splitEntryForm.push(itemGroup);
    this.reRenderTableRow();
  }

  addSetOffEntryItem(values: IAddSetOffEntry) {
    const setOffEntryGroup: FormGroup<ISetOffFormModel> = this._fb.group<ISetOffFormModel>({
      id: this._fb.control(null),
      type: this._fb.control(null),
      againstRefType: this._fb.control(null),
      refNo: this._fb.control({ value: null, disabled: this.isReviewAchieve }),
      date: this._fb.control(null),
      partyName: this._fb.control(null),
      tallyAmt: this._fb.control(null),
      adjustedAmt: this._fb.control({ value: null, disabled: this.isReviewAchieve }),
      maxAdjAmt: this._fb.control({ value: null, disabled: this.isReviewAchieve }),
      actualAdjustedAmt: this._fb.control({ value: null, disabled: this.isReviewAchieve })
    });
    setOffEntryGroup.patchValue(values, { emitEvent: false });
    return setOffEntryGroup;
  }

  // // pending
  patchFormValue(value: ISetOffEntry[]) {
    value.forEach((item, index) => {
      this.addSplitEntryItem();
      this.splitEntryForm.at(index).patchValue(item);
      if (item.bankSetOff?.length) {
        item.bankSetOff.forEach((e) => {
          this.getSetOffEntryForm(index).push(this.addSetOffEntryItem(e));
        });
        this.splitEntryForm.at(index).disable();
      }
    });
  }

  removeEntry(index: number) {
    this.splitEntryForm.removeAt(index);
    this.reRenderTableRow();
  }

  onCloseDialog() {
    this.onClose.emit(false);
  }

  onSubmit() {
    if (this.splitEntryAmount !== this.totalSettleAmount) {
      return this._messageHandlerService.handleError({ error: { message: "Transaction Amount and Settle Amount doesn't match." } });
    }

    if (!this.splitEntryForm.invalid && this.splitEntryData.id) {
      const companyId = this._localStorageService.getCompanyId();
      const userParam = `?companyId=${companyId}`;

      const splitEntryList: ISetOffEntry[] = this.splitEntryForm.getRawValue().map((e) => ({
        id: e.id ?? undefined,
        partyLedger: e.partyLedger || '',
        partyLedgerGUID: e.partyLedgerGUID || '',
        amount: e.amount || 0,
        description: e.description || '',
        bankSetOff: e.bankSetOff as IAddSetOffEntry[]
      }));
      this._bankService.addSplitEntry(this.splitEntryData.id, userParam, { splitEntryList }).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.onClose.emit(false);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this.splitEntryForm.markAllAsTouched();
    }
  }

  setOffEntry(splitEntryData: ISetOffEntry, index: number) {
    // if (!splitEntryData.partyLedger) {
    //   this._messageHandlerService.handleError({ error: { message: "Please select party ledger first." } });
    //   return;
    // }

    if (!splitEntryData?.partyLedger && !splitEntryData?.partyLedgerGUID) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly Select Party Ledger' } });
    }
    if (splitEntryData?.amount === 0 || splitEntryData?.amount === null) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly Enter Amount' } });
    }
    if (!this.isPartyLedgerGroupIsSundry(splitEntryData.partyLedgerGUID)) {
      this._messageHandlerService.handleError({ error: { message: 'Please Select Ledger from Sundry Debtors or Sundry Creditors Group.' } });
      return;
    }
    this.setOffHeader = `SetOff Entry ( ${splitEntryData.partyLedger}: ${splitEntryData.amount}) `;
    this.setOffEntryDialog = true;
    this.setOffDataForSplitEntry = {
      partyLedger: splitEntryData.partyLedger,
      amount: splitEntryData.amount,
      bankSetOff: this.splitEntryForm.at(index)?.get('bankSetOff')?.getRawValue(),
      processStatus: this.splitEntryData?.processStatus as string,
      transactionDate: this.splitEntryData.date ?? ''
    };
  }

  setOffEntryPayload(data: IAddSetOffEntry[]) {
    const selectedSplitEntryIndex = this.splitEntryForm.controls.findIndex((entry) => {
      return entry.get('partyLedger')?.value === this.setOffDataForSplitEntry.partyLedger;
    });
    if (selectedSplitEntryIndex >= 0) {
      const setOffEntryForm = this.getSetOffEntryForm(selectedSplitEntryIndex);
      if (setOffEntryForm) {
        setOffEntryForm.clear();
        if (data.length) {
          data.forEach((e) => {
            setOffEntryForm.push(this.addSetOffEntryItem(e));
          });
          this.splitEntryForm.at(selectedSplitEntryIndex).disable();
        } else {
          this.splitEntryForm.at(selectedSplitEntryIndex).enable();
        }
      }
    }
  }

  onCloseSetOffDialog() {
    this.setOffEntryDialog = false;
  }

  getSplitEntryAmount() {
    this.splitEntryAmount = this.splitEntryData?.amount ?? 0;
  }

  getTotalSettleAmount() {
    this.totalSettleAmount = this.splitEntryForm.getRawValue().reduce((sum, item) => sum + (item.amount ?? 0), 0);
    this.totalRemainingAmount = toFixedNumber(this.splitEntryAmount - this.totalSettleAmount);
  }

  getSetOffEntryForm(index: number): FormArray {
    return this.splitEntryForm.at(index)?.get('bankSetOff') as FormArray;
  }

  getSetOffEntryCount(index: number): number {
    const setoffData = this.splitEntryForm.at(index)?.get('bankSetOff')?.getRawValue();
    if (!setoffData) return 0;
    return setoffData.filter((x: IAddSetOffEntry) => x.adjustedAmt).length;
  }

  isSetoffAdded(index: number) {
    return !!this.getSetOffEntryForm(index)?.length;
  }

  onEditSetOffEntry(index: number) {
    this._confirmationService.confirm({
      message: `Are you sure you want to edit this entry? The amount and setoff entry will be cleared!`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.splitEntryForm.at(index).get('amount')?.setValue(0);
        this.getSetOffEntryForm(index).clear();
        this.splitEntryForm.at(index).enable();
        this.reRenderTableRow();
      },
      reject: () => {}
    });
  }

  onAmountChange() {
    this.getTotalSettleAmount();
  }

  isPartyLedgerGroupIsSundry(GUID: string): boolean {
    const ledgers = this.partyLedgerData.filter((ledger) => ledger.guid === GUID);
    return (
      ledgers &&
      ledgers.every(
        (ledger) =>
          ledger.topLevelReservedGroup?.toLowerCase() === LedgerGroupName.SUNDRY_CREDITORS || ledger.topLevelReservedGroup?.toLowerCase() === LedgerGroupName.SUNDRY_DEBTORS
      )
    );
  }

  uploadSplitEntry() {
    this.splitEntryExcelDialog = true;
    this.splitEntryForm.clear();
  }

  onCloseExcelSplit(event: any) {
    if (event) {
      this.patchFormValue(event);
      this.onAmountChange();
    }
    this.splitEntryExcelDialog = false;
  }

  downloadFile() {
    window.open('assets/accomation/split entry excel.xlsx');
  }

  initTableFilterForm() {
    this.appConfig.filterForm = this._fb.group({
      isEmptyRecords: [false],
      isSelectedRecords: [false]
    });
  }

  getFilterFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  onSelectedRecordChange() {
    this.appConfig.filterForm.controls['isEmptyRecords'].setValue(false, { emitEvent: false });
  }

  onEmptyRecordChange() {
    this.appConfig.filterForm.controls['isSelectedRecords'].setValue(false, { emitEvent: false });
  }

  reRenderTableRow() {
    if (this.dt) {
      this.dt.value = [...this.splitEntryForm.controls];
    }
  }
}

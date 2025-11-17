import { ChangeDetectorRef, Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { CheckboxModule } from 'primeng/checkbox';
import { Subscription } from 'rxjs';
import {
  EBankSetOffType,
  IAddSetOffEntry,
  IGetSetOffEntry,
  IGetSettleAmtModel,
  ISetOffDataForSplitEntry,
  ISetOffFormModel,
  ISetoffSettledAmt
} from '../../../../../shared/models/bank.model';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { BankService } from '../../../../services/bank.service';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import moment from 'moment';
import { EAgainstRefModelType, EBankStatus, IAgainstRefModel } from '../../../../../shared/models/common.model';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { toFixedNumber } from '../../../../../shared/utilities/general';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-set-off',
  imports: [
    DialogModule,
    TableModule,
    TooltipModule,
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    CheckboxModule,
    InputComponent,
    TableInputComponent,
    ButtonComponent,
    FormatDecimalPipe
  ],
  templateUrl: './set-off.component.html',
  styleUrls: ['./set-off.component.scss']
})
export class SetOffComponent implements OnInit, OnDestroy {
  @Input() setOffDialog: boolean = false;
  @Input() setOffHeader!: string;
  @Input() setOffData!: ISetOffDataForSplitEntry;
  @Input({ required: true }) isSplitEntry!: boolean;

  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() setOffEntryPayload: EventEmitter<IAddSetOffEntry[]> = new EventEmitter<IAddSetOffEntry[]>();

  subscriptions: Subscription[] = [];

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _cdr = inject(ChangeDetectorRef);
  _bankService = inject(BankService);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  cdr = inject(ChangeDetectorRef);
  toFixedNumber = toFixedNumber;

  setOffForm = this._fb.array<FormGroup<ISetOffFormModel>>([]);

  buttonType = EButtonType;

  initialData: IAddSetOffEntry[] = [];
  partyLedgerData: IAgainstRefModel[] = [];

  advance = EBankSetOffType.ADVANCE;
  onAccount = EBankSetOffType.ON_ACCOUNT;
  newReference = EBankSetOffType.NEW_REFERENCE;
  againstReference = EBankSetOffType.AGAINST_REFERENCE;

  totalTallyAmount: number = 0;
  totalAdjustAmount: number = 0;
  totalRemainingAmount: number = 0;
  totalAmountToBeSettle: number = 0;

  isSubmitted: boolean = false;
  isReviewAchieve!: boolean;

  ngOnInit(): void {
    this.bankTransactionStatus();
    this.fetchMaserData();
    this.totalAmountToBeSettle = this.setOffData?.amount;
  }

  bankTransactionStatus() {
    this.isReviewAchieve =
      this.setOffData?.processStatus !== EBankStatus.NEW &&
      this.setOffData?.processStatus !== EBankStatus.PROCESSING &&
      this.setOffData?.processStatus !== EBankStatus.UPLOADED &&
      this.setOffData?.processStatus !== EBankStatus.COMPLETED;
  }

  fetchMaserData() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        const referencePayable: IAgainstRefModel[] = this._masterDataService.getMasterData(masterData, EMasterDataType.AGAINST_REFERENCE_PAYABLE) || [];
        const referenceReceivable: IAgainstRefModel[] = this._masterDataService.getMasterData(masterData, EMasterDataType.AGAINST_REFERENCE_RECEIVABLE) || [];
        const filteredReferencePayable: IAgainstRefModel[] = referencePayable.filter((x) => new Date(x.billDate) <= new Date(this.setOffData.transactionDate));
        const filteredReferenceReceivable: IAgainstRefModel[] = referenceReceivable.filter((x) => new Date(x.billDate) <= new Date(this.setOffData.transactionDate));
        this.partyLedgerData = [
          ...filteredReferencePayable.map((e) => ({ ...e, type: EAgainstRefModelType.PAYABLE })),
          ...filteredReferenceReceivable.map((e) => ({ ...e, type: EAgainstRefModelType.RECEIVABLE }))
        ];

        this.filterDataByLedger();
      })
    );
  }

  filterDataByLedger() {
    if (this.partyLedgerData.length) {
      const filteredData = this.partyLedgerData.filter((item) => item.billParty === this.setOffData.partyLedger);

      const mappedData: IAddSetOffEntry[] = filteredData.map((item: IAgainstRefModel) => {
        const tallyAmt = Number(item.billCL) || 0;
        return {
          type: EBankSetOffType.AGAINST_REFERENCE,
          againstRefType: item.type,
          refNo: item.billRef || '',
          date: item.billDate ? moment(item.billDate, 'DD-MMM-YY').format('YYYY-MM-DD HH:mm:ss') : '',
          partyName: item.billParty || '',
          tallyAmt: tallyAmt,
          adjustedAmt: 0,
          maxAdjAmt: 0,
          actualAdjustedAmt: 0
        };
      });

      this.initialData.push(...mappedData);
    }
    this.getSetOffEntry();
  }

  getSetOffEntry() {
    if (this.isSplitEntry) {
      this.mergeSetOffEntry(this.setOffData.bankSetOff || []);
    } else if (this.setOffData.id) {
      const companyId = this._localStorageService.getCompanyId();
      const userParam = `?companyId=${companyId}`;

      this._bankService.getSetOffEntry(this.setOffData.id, userParam).subscribe({
        next: (response) => {
          this.mergeSetOffEntry(response.data || []);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  mergeSetOffEntry(setOffEntryData: IGetSetOffEntry[]) {
    const addData: IAddSetOffEntry[] = [];
    this.initialData?.forEach((tallyEntry) => {
      const existingEntry = setOffEntryData.find(
        (item) => item.refNo === tallyEntry.refNo && item.type === EBankSetOffType.AGAINST_REFERENCE && item.againstRefType === tallyEntry.againstRefType
      );
      if (existingEntry) {
        addData.push({
          type: existingEntry.type,
          refNo: existingEntry.refNo || '',
          againstRefType: existingEntry.againstRefType,
          date: existingEntry.date ? moment(existingEntry.date, 'YYYY-MM-DD').format('YYYY-MM-DD HH:mm:ss') : '',
          partyName: existingEntry.partyName,
          tallyAmt: tallyEntry.tallyAmt || existingEntry.tallyAmt || 0,
          adjustedAmt: existingEntry.adjustedAmt,
          maxAdjAmt: 0,
          actualAdjustedAmt: existingEntry.actualAdjustedAmt ?? 0,
          id: existingEntry.id
        });
      } else {
        if (
          this.setOffData?.processStatus === EBankStatus.COMPLETED ||
          this.setOffData?.processStatus === EBankStatus.PROCESSING ||
          this.setOffData?.processStatus === EBankStatus.NEW ||
          this.setOffData?.processStatus === EBankStatus.ERROR_FROM_TALLY
        ) {
          addData.push({
            type: tallyEntry.type,
            againstRefType: tallyEntry.againstRefType,
            refNo: tallyEntry.refNo || '',
            date: tallyEntry.date || '',
            partyName: tallyEntry.partyName,
            tallyAmt: tallyEntry.tallyAmt || 0,
            adjustedAmt: 0,
            maxAdjAmt: 0,
            actualAdjustedAmt: 0
          });
        }
      }
    });

    setOffEntryData?.forEach((item) => {
      const isAlreadyAdded = addData.findIndex(
        (e) => e.refNo === item.refNo && EBankSetOffType.AGAINST_REFERENCE === item.type && item.type === e.type && item.againstRefType === e.againstRefType
      );
      if (isAlreadyAdded === -1) {
        const tallyAmt = item.tallyAmt || 0;
        addData.push({
          type: item.type,
          againstRefType: item.againstRefType,
          refNo: item.refNo || '',
          date: item.date ? moment(item.date, 'YYYY-MM-DD').format('YYYY-MM-DD HH:mm:ss') : '',
          partyName: item.partyName,
          tallyAmt: tallyAmt,
          adjustedAmt: item.adjustedAmt,
          maxAdjAmt: 0,
          actualAdjustedAmt: item.actualAdjustedAmt ?? 0,
          id: item.id
        });
      }
    });

    this.patchFormValue(addData);

    const refNoArray: IGetSettleAmtModel[] = [];
    addData.forEach((item) => {
      if (EBankSetOffType.AGAINST_REFERENCE === item.type && item.againstRefType) {
        refNoArray.push({ refNo: item.refNo, againstRefType: item.againstRefType });
      }
    });

    if (refNoArray.length > 0) {
      this.getSettledAmountEntry(refNoArray);
    } else {
      this.calculateTotalFields();
    }
  }

  getSettledAmountEntry(data: IGetSettleAmtModel[]) {
    this._bankService.getSettledAmountEntry(data).subscribe({
      next: (response) => {
        this.setAdjustAmountOnRefNoWise(response.data);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  setAdjustAmountOnRefNoWise(settleAmtData: ISetoffSettledAmt[]) {
    if (this.setOffForm.length) {
      this.setOffForm.controls.forEach((control) => {
        const controlData = control.getRawValue();
        if (EBankSetOffType.AGAINST_REFERENCE === controlData.type) {
          const stlAmtData = settleAmtData.find((e) => e.refNo === controlData.refNo && e.refNo)?.settleAmt ?? 0;
          const tallyAmt = (control.get('tallyAmt')?.value ?? 0) + stlAmtData;
          control.get('tallyAmt')?.setValue(tallyAmt);
          control.get('maxAdjAmt')?.setValue(Math.abs(tallyAmt) + Math.abs(control.get('actualAdjustedAmt')?.value ?? 0));
        }
      });
    }
    this.calculateTotalFields();
  }

  get masterData() {
    return this.setOffForm;
  }

  removeMasterData(index: number) {
    this.masterData.removeAt(index);
    this.calculateTotalFields();
  }

  onCloseDialog(): void {
    this.onClose.emit(false);
  }

  onButtonClick(type: string): void {
    const newEntry: IAddSetOffEntry = {
      type: type,
      againstRefType: null,
      refNo: '',
      date: '',
      tallyAmt: 0,
      adjustedAmt: 0,
      partyName: ''
    };
    this.addSetOffEntryItem(newEntry);
  }

  addSetOffEntryItem(values: IAddSetOffEntry) {
    const itemGroup: FormGroup<ISetOffFormModel> = this._fb.group<ISetOffFormModel>({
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
    itemGroup.patchValue(values, { emitEvent: false });
    this.setOffForm.push(itemGroup);
  }

  patchFormValue(value: IAddSetOffEntry[]) {
    this.setOffForm.clear();
    value.forEach((item) => {
      this.addSetOffEntryItem(item);
    });
  }

  get validatorAmount() {
    return (this.setOffData?.amount ?? 0) < this.totalAdjustAmount;
  }

  get validatorBothAmount() {
    return (this.setOffData?.amount ?? 0) === this.totalAdjustAmount;
  }

  calculateTotalFields() {
    this.totalTallyAmount = 0;
    this.totalAdjustAmount = 0;
    this.masterData.getRawValue().forEach((item) => {
      this.totalTallyAmount = toFixedNumber(this.totalTallyAmount + (item?.tallyAmt ?? 0));
      this.totalAdjustAmount = toFixedNumber(this.totalAdjustAmount + (item?.adjustedAmt ?? 0));
    });
    this.totalRemainingAmount = toFixedNumber(this.totalAmountToBeSettle - this.totalAdjustAmount);
  }

  onSubmit() {
    if (!this.validatorAmount && !this.validatorBothAmount) {
      this.isSubmitted = true;
    }

    if (this.validatorAmount) {
      return this._messageHandlerService.handleWarning('Adjust amount can not greater than total amount!');
    }

    if (!this.validatorBothAmount) {
      return this._messageHandlerService.handleWarning('Adjust all set off amount!');
    }

    if (!this.validatorAmount && this.validatorBothAmount && this.setOffForm.valid) {
      const formValue = this.setOffForm.getRawValue();

      // if (formValue.some((e) => !e.adjustedAmt)) {
      //   return this._messageHandlerService.handleWarning('Please add adjust amount!');
      // }

      if (this.isSplitEntry) {
        const tSetOffEntryPayload: IAddSetOffEntry[] = formValue.map((item) => ({
          type: item.type || '',
          againstRefType: item.againstRefType,
          refNo: item.refNo || '',
          date: item.date || null,
          partyName: item.partyName || '',
          tallyAmt: item.tallyAmt ? parseFloat(item.tallyAmt.toString()) : 0,
          adjustedAmt: item.adjustedAmt || 0
        }));

        this.onClose.emit(false);
        this.setOffEntryPayload.emit(tSetOffEntryPayload);
        this._messageHandlerService.handleSuccess('Set Off Entry Add SuccessFully');
      } else {
        if (this.setOffData.id) {
          const companyId = this._localStorageService.getCompanyId();
          const userParam = `?companyId=${companyId}`;

          const setOffList: IAddSetOffEntry[] = formValue.map((item) => ({
            type: item.type || '',
            againstRefType: item.againstRefType,
            refNo: item.refNo || '',
            date: item.date || null,
            partyName: item.partyName || '',
            tallyAmt: item.tallyAmt ? parseFloat(item.tallyAmt.toString()) : 0,
            adjustedAmt: item.adjustedAmt || 0
          }));

          this._bankService.addSetOffEntry(this.setOffData.id, userParam, { setOffList: setOffList }).subscribe({
            next: (response) => {
              this._messageHandlerService.handleSuccess(response.message);
              this.isSubmitted = false;
              this.onClose.emit(false);
            },
            error: (error) => {
              this._messageHandlerService.handleError(error);
            }
          });
        }
      }
    }
  }

  onAmountChange(rowForm: FormGroup<ISetOffFormModel>) {
    this.calculateTotalFields();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

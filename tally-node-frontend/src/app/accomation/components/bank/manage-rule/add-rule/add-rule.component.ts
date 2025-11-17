import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { IAddRuleForm, IEditRuleForm, IListBankMain } from '../../../../../shared/models/bank.model';
import { ReceivedData } from '../../../../../shared/models/bussiness.model';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { markFormGroupTouched } from '../../../../../shared/utilities/general';
import { BankService } from '../../../../services/bank.service';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { InputTextModule } from 'primeng/inputtext';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { FloatLabelModule } from 'primeng/floatlabel';
import { DatePickerModule } from 'primeng/datepicker';
import { amountRangeValidator } from '../../../../validator/amount-range.validator';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { ELookupMasterDataType, ILookupMasterDataModel } from '../../../../../shared/models/lookupMasterData.model';
import { selectLookupMasterData } from '../../../../../state/lookup-master-data/lookup-master-data.selector';
import { LookupMasterDataService } from '../../../../../shared/services/lookup-master-data.service';
import { SelectChangeEvent } from 'primeng/select';
import { dateRangeValidator } from '../../../../validator/date-range.validator';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';

@Component({
  selector: 'app-add-rule',
  imports: [ReactiveFormsModule, InputTextModule, InputComponent, LedgerSelectComponent, FloatLabelModule, DatePickerModule, InputSelectComponent, ButtonComponent],
  templateUrl: './add-rule.component.html',
  styleUrl: './add-rule.component.scss'
})
export class AddRuleComponent implements OnInit, OnDestroy {
  @Output() submit: EventEmitter<string> = new EventEmitter<string>();
  @Input('bankFileId') bankFileId!: number | null;
  @Input()
  set editData(editData: ReceivedData<IEditRuleForm>) {
    this.receivedData = editData;
  }

  subscriptions: Subscription[] = [];
  buttonType = EButtonType;
  fb = inject(FormBuilder);
  _store = inject(Store);
  _bankService = inject(BankService);
  _messageService = inject(MessageService);
  _ledgerMapper = inject(LedgerMapperService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  appConfig = new AppConfig(this.fb);
  addRuleForm!: FormGroup;

  receivedData: ReceivedData<IEditRuleForm> = {
    isEdit: false,
    editInfo: null
  };

  partyLedgerData: ILedger[] = [];
  typeData: ILookupMasterDataModel[] = [];
  accountNumberList: IListBankMain[] = [];
  paymentModeData: ILookupMasterDataModel[] = [];

  isToAmtRequire: boolean = false;

  ngOnInit(): void {
    this.initForm();
    this.setFormData();
    this.fetchPartyLedger();
    this.getBankAccountData();
    this.fetchLookupMasterData();
  }

  fetchLookupMasterData() {
    this._store.select(selectLookupMasterData).subscribe((masterData) => {
      this.typeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.BANK_TRANSACTION_TYPE);
      this.paymentModeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.PAYMENT_MODE);
    });
  }

  fetchPartyLedger() {
    this.subscriptions.push(
      this._ledgerMapper.getBankPartyLedgers$().subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
      })
    );
  }

  onFromAmtChange(event: SelectChangeEvent) {
    if (event) {
      this.isToAmtRequire = true;
    }
  }

  getBankAccountData() {
    this._bankService.getBank('').subscribe({
      next: (response: any) => {
        this.accountNumberList = response.data;
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  setFormData() {
    if (this.receivedData.isEdit) {
      const fromDate = this.receivedData?.editInfo?.fromDate;
      const toDate = this.receivedData?.editInfo?.toDate;

      this.addRuleForm.patchValue({
        accountNumber: this.receivedData?.editInfo?.accountNumber,
        dateRange: fromDate && toDate ? [new Date(fromDate), new Date(toDate)] : [],
        description: this.receivedData?.editInfo?.description,
        companyId: this.receivedData?.editInfo?.companyId,
        paymentMode: this.receivedData?.editInfo?.paymentMode,
        type: this.receivedData?.editInfo?.type,
        fromAmount: this.receivedData?.editInfo?.fromAmount,
        toAmount: this.receivedData?.editInfo?.toAmount,
        partyLedger: this.receivedData?.editInfo?.partyLedger,
        partyLedgerGUID: this.receivedData?.editInfo?.partyLedgerGUID
      });
    }
  }

  getAddRuleForm(controlName: string): FormControl {
    return this.addRuleForm.get(controlName)! as FormControl;
  }

  private initForm() {
    this.addRuleForm = this.fb.group(
      {
        accountNumber: [null],
        dateRange: [null, dateRangeValidator(false)],
        description: [null, Validators.required],
        companyId: [null],
        paymentMode: [null],
        type: [null],
        fromAmount: [null],
        toAmount: [null, this.isToAmtRequire ? Validators.required : []],
        partyLedger: [null, Validators.required],
        partyLedgerGUID: [null, Validators.required]
      },
      {
        validators: amountRangeValidator()
      }
    );
  }

  onSubmit(bankFileId: number | null) {
    if (this.addRuleForm.valid) {
      const formData = this.addRuleForm.value;
      const fromDate = formData.dateRange?.[0];
      const toDate = formData.dateRange?.[1];

      // Handle date formatting
      const isEdit = this.receivedData?.isEdit;

      const formattedFromDate = fromDate ? (isEdit ? fromDate.toISOString().split('T')[0] : this.addOneDay(fromDate).toISOString().split('T')[0]) : null;

      const formattedToDate = toDate ? (isEdit ? toDate.toISOString().split('T')[0] : this.addOneDay(toDate).toISOString().split('T')[0]) : null;

      const body: IAddRuleForm = {
        accountNumber: formData.accountNumber,
        fromDate: formattedFromDate,
        toDate: formattedToDate,
        description: formData.description,
        companyId: Number(this._localStorageService.getCompanyId()),
        paymentMode: formData.paymentMode,
        type: formData.type,
        fromAmount: formData.fromAmount,
        toAmount: formData.toAmount,
        partyLedger: formData.partyLedger,
        partyLedgerGUID: formData.partyLedgerGUID
      };

      if (bankFileId) {
        body.bankFileId = bankFileId;
      }

      if (isEdit) {
        const bankRuleId = Number(this.receivedData.editInfo?.id);
        this._bankService.updateRule(bankRuleId, body).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.submit.emit('close');
            this.addRuleForm.reset();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      } else {
        this._bankService.addRule(body).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            if (body.bankFileId) {
              this.submit.emit('closeAndRefresh');
            } else {
              this.submit.emit('close');
            }
            this.addRuleForm.reset();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      }
    } else {
      markFormGroupTouched(this.addRuleForm);
    }
  }

  addOneDay = (date: Date) => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + 1);
    return newDate;
  };

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

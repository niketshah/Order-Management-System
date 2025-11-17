import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { IEditBankInfo, IAddBankModel, IBankList, IEditBankMain } from '../../../../../shared/models/bank.model';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { markFormGroupTouched } from '../../../../../shared/utilities/general';
import { MessageService } from 'primeng/api';
import { BankService } from '../../../../services/bank.service';
import { ReceivedData } from '../../../../../shared/models/bussiness.model';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ELookupMasterDataType } from '../../../../../shared/models/lookupMasterData.model';
import { LookupMasterDataService } from '../../../../../shared/services/lookup-master-data.service';
import { selectLookupMasterData } from '../../../../../state/lookup-master-data/lookup-master-data.selector';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { AddLedgerComponent } from '../../../common/add-ledger/add-ledger.component';

@Component({
  selector: 'app-link-bank',
  imports: [ReactiveFormsModule, InputComponent, LedgerSelectComponent, InputSelectComponent, ButtonComponent, DialogModule, ButtonModule, AddLedgerComponent],
  templateUrl: './link-bank.component.html',
  styleUrl: './link-bank.component.scss'
})
export class LinkBankComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];

  @Input()
  set editData(editData: IEditBankMain) {
    this.receivedData = editData;
  }
  @Output() submit: EventEmitter<string> = new EventEmitter<string>();

  linkBankForm!: FormGroup;
  buttonType = EButtonType;
  bankList: IBankList[] = [];
  bankLedgerData: ILedger[] = [];
  displayLinkDialog: boolean = true;
  showAddLedgerDialog: boolean = false;

  receivedData: ReceivedData<IEditBankInfo> = {
    isEdit: false,
    editInfo: null
  };

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _bankService = inject(BankService);
  _messageService = inject(MessageService);
  _ledgerMapper = inject(LedgerMapperService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  ngOnInit(): void {
    this.initForm();
    this.fetchBank();
    this.fetchBankLedger();
  }

  fetchBank() {
    this.subscriptions.push(
      this._store.select(selectLookupMasterData).subscribe((masterData) => {
        this.bankList = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.BANK);
      })
    );
    this.setFormData();
  }

  fetchBankLedger() {
    this.subscriptions.push(
      this._ledgerMapper.getBankLedgers$().subscribe((res) => {
        this.bankLedgerData = res[ELedgerType.BANK_LEDGER];
      })
    );
  }

  setFormData() {
    if (this.receivedData.isEdit) {
      this.linkBankForm.patchValue({
        bank: this.receivedData?.editInfo?.bank?.id,
        bankLedger: this.receivedData?.editInfo?.bankLedger,
        bankLedgerGUID: this.receivedData?.editInfo?.bankLedgerGUID,
        accountName: this.receivedData?.editInfo?.accountName,
        accountNumber: this.receivedData?.editInfo?.accountNumber
      });
    }
  }

  getLinkBankForm(controlName: string): FormControl {
    return this.linkBankForm.get(controlName)! as FormControl;
  }

  private initForm() {
    this.linkBankForm = this._fb.group({
      bank: [null, Validators.required],
      bankLedger: [null, Validators.required],
      bankLedgerGUID: [null, Validators.required],
      accountName: [null, Validators.required],
      accountNumber: [null, Validators.required]
    });
  }

  onSubmit() {
    if (this.linkBankForm.valid) {
      const formData = this.linkBankForm.value;
      const body: IAddBankModel = {
        bankId: formData.bank,
        bankLedger: formData.bankLedger,
        bankLedgerGUID: formData.bankLedgerGUID,
        accountName: formData.accountName,
        accountNumber: formData.accountNumber,
        companyId: Number(this._localStorageService.getCompanyId())
      };

      if (this.receivedData.isEdit) {
        const bankMainId = Number(this.receivedData.editInfo?.id);
        this._bankService.updateBank(bankMainId, body).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.submit.emit('saveAndClosed');
            this.linkBankForm.reset();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      } else {
        this._bankService.addBank(body).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.submit.emit('saveAndClosed');
            this.linkBankForm.reset();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      }
    } else {
      markFormGroupTouched(this.linkBankForm);
    }
  }

  onHidePopup() {
    this.submit.emit('closed');
  }

  onCloseLedgerAddDialog() {
    this.showAddLedgerDialog = false;
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import {
  ICostCenterDataModel,
  IGstRegistrationModel,
  IStockItemLedgerDataModel,
  IVoucherNumberSerialModel,
  IVoucherTypeModel
} from '../../../../shared/models/tallyMasterData.model';
import { ILedger } from '../../../../shared/models/ledger.model';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { ExpenseService } from '../../../services/expense.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IBulkSales } from '../../../../shared/models/bulkSales.model';
import { EModuleType } from '../../../../shared/models/bulkUpload.model';
import { IBulkExpense } from '../../../../shared/models/bulkExpense.model';
import { IExcelMultipleUpdateForm, IExcelMultipleUpdatePayload } from '../../../../shared/models/excelMultipleUpdate.model';
import { SalesService } from '../../../services/sales.service';
import { SelectChangeEvent } from 'primeng/select';

@Component({
  selector: 'app-update-multiple',
  imports: [DialogModule, ReactiveFormsModule, ButtonComponent, LedgerSelectComponent, InputSelectComponent, InputComponent, TableInputComponent],
  templateUrl: './update-multiple.component.html',
  styleUrl: './update-multiple.component.scss'
})
export class UpdateMultipleComponent {
  @Input({ required: true }) bulkUpdateDialog: boolean = false;
  @Input({ required: true }) isSapOrganization: boolean = false;
  @Input({ required: true }) voucherTypeData: IVoucherTypeModel[] = [];
  @Input({ required: true }) gstRegistrationData: IGstRegistrationModel[] = [];
  @Input({ required: true }) costCenterData: ICostCenterDataModel[] = [];
  @Input({ required: true }) partyLedgers: ILedger[] = [];
  @Input({ required: true }) roundOfLedgers: ILedger[] = [];
  @Input({ required: true }) gstLedgers: ILedger[] = [];
  @Input({ required: true }) additionalItemLedgers: ILedger[] = [];
  @Input({ required: true }) stockLedgers: IStockItemLedgerDataModel[] = [];
  @Input({ required: true }) selectedItems: IBulkExpense[] | IBulkSales[] = [];
  @Input() purchaseLedgers: ILedger[] = [];
  @Input() saleLedgers: ILedger[] = [];
  @Input({ required: true }) moduleType!: EModuleType;
  @Input({ required: true }) isWithItemInvoices: boolean = false;
  @Output() onHide: EventEmitter<void> = new EventEmitter();

  voucherNumberSerialData: IVoucherNumberSerialModel[] = [];
  buttonType = EButtonType;
  expenseModule = EModuleType.EXPENSE;
  saleModule = EModuleType.SALES;
  _fb = inject(FormBuilder);
  _expenseService = inject(ExpenseService);
  _salesService = inject(SalesService);
  _messageHandlerService = inject(MessageHandlerService);
  bulkUpdateForm: FormGroup<IExcelMultipleUpdateForm> = this._fb.group<IExcelMultipleUpdateForm>({
    voucherType: this._fb.control(null),
    voucherTypeGUID: this._fb.control(null),
    purchaseExpenseLedger: this._fb.control(null),
    purchaseExpenseLedgerGUID: this._fb.control(null),
    saleLedger: this._fb.control(null),
    saleLedgerGUID: this._fb.control(null),
    stockLedger: this._fb.control(null),
    stockLedgerGUID: this._fb.control(null),
    stockItemUnit: this._fb.control(null),
    additionalItemLedger: this._fb.control(null),
    additionalItemLedgerGUID: this._fb.control(null),
    gstRegistration: this._fb.control(null),
    gstRegistrationNumber: this._fb.control(null),
    gstRegistrationPOS: this._fb.control(null),
    gstRegistrationState: this._fb.control(null),
    gstRegistrationGUID: this._fb.control(null),
    companyGstRegistrationType: this._fb.control(null),
    voucherNumberSerial: this._fb.control(null),
    partyPOS: this._fb.control(null),
    partyMailingAddress: this._fb.control(null),
    partyAddressLine1: this._fb.control(null),
    partyAddressLine2: this._fb.control(null),
    partyAddressLine3: this._fb.control(null),
    partyAddressLine4: this._fb.control(null),
    partyAddressLine5: this._fb.control(null),
    state: this._fb.control(null),
    partyPinCode: this._fb.control(null),
    partyCountry: this._fb.control(null),
    partyGstRegistrationType: this._fb.control(null),
    partyGSTIN: this._fb.control(null),
    partyLedger: this._fb.control(null),
    partyLedgerGUID: this._fb.control(null),
    costCenter: this._fb.control(null),
    costCenterGUID: this._fb.control(null),
    GSTRate: this._fb.control(0),
    CGSTLedger: this._fb.control(null),
    CGSTLedgerGUID: this._fb.control(null),
    SGSTLedger: this._fb.control(null),
    SGSTLedgerGUID: this._fb.control(null),
    IGSTLedger: this._fb.control(null),
    IGSTLedgerGUID: this._fb.control(null),
    TDSRate: this._fb.control(0),
    TDSLedger: this._fb.control(null),
    TDSLedgerGUID: this._fb.control(null),
    TCSRate: this._fb.control(0),
    TCSLedger: this._fb.control(null),
    TCSLedgerGUID: this._fb.control(null),
    roundOfLedger: this._fb.control(null),
    roundOfLedgerGUID: this._fb.control(null),
    narration: this._fb.control(null),
    consigneeLedger: this._fb.control(null),
    consigneeLedgerGUID: this._fb.control(null),
    consigneeGSTIN: this._fb.control(null),
    consigneeMailingAddress: this._fb.control(null),
    consigneeAddressLine1: this._fb.control(null),
    consigneeAddressLine2: this._fb.control(null),
    consigneeAddressLine3: this._fb.control(null),
    consigneeAddressLine4: this._fb.control(null),
    consigneeAddressLine5: this._fb.control(null),
    consigneeState: this._fb.control(null),
    consigneeCountry: this._fb.control(null)
  });

  ngOnInit() {}

  onBulkFormSubmit() {
    if (!this.bulkUpdateForm.invalid) {
      const payload: Partial<IExcelMultipleUpdatePayload> = {
        id: this.selectedItems.map((x) => x.id),
        valueToUpdate: this.bulkUpdateForm.getRawValue()
      };
      const serviceMap = {
        [EModuleType.EXPENSE]: this._expenseService.updateManyBulkExpense.bind(this._expenseService),
        [EModuleType.SALES]: this._salesService.updateManyBulkSales.bind(this._salesService),
        [EModuleType.INVOICE]: this._salesService.updateManyBulkSales.bind(this._salesService)
      };

      const updateService = serviceMap[this.moduleType];
      if (updateService) {
        updateService(payload).subscribe({
          next: ({ message }) => this._messageHandlerService.handleSuccess(message),
          error: (error) => this._messageHandlerService.handleError(error),
          complete: () => this.onHide.emit()
        });
      }
    } else {
      this.bulkUpdateForm.markAllAsTouched();
    }
  }

  getBulkUpdateControls(controlName: keyof IExcelMultipleUpdateForm): FormControl {
    return this.bulkUpdateForm.get(controlName) as FormControl;
  }

  onVoucherTypeChange(event: IVoucherTypeModel) {
    this.voucherNumberSerialData = event.voucherNumberSeries;
    this.getBulkUpdateControls('voucherNumberSerial').reset();
  }

  onGstRegistrationChange(tEntity: IGstRegistrationModel) {
    this.bulkUpdateForm.controls.gstRegistrationNumber.setValue(tEntity?.gstNumber || null);
    this.bulkUpdateForm.controls.gstRegistrationState.setValue(tEntity?.state || null);
    this.bulkUpdateForm.controls.companyGstRegistrationType.setValue(tEntity?.registrationType || null);
    if (this.moduleType == EModuleType.EXPENSE) {
      this.bulkUpdateForm.controls.gstRegistrationPOS.setValue(tEntity?.placeOfSupply || null);
    }
  }

  onPartyLedgerChange(tEntity: ILedger | undefined) {
    this.bulkUpdateForm.controls.partyMailingAddress.setValue(tEntity?.mailingName || null);
    this.bulkUpdateForm.controls.partyAddressLine1.setValue(tEntity?.addressLine1 || null);
    this.bulkUpdateForm.controls.partyAddressLine2.setValue(tEntity?.addressLine2 || null);
    this.bulkUpdateForm.controls.partyAddressLine3.setValue(tEntity?.addressLine3 || null);
    this.bulkUpdateForm.controls.partyAddressLine4.setValue(tEntity?.addressLine4 || null);
    this.bulkUpdateForm.controls.partyAddressLine5.setValue(tEntity?.addressLine5 || null);
    this.bulkUpdateForm.controls.state.setValue(tEntity?.state || null);
    this.bulkUpdateForm.controls.partyPinCode.setValue(tEntity?.pinCode || null);
    this.bulkUpdateForm.controls.partyCountry.setValue(tEntity?.country || null);
    this.bulkUpdateForm.controls.partyGstRegistrationType.setValue(tEntity?.gstRegistrationType || null);
    this.bulkUpdateForm.controls.partyGSTIN.setValue(tEntity?.gstin || null);
    this.bulkUpdateForm.controls.partyPOS.setValue(tEntity?.placeOfSupply || null);
    if (this.moduleType == EModuleType.SALES) {
      this.bulkUpdateForm.controls.gstRegistrationPOS.setValue(tEntity?.placeOfSupply || null);
    }
  }

  onConsigneeLedgerChange(tEntity: ILedger | undefined) {
    this.bulkUpdateForm.controls.consigneeMailingAddress.setValue(tEntity?.mailingName || null);
    this.bulkUpdateForm.controls.consigneeAddressLine1.setValue(tEntity?.addressLine1 || null);
    this.bulkUpdateForm.controls.consigneeAddressLine2.setValue(tEntity?.addressLine2 || null);
    this.bulkUpdateForm.controls.consigneeAddressLine3.setValue(tEntity?.addressLine3 || null);
    this.bulkUpdateForm.controls.consigneeAddressLine4.setValue(tEntity?.addressLine4 || null);
    this.bulkUpdateForm.controls.consigneeAddressLine5.setValue(tEntity?.addressLine5 || null);
    this.bulkUpdateForm.controls.consigneeState.setValue(tEntity?.state || null);
    this.bulkUpdateForm.controls.consigneeCountry.setValue(tEntity?.country || null);
    this.bulkUpdateForm.controls.consigneeGSTIN.setValue(tEntity?.gstin || null);
  }

  onStockItemLedgerChange(event: IStockItemLedgerDataModel) {
    this.bulkUpdateForm.get('stockItemUnit')?.setValue(event?.stockUnit);
  }
}

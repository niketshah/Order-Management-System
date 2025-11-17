import { Component, Input, inject, EventEmitter, Output, Inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { PanelModule } from 'primeng/panel';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';
import { TableModule } from 'primeng/table';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { InvoiceService } from '../../../../../shared/services/invoice.service';
import { PermissionService } from '../../../../services/permission.service';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { JsonPipe } from '@angular/common';
import { ELookupMasterDataType, ILookupMasterDataModel, LookupMasterDataTypeCd } from '../../../../../shared/models/lookupMasterData.model';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectLookupMasterData } from '../../../../../state/lookup-master-data/lookup-master-data.selector';
import { LookupMasterDataService } from '../../../../../shared/services/lookup-master-data.service';
import { selectPermissions } from '../../../../../state/permission/permission.selector';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { IInvoiceForm } from '../../../../../shared/models/invoice.model';
import { MessageService } from 'primeng/api';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
@Component({
  selector: 'app-eway-bill',
  imports: [DialogModule, CheckboxModule, PanelModule, InputSelectComponent, InputComponent, TableModule, ButtonComponent, ReactiveFormsModule, JsonPipe, LedgerSelectComponent],
  templateUrl: './eway-bill.component.html',
  styleUrl: './eway-bill.component.scss'
})
export class EwayBillComponent {
  subscriptions: Subscription[] = [];

  @Input() dialogMode: 'ewayBill' | 'ewayInvoice' | null = null;

  _fb = inject(FormBuilder);
  _messageService = inject(MessageService);
  _lookupMasterDataService = inject(LookupMasterDataService);
  _store = inject(Store);
  _invoiceService = inject(InvoiceService);
  _formService = inject(InvoiceFormService);
  _permissionService = inject(PermissionService);
  _messageHandlerService = inject(MessageHandlerService);
  _ledgerMapper = inject(LedgerMapperService);

  previewDisplayEInvoice: boolean = false;
  previewEWayBillDialog: boolean = false;
  previewDisplay: boolean = false;
  showJsonDialog: boolean = false;
  isSaveAndGenerateDisable: boolean = false;

  permissions = {
    permissionGenerateEWayBill: false,
    permissionGenerateEInvoice: false
  };

  fileURL: any;
  buttonType = EButtonType;
  jsonObj!: Object;

  supplyTypeData: ILookupMasterDataModel[] = [];
  subTypeData: ILookupMasterDataModel[] = [];
  documentTypeData: ILookupMasterDataModel[] = [];
  transactionTypeData: ILookupMasterDataModel[] = [];
  modeData: ILookupMasterDataModel[] = [];
  vehicleTypeData: ILookupMasterDataModel[] = [];
  dispatchFromData: ILedger[] = [];

  @Output() onClose: EventEmitter<{ eWayBillId: number | null; eInvoiceId: number | null; isInInvoice: boolean; isClose?: boolean }> = new EventEmitter();

  constructor() {}

  ngOnInit() {
    this._formService.changeEWayOrEInvoiceValidators(true);
    this.subscriptions.push(
      this._store.select(selectLookupMasterData).subscribe((masterData) => {
        this.supplyTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.SUPPLY_TYPE);
        this.subTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.SUB_TYPE);
        this.documentTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.DOCUMENT_TYPE);
        this.transactionTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.BILL_TRANSACTION_TYPE);
        this.modeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.MODE_TYPE);
        this.vehicleTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.VEHICLE_TYPE);
      })
    );

    this.subscriptions.push(
      this._store.select(selectPermissions).subscribe((permissions) => {
        this.permissions.permissionGenerateEWayBill = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Generate E-Way Bill');
        this.permissions.permissionGenerateEInvoice = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Generate E-invoice');
      })
    );

    this.subscriptions.push(
      this._ledgerMapper.getInvoicePartyLedgers$().subscribe((res) => {
        this.dispatchFromData = res[ELedgerType.INVOICE_PARTY_LEDGER];
      })
    );
    this.fetchInfo();
  }

  fetchInfo() {
    if (!this.isInEInvoice && this.eWayBillId) {
      this.getEWayBillInfo(this.eWayBillId);
    } else if (this.isInEInvoice && this.eInvoiceId) {
      this.getEInvoiceInfo(this.eInvoiceId);
    } else {
      this._formService.patchPartialFormValue({
        supplyType: LookupMasterDataTypeCd.SUPPLY_TYPE.OUTWARD,
        subType: LookupMasterDataTypeCd.SUB_TYPE.SUPPLY,
        docType: LookupMasterDataTypeCd.DOCUMENT_TYPE.TAX_INVOICE,
        transactionType: LookupMasterDataTypeCd.BILL_TRANSACTION_TYPE.REGULAR,
        mode: LookupMasterDataTypeCd.MODE_TYPE.ROAD,
        vehicleType: LookupMasterDataTypeCd.VEHICLE_TYPE.REGULAR,
        transDocDate: new Date()
      });
      this._formService.validateTransactionType();
    }
  }

  // Get E-Way Bill Data API Call
  getEWayBillInfo(id: number) {
    this._invoiceService.getEWayBill(id).subscribe({
      next: (res) => {
        this._formService.patchFormValue(res.data);
        this._formService.getControls('eWayBillId').setValue(id);
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  // Get E-Invoice Data API Call
  getEInvoiceInfo(id: number) {
    this._invoiceService.getEInvoiceData(id).subscribe({
      next: (res) => {
        this._formService.patchFormValue(res.data);
        this._formService.getControls('eInvoiceId').setValue(id);
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  getInvoiceDetailForm(controlName: keyof IInvoiceForm) {
    return this._formService.getControls(controlName) as FormControl;
  }

  get isEInvoiceMode(): boolean {
    return this.dialogMode === 'ewayInvoice';
  }
  get isFiledDisable(): boolean {
    return !!this.eWayBillId || !!this.eInvoiceId;
  }

  generateEBill() {
    this.previewEWayBillDialog = true;
  }

  onPreview() {
    if (this.isInEInvoice) {
      this.onPreviewEInvoice();
      return;
    }
    if (this.invoiceId) {
      const tPayload = this._formService.invoiceForm.getRawValue();
      this._invoiceService.previewEWayBill(this.invoiceId, tPayload).subscribe({
        next: (response) => {
          const file = new Blob([response], { type: 'application/pdf' });
          const fileURL = URL.createObjectURL(file);
          window.open(fileURL, '_blank');
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  onPreviewEInvoice() {
    this._invoiceService.downloadInvoiceById(this.invoiceId, 'preview-EInvoice').subscribe({
      next: (response: any) => {
        const file = new Blob([response], { type: 'application/pdf' });
        const fileURL = URL.createObjectURL(file);
        window.open(fileURL, '_blank');
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onSubmit() {
    if (this.isInEInvoice) {
      this.onSaveEInvoice();
      return;
    }
    const formValue = this._formService.invoiceForm.getRawValue();
    if (this._formService.isFormValid(this._messageService) && formValue.id) {
      this.isSaveAndGenerateDisable = true;
      this._invoiceService.generateEWayBill(formValue.id, formValue).subscribe({
        next: (res) => {
          this.isSaveAndGenerateDisable = false;
          if (res.data.isShowJson) {
            this.jsonObj = res.data.json;
            this.showJsonDialog = true;
          } else {
            this.fetchInfo();
            this.onClose.emit({ eWayBillId: res.data?.eWayBillId, isInInvoice: this.isInEInvoice, eInvoiceId: null });
            this._messageHandlerService.handleSuccess(res.message);
          }
        },
        error: (error) => {
          this.isSaveAndGenerateDisable = false;
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.invoiceForm.markAllAsTouched();
      this._formService.invoiceForm.updateValueAndValidity();
    }
  }

  // E-Invoice Generate API
  onSaveEInvoice() {
    const formValue = this._formService.invoiceForm.getRawValue();
    if (this._formService.isFormValid(this._messageService) && formValue.id) {
      this.isSaveAndGenerateDisable = true;
      this._invoiceService.generateEInvoice(formValue.id, formValue).subscribe({
        next: (res) => {
          this.isSaveAndGenerateDisable = false;
          if (res.data.isShowJson) {
            this.jsonObj = res.data.json;
            this.showJsonDialog = true;
          } else {
            this.fetchInfo();
            this.onClose.emit({ eWayBillId: res.data?.eWayBillId, isInInvoice: this.isInEInvoice, eInvoiceId: res.data?.eInvoiceId });
            this._messageHandlerService.handleSuccess(res.message);
          }
        },
        error: (error) => {
          this.isSaveAndGenerateDisable = false;
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.invoiceForm.markAllAsTouched();
      this._formService.invoiceForm.updateValueAndValidity();
    }
  }

  onDispatchFromChange(tEntity: ILedger) {
    this._formService.getControls('dispatchFromGSTIN').setValue(tEntity?.gstin || null);
    this._formService.getControls('dispatchFromAdd1').setValue(tEntity?.addressLine1 || null);
    this._formService.getControls('dispatchFromAdd2').setValue(tEntity?.addressLine2 || null);
    this._formService.getControls('dispatchFromAdd3').setValue(tEntity?.addressLine3 || null);
    this._formService.getControls('dispatchFromAdd4').setValue(tEntity?.addressLine4 || null);
    this._formService.getControls('dispatchFromAdd5').setValue(tEntity?.addressLine5 || null);
    this._formService.getControls('dispatchFromPin').setValue(tEntity?.pinCode || null);
    this._formService.getControls('dispatchFromState').setValue(tEntity?.state || null);
    this._formService.validateTransactionType();
  }

  get eInvoiceId() {
    return this._formService.getValue('eInvoiceId') as number | null;
  }

  get eWayBillId() {
    return this._formService.getValue('eWayBillId') as number | null;
  }

  get invoiceId() {
    return this._formService.getValue('id') as number;
  }

  get isInEInvoice() {
    return this.dialogMode === 'ewayInvoice';
  }
}

import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { EModuleType } from '../../../../shared/models/bulkUpload.model';
import { IGstRegistrationModel, IVoucherNumberSerialModel, IVoucherTypeModel } from '../../../../shared/models/tallyMasterData.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IInvoiceMultipleUpdateForm, IInvoiceMultipleUpdatePayload, IMultipleInvoiceUpdate } from '../../../../shared/models/invoiceMultipleUpdate.model';
import { InvoiceService } from '../../../../shared/services/invoice.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { StateModel } from '../../../../shared/models/company.model';
import { CompanyService } from '../../../services/company.service';
import { InputSearchComponent } from '../input-search/input-search.component';
import { ILedger } from '../../../../shared/models/ledger.model';
import { CheckboxChangeEvent } from 'primeng/checkbox';
import { ToggleSwitchChangeEvent, ToggleSwitchModule } from 'primeng/toggleswitch';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { IInvoiceSetupSeries } from '../../../../shared/models/invoiceSetupModel.model';
import { InvoiceSetupService } from '../../../services/invoiceSetup.service';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';
import { Nullable } from 'primeng/ts-helpers';

@Component({
  selector: 'app-update-multiple-invoice',
  imports: [
    DialogModule,
    ReactiveFormsModule,
    LedgerSelectComponent,
    InputSelectComponent,
    ButtonComponent,
    InputComponent,
    InputSearchComponent,
    ToggleSwitchModule,
  ],
  templateUrl: './update-multiple-invoice.component.html',
  styleUrl: './update-multiple-invoice.component.scss'
})
export class UpdateMultipleInvoiceComponent {
  private subscriptions: Subscription[] = [];
  private _store = inject(Store);
  private _fb = inject(FormBuilder);
  private _invoiceService = inject(InvoiceService);
  private _invoiceSetupService = inject(InvoiceSetupService);
  private _messageHandlerService = inject(MessageHandlerService);
  private _localStorageService = inject(LocalStorageService);
  private _masterDataService = inject(MasterDataService);
  private _companyService = inject(CompanyService);
  private _ledgerMapper = inject(LedgerMapperService);

  @Input({ required: true }) bulkUpdateDialog = false;
  @Input({ required: true }) selectedItems: any[] = [];
  @Input({ required: true }) voucherTypeData: IVoucherTypeModel[] = [];
  @Input({ required: true }) gstRegistrationData: IGstRegistrationModel[] = [];
  @Input({ required: true }) stateData: StateModel[] = [];
  @Input({ required: true }) moduleType!: EModuleType;
  @Output() onHide = new EventEmitter<void>();

  voucherNumberSerialData: IVoucherNumberSerialModel[] = [];
  invoiceSetupSeries: IInvoiceSetupSeries[] = [];
  partyLedgerData: ILedger[] = [];

  buttonType = EButtonType;
  isEditing = false;
  isReadonly = false;

  bulkUpdateForm: FormGroup<IInvoiceMultipleUpdateForm> = this._fb.group<IInvoiceMultipleUpdateForm>({
    id: this._fb.control(null),
    voucherType: this._fb.control(null),
    voucherTypeGUID: this._fb.control(null),
    voucherNumberSerial: this._fb.control(null),
    GSTRate: this._fb.control(0),
    TCSRate: this._fb.control(0),
    companyName: this._fb.control(this._localStorageService.getItem(LocalStorageKey.COMPANY_NAME)),
    companyGSTIN: this._fb.control(null),
    companyGstRegistration: this._fb.control(null),
    companyGstRegistrationGUID: this._fb.control(null),
    companyGstRegistrationType: this._fb.control(null),
    gstRegistrationState: this._fb.control(null),
    gstRegistrationNumber: this._fb.control(null),
    companyContactNo: this._fb.control(null),
    companyEmail: this._fb.control(null),
    companyPAN: this._fb.control(null),
    companyAdd1: this._fb.control(null),
    companyAdd2: this._fb.control(null),
    companyCity: this._fb.control(null),
    companyStateId: this._fb.control(this._localStorageService.getCompanyState()?.id || null),
    companyPin: this._fb.control(null),

    partyName: this._fb.control(null),
    partyGSTIN: this._fb.control(null, Validators.pattern(/^\w+$/)),
    partyContactNo: this._fb.control(null),
    partyEmail: this._fb.control(null),
    partyPAN: this._fb.control(null),
    partyStateId: this._fb.control(null),
    partyAdd1: this._fb.control(null),
    partyAdd2: this._fb.control(null),
    partyCity: this._fb.control(null),
    partyPin: this._fb.control(null),

    isShipToEnabled: this._fb.control(false),
    isShipToSameAsBillTo: this._fb.control(false),
    shipToName: this._fb.control(null),
    shipToGSTIN: this._fb.control(null, Validators.pattern(/^\w+$/)),
    shipToContactNo: this._fb.control(null),
    shipToEmail: this._fb.control(null),
    shipToPAN: this._fb.control(null),
    shipToStateId: this._fb.control(null),
    shipToAdd1: this._fb.control(null),
    shipToAdd2: this._fb.control(null),
    shipToCity: this._fb.control(null),
    shipToPin: this._fb.control(null),
    remarks: this._fb.control(null),
  });


  ngOnInit() {
    this.fetchMasterData();
    this.getStateData();
    this.setShipToFieldsEnabled(
      this.bulkUpdateForm,
      this.getFormCtrl('isShipToEnabled').value
    );
  }
  fetchMasterData() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((data) => {
        this.gstRegistrationData = (this._masterDataService.getMasterData(data, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[]).filter((x) => x.gstNumber) ?? [];
        if (this.gstRegistrationData.length == 1) {
          this.patchPartialFormValue({ companyGstRegistration: this.gstRegistrationData[0].name, companyGstRegistrationGUID: this.gstRegistrationData[0].guid });
          this.onGstRegistrationChange(this.gstRegistrationData[0]);
        }
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getVoucherTypesForSales$().subscribe((res) => {
        this.voucherTypeData = res;
      })
    );
    this.getInvoiceSetup();
  }

  setBulkVoucherType(type: IVoucherTypeModel) {
    this.getFormCtrl('voucherTypeGUID').setValue(type.guid || null);
    this.getFormCtrl('voucherType').setValue(type.purchaseVoucherType || null);
  }

  getInvoiceSetup() {
    this._invoiceSetupService.getInvoiceSetup().subscribe({
      next: (res) => {
        this.invoiceSetupSeries = res.data?.series || [];

      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  patchPartialFormValue(values: Partial<IMultipleInvoiceUpdate>) {
    this.bulkUpdateForm.patchValue({ ...values });
  }

  private sanitizeNullToUndefined<T extends Record<string, unknown>>(obj: T): T {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [k, v === null ? undefined : v])
    ) as T;
  }

  onBulkFormSubmit() {
    if (this.bulkUpdateForm.valid) {
      const v = this.bulkUpdateForm.getRawValue();
      const sanitized = this.sanitizeNullToUndefined({
        ...v,
        GSTRate: v.GSTRate || 0,
        TCSRate: v.TCSRate || 0,
      }) as Partial<Nullable<IMultipleInvoiceUpdate>>;;
      const valueToUpdate: Partial<Nullable<IMultipleInvoiceUpdate>> = sanitized;
      const payload: Partial<IInvoiceMultipleUpdatePayload> = {
        id: this.selectedItems.map(x => x.id),
        valueToUpdate,
      };
      this._invoiceService.updateManyBulkInvoice(payload).subscribe({
        next: ({ message, data }) => {
          this._messageHandlerService.handleSuccess(message);
          this.onHide.emit();
          this.bulkUpdateForm.reset();
        },
        error: (err) => this._messageHandlerService.handleError(err)
      });
    } else {
      this.bulkUpdateForm.markAllAsTouched();
    }
  }


  getStateData() {
    this._companyService.getGSTStatesData().subscribe({
      next: (res: any) => {
        this.stateData = res.data;
      },
      error: (err: any) => this._messageHandlerService.handleError(err)
    });
  }

  setStateOnGstChange(formControl: keyof IInvoiceMultipleUpdateForm, gstnum: string | undefined) {
    const code = gstnum?.slice(0, 2);
    const state = this.stateData.find((x) => x.stateCode === code);
    this.getFormCtrl(formControl).setValue(state?.id ?? null);
  }

  onCompanyGstChange(event: string) {
    this.setStateOnGstChange('companyStateId', event);
  }
  onShipToGstChange(event: string) {
    this.setStateOnGstChange('shipToStateId', event);
  }
  onPartyGstChange(event: string) {
    this.setStateOnGstChange('partyStateId', event);
  }

  onSearchOptionSelected(event: ILedger, type: string) {
    const stateCode = event?.gstin?.slice(0, 2);
    const state = stateCode ? this.stateData.find((e) => e.stateCode == stateCode) : null;

    switch (type) {
      case 'billTo':
        this.bulkUpdateForm.patchValue({
          partyName: event?.mailingName || event?.ledger,
          partyGSTIN: event?.gstin,
          partyContactNo: null,
          partyEmail: null,
          partyAdd1: event?.addressLine1,
          partyAdd2: event?.addressLine2,
          partyCity: null,
          partyPin: event?.pinCode,
          partyStateId: state?.id || null,
          partyPAN: event?.gstin?.slice(2, 12)
        });
        break;
      case 'shipTo':
        this.bulkUpdateForm.patchValue({
          shipToName: event?.mailingName || event?.ledger,
          shipToGSTIN: event?.gstin,
          shipToContactNo: null,
          shipToEmail: null,
          shipToAdd1: event?.addressLine1,
          shipToAdd2: event?.addressLine2,
          shipToCity: null,
          shipToPin: event?.pinCode,
          shipToStateId: state?.id || null,
          shipToPAN: event?.gstin?.slice(2, 12)
        });
        break;
      default:
        break;
    }
  }

  toggleFields(fields: Array<keyof IInvoiceMultipleUpdateForm>, cond: boolean, nullOnDisable = true) {
    fields.forEach((key) => {
      const ctrl = this.getFormCtrl(key);
      cond && !this.isReadonly ? ctrl.enable() : (ctrl.disable(), nullOnDisable ? ctrl.setValue(null) : null);
      ctrl.updateValueAndValidity();
    });
  }

  onVoucherTypeChange(entity: IVoucherTypeModel | undefined, changed: boolean, serial?: string | null) {
    this.voucherNumberSerialData = entity?.voucherNumberSeries ?? [];
    const assignedSerial =
      this.voucherNumberSerialData.length === 1
        ? this.voucherNumberSerialData[0]?.name || null
        : (serial && this.voucherNumberSerialData.some((x) => x.name === serial) ? serial : null);

    this.getFormCtrl('voucherNumberSerial').setValue(assignedSerial);
    this.onVoucherNumberSerialChange(assignedSerial);
  }

  onVoucherNumberSerialChange(series?: string | null) {
    const selectedVoucherType = this.getFormCtrl('voucherType').value;
    const s = series
      ? this.invoiceSetupSeries.find(
        (e) => e.voucherSeries === series && e.voucherType === selectedVoucherType
      )
      : null;
    if (s) {
      const setupFields = {
        companyGstRegistration: s.gstRegistration,
        companyGstRegistrationGUID: s.gstRegistrationGUID,
        companyEmail: s.email,
        companyContactNo: s.phoneNo,
        companyAdd1: s.address1,
        companyAdd2: s.address2,
        companyCity: s.city,
        companyPin: s.pinCode,
        companyGSTIN: s.companyGSTIN,
        companyPAN: s.companyGSTIN ? s.companyGSTIN.slice(2, 12) : null
      };
      Object.entries(setupFields).forEach(([k, v]) => this.getFormCtrl(k as keyof IInvoiceMultipleUpdateForm).setValue(v));
      this.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], !s.gstRegistration, false);
    } else {
      [
        'companyGstRegistration',
        'companyGstRegistrationGUID',
        'companyEmail',
        'companyContactNo',
        'companyAdd1',
        'companyAdd2',
        'companyCity',
        'companyPin',
        'companyGSTIN',
        'companyPAN'
      ].forEach((k) => this.getFormCtrl(k as keyof IInvoiceMultipleUpdateForm).setValue(null));
      this.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], true, false);
    }
  }

  onGstRegistrationChange(entity: IGstRegistrationModel) {
    this.bulkUpdateForm.patchValue({
      gstRegistrationNumber: entity?.gstNumber || null,
      gstRegistrationState: entity?.state || null,
      companyGstRegistrationType: entity?.registrationType || null
    });
  }

  getFormCtrl<K extends keyof IInvoiceMultipleUpdateForm>(name: K) {
    return this.bulkUpdateForm.get(name) as FormControl;
  }
  private syncShipToWithParty(form: FormGroup): void {
    form.get('shipToName')?.setValue(form.get('partyName')?.value ?? null);
    form.get('shipToGSTIN')?.setValue(form.get('partyGSTIN')?.value ?? null);
    form.get('shipToContactNo')?.setValue(form.get('partyContactNo')?.value ?? null);
    form.get('shipToEmail')?.setValue(form.get('partyEmail')?.value ?? null);
    form.get('shipToPAN')?.setValue(form.get('partyPAN')?.value ?? null);
    form.get('shipToStateId')?.setValue(form.get('partyStateId')?.value ?? null);
    form.get('shipToAdd1')?.setValue(form.get('partyAdd1')?.value ?? null);
    form.get('shipToAdd2')?.setValue(form.get('partyAdd2')?.value ?? null);
    form.get('shipToCity')?.setValue(form.get('partyCity')?.value ?? null);
    form.get('shipToPin')?.setValue(form.get('partyPin')?.value ?? null);
  }
  onShipToSameAsBillTo(e: CheckboxChangeEvent) {
    this.getFormCtrl('isShipToSameAsBillTo').setValue(e.checked);
    if (e.checked && this.getFormCtrl('isShipToEnabled').value) {
      this.syncShipToWithParty(this.bulkUpdateForm);
    }
  }
  private setShipToFieldsEnabled(form: FormGroup, enabled: boolean): void {
    ['Name', 'GSTIN', 'ContactNo', 'Email', 'PAN', 'StateId', 'Add1', 'Add2', 'City', 'Pin'].forEach(key =>
      enabled ? form.get('shipTo' + key)?.enable() : form.get('shipTo' + key)?.disable()
    );
  }

  onShipToEnabled(e: ToggleSwitchChangeEvent) {
    this.getFormCtrl('isShipToEnabled').setValue(e.checked);
    this.setShipToFieldsEnabled(this.bulkUpdateForm, e.checked);

    // Disable/enable the "Same as Bill To" checkbox control accordingly
    const sameAsCtrl = this.getFormCtrl('isShipToSameAsBillTo');
    if (e.checked) {
      sameAsCtrl.enable();
    } else {
      sameAsCtrl.setValue(false);
      sameAsCtrl.disable();
    }

    if (e.checked && sameAsCtrl.value) {
      this.syncShipToWithParty(this.bulkUpdateForm);
    }
  }


  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}

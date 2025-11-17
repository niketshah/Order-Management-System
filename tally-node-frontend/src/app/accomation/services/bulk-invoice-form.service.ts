import { inject, Injectable } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { IBulkInvoice, IBulkInvoiceForm, IBulkInvoiceItemForm, IBulkInvoiceTcsForm, IInvoiceItemDetails } from '../../shared/models/bulkInvoice.model';
import { LocalStorageKey } from '../../shared/constant/localStorageKey.constant';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { hsnSacCodeLengthValidator } from '../../shared/utils/common.utils';
import { IStockItemLedgerDataModel } from '../../shared/models/tallyMasterData.model';
import { ILedger } from '../../shared/models/ledger.model';
import { EGstType } from '../../shared/models/common.model';
import { toFixedNumber } from '../../shared/utilities/general';
import { IInvoiceForm } from '../../shared/models/invoice.model';
import { MessageService } from 'primeng/api';
import moment from 'moment';

@Injectable({
  providedIn: 'root'
})
export class BulkInvoiceFormService {
  _fb = inject(FormBuilder);
  _localStorageService = inject(LocalStorageService);
  private destroy$ = new Subject<void>();

  bulkUploadForm: FormGroup<IBulkInvoiceForm> = this._fb.group<IBulkInvoiceForm>(
    {
      id: this._fb.control(null),
      srNo: this._fb.control(null),
      saleId: this._fb.control({ value: null, disabled: true }),
      voucherType: this._fb.control(null, Validators.required),
      voucherTypeGUID: this._fb.control(null, Validators.required),
      voucherNumberSerial: this._fb.control(null, Validators.required),
      voucherNumberSerialOriginal: this._fb.control(null),
      date: this._fb.control(new Date(), Validators.required),
      billNo: this._fb.control({ value: null, disabled: true }, Validators.required),
      billNoOriginal: this._fb.control({ value: null, disabled: true }),
      invoiceNo: this._fb.control(null, Validators.required),
      invoiceNoOriginal: this._fb.control(null),
      companyName: this._fb.control(this._localStorageService.getItem(LocalStorageKey.COMPANY_NAME), Validators.required),
      companyGstRegistration: this._fb.control(null),
      companyGstRegistrationGUID: this._fb.control(null),
      companyGSTIN: this._fb.control(null, Validators.pattern(/^\w+$/)),
      companyContactNo: this._fb.control(null),
      companyEmail: this._fb.control(null),
      companyPAN: this._fb.control(null),
      companyStateId: this._fb.control(this._localStorageService.getCompanyState()?.id || null, Validators.required),
      companyAdd1: this._fb.control(null, Validators.required),
      companyAdd2: this._fb.control(null, Validators.required),
      companyCity: this._fb.control(null),
      companyPin: this._fb.control(null, Validators.required),
      partyName: this._fb.control(null, Validators.required),
      partyGSTIN: this._fb.control(null, Validators.pattern(/^\w+$/)),
      partyContactNo: this._fb.control(null),
      partyEmail: this._fb.control(null),
      partyPAN: this._fb.control(null),
      partyStateId: this._fb.control(null, Validators.required),
      partyAdd1: this._fb.control(null, Validators.required),
      partyAdd2: this._fb.control(null, Validators.required),
      partyCity: this._fb.control(null),
      partyPin: this._fb.control(null, Validators.required),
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
      errorMsg: this._fb.control(null),
      baseTotal: this._fb.control(0, Validators.required),
      subTotal: this._fb.control(0, Validators.required),
      CGST: this._fb.control(0, Validators.required),
      SGST: this._fb.control(0, Validators.required),
      IGST: this._fb.control(0, Validators.required),
      TCS: this._fb.control(0, Validators.required),
      itemBaseTotal: this._fb.control(0, Validators.required),
      itemSubTotal: this._fb.control(0, Validators.required),
      itemCGST: this._fb.control(0, Validators.required),
      itemSGST: this._fb.control(0, Validators.required),
      itemIGST: this._fb.control(0, Validators.required),
      addItemBaseTotal: this._fb.control(0, Validators.required),
      addItemSubTotal: this._fb.control(0, Validators.required),
      addItemCGST: this._fb.control(0, Validators.required),
      addItemSGST: this._fb.control(0, Validators.required),
      addItemIGST: this._fb.control(0, Validators.required),
      gstSubTotal: this._fb.control(0, Validators.required),
      roundOfAmount: this._fb.control(0, Validators.required),
      grandTotal: this._fb.control(0, Validators.required),
      invoiceItemDetails: this._fb.array<FormGroup<IBulkInvoiceItemForm>>([]),
      invoiceTcsDetails: this._fb.group<IBulkInvoiceTcsForm>({
        id: this._fb.control(null),
        ledger: this._fb.control(null),
        ledgerGUID: this._fb.control(null),
        assessableValue: this._fb.control(0),
        rate: this._fb.control(0),
        amount: this._fb.control(0)
      }),
      invoiceType: this._fb.control(null)
    },
    { updateOn: 'blur' }
  );

  constructor() {
    this.setupFormListeners();
  }

  get invoiceItemDetails() {
    return this.bulkUploadForm.controls.invoiceItemDetails;
  }

  getFormControl(controlName: string) {
    return this.bulkUploadForm.get(controlName) as FormControl;
  }

  getTcsFormControl(controlName: string) {
    return this.bulkUploadForm.controls.invoiceTcsDetails.get(controlName) as FormControl;
  }

  getItemControl(index: number, controlName: keyof IBulkInvoiceItemForm) {
    return this.invoiceItemDetails.at(index).get(controlName) as FormControl;
  }

  patchPartialFormValue(value: Partial<IBulkInvoice>) {
    this.bulkUploadForm.patchValue({ ...value });
  }

  clearForm() {
    this.clearListener();
    this.invoiceItemDetails.clear();
    this.bulkUploadForm.reset();
  }

  clearListener() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  patchFormValue(invoice: IBulkInvoice) {
    this.setupFormListeners();
    this.bulkUploadForm.patchValue({
      ...invoice,
      date: new Date(invoice.date),
      voucherNumberSerialOriginal: invoice.voucherNumberSerial ?? null,
      invoiceNoOriginal: invoice.invoiceNo ?? null,
      billNoOriginal: invoice.billNo ?? null
    });
    invoice.invoiceItemDetails.forEach((details) => {
      this.addInvoiceItemDetails(details);
    });
    if (invoice.voucherTypeGUID && invoice.voucherNumberSerial) {
      this.bulkUploadForm.controls.voucherTypeGUID.disable();
      this.bulkUploadForm.controls.voucherNumberSerial.disable();
      this.bulkUploadForm.controls.billNo.disable();
      this.bulkUploadForm.controls.invoiceNo.disable();
    } else {
      this.bulkUploadForm.controls.voucherTypeGUID.enable();
      this.bulkUploadForm.controls.voucherNumberSerial.enable();
      this.bulkUploadForm.controls.billNo.enable();
      this.bulkUploadForm.controls.invoiceNo.enable();
    }
  }

  addInvoiceItemDetails(values?: Partial<IInvoiceItemDetails>, emitEvent?: boolean) {
    const invoiceItemDetails: FormGroup<IBulkInvoiceItemForm> = this._fb.group<IBulkInvoiceItemForm>({
      id: this._fb.control(null),
      description: this._fb.control(null),
      hsnSacCode: this._fb.control(null, hsnSacCodeLengthValidator),
      amount: this._fb.control(0),
      GSTRate: this._fb.control({ value: 0, disabled: true }),
      CGSTRate: this._fb.control(0),
      CGSTAmount: this._fb.control({ value: 0, disabled: true }),
      SGSTRate: this._fb.control(0),
      SGSTAmount: this._fb.control({ value: 0, disabled: true }),
      IGSTRate: this._fb.control(0),
      IGSTAmount: this._fb.control({ value: 0, disabled: true }),
      subTotal: this._fb.control({ value: 0, disabled: true }),
      itemName: this._fb.control(null, Validators.required),
      itemNameGUID: this._fb.control(null),
      stockItemUnit: this._fb.control(null),
      quantity: this._fb.control(0),
      rate: this._fb.control(0),
      discount: this._fb.control(0)
    });
    if (values) {
      invoiceItemDetails.patchValue(values);
    }
    this.invoiceItemDetails.push(invoiceItemDetails, { emitEvent });
  }

  onItemNameSelected(index: number, tEntity: IStockItemLedgerDataModel) {
    this.invoiceItemDetails
      .at(index)
      .get('itemName')
      ?.setValue(tEntity?.stockItem || null);
    this.invoiceItemDetails
      .at(index)
      .get('itemNameGUID')
      ?.setValue(tEntity?.guid || null);
    this.invoiceItemDetails
      .at(index)
      .get('stockItemUnit')
      ?.setValue(tEntity?.stockUnit || null);
  }

  onServiceLedgerSelected(index: number, tEntity: ILedger) {
    this.invoiceItemDetails
      .at(index)
      .get('itemName')
      ?.setValue(tEntity?.mailingName || tEntity?.ledger || null);

    this.invoiceItemDetails
      .at(index)
      .get('itemNameGUID')
      ?.setValue(tEntity?.guid || null);

    this.invoiceItemDetails.at(index).get('stockItemUnit')?.setValue(null);
  }

  handleOptionSelect(field: 'itemName' | 'additionalItemName', index: number, payload: IStockItemLedgerDataModel | ILedger): void {
    if (field === 'itemName') {
      this.onItemNameSelected(index, payload as IStockItemLedgerDataModel);
    } else {
      this.onServiceLedgerSelected(index, payload as ILedger);
    }
  }
  toggleFields(controls: Array<keyof IBulkInvoice>, condition: boolean, setNullWhenDisable: boolean = true) {
    controls.forEach((controlName) => {
      const control = this.getFormControl(controlName);
      if (condition) {
        control.enable();
      } else {
        control.disable();
        if (setNullWhenDisable) {
          control.setValue(null);
        }
      }
      control.updateValueAndValidity();
    });
  }

  getValue(controlName: keyof IInvoiceForm) {
    return this.bulkUploadForm.get(controlName)?.value ?? null;
  }

  private setupFormListeners(): void {
    this.invoiceItemDetails.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.bulkUploadForm.controls.partyName.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.bulkUploadForm.controls.companyGstRegistration.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
    });

    this.bulkUploadForm.controls.invoiceTcsDetails.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.calculateTcs();
      this.calculateTotal();
    });

    this.bulkUploadForm.controls.partyGSTIN.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.bulkUploadForm.controls.companyGstRegistrationGUID.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });
    this.bulkUploadForm.controls.companyStateId.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });
    this.bulkUploadForm.controls.partyStateId.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });
  }

  toggleGstFields(): void {
    const toggleFields = (control: AbstractControl, enable: boolean, fields: string[], value: number = 0) => {
      fields.forEach((field) => {
        const fieldControl = control.get(field);
        if (fieldControl) {
          if (!enable) fieldControl.setValue(value, { emitEvent: false });
          enable ? fieldControl.enable({ emitEvent: false }) : fieldControl.disable({ emitEvent: false });
        }
      });
    };

    [...this.invoiceItemDetails.controls].forEach((control) => {
      const { CGSTRate, SGSTRate, IGSTRate } = control.controls;

      // Ensure rates have default values if null
      [CGSTRate, SGSTRate, IGSTRate].forEach((rate) => {
        if (rate && rate.value === null) rate.setValue(0, { emitEvent: false });
      });

      const gstType = this.getGstType();
      const hasCGST_SGST = gstType === EGstType.S_CGST || !!CGSTRate?.value || !!SGSTRate?.value;
      // Use type assertion to safely check `taxableValue`
      const formValue = control.value as Partial<IInvoiceItemDetails>;

      if (hasCGST_SGST && gstType !== EGstType.IGST) {
        const IGSTRateVal = IGSTRate?.value;
        toggleFields(control, false, ['IGSTRate']);
        if (!!IGSTRateVal) {
          SGSTRate.setValue(IGSTRateVal / 2, { emitEvent: false });
          CGSTRate.setValue(IGSTRateVal / 2, { emitEvent: false });
        }
        if (CGSTRate && SGSTRate && CGSTRate.value !== SGSTRate.value) {
          SGSTRate.setValue(CGSTRate.value || SGSTRate.value, { emitEvent: false });
          CGSTRate.setValue(SGSTRate.value, { emitEvent: false });
        }
        toggleFields(control, true, ['CGSTRate', 'SGSTRate']);
        this.updateValidation(control, true, ['CGSTRate', 'SGSTRate']);
      } else {
        toggleFields(control, true, ['IGSTRate']);
        this.updateValidation(control, false, ['CGSTRate', 'SGSTRate']);
        const SGSTRateVal = SGSTRate?.value;
        const CGSTRateVal = CGSTRate?.value;
        if (!!SGSTRateVal && !!CGSTRateVal) {
          IGSTRate.setValue(SGSTRateVal + CGSTRateVal, { emitEvent: false });
        }
      }
      toggleFields(control, gstType !== EGstType.IGST, ['CGSTRate', 'SGSTRate']);
    });
  }

  getGstType() {
    const partyStateId = this.bulkUploadForm.controls.partyStateId?.value;
    const companyStateId = this.bulkUploadForm.controls.companyStateId?.value;
    let gstType: EGstType | null = null;
    if (partyStateId && companyStateId) {
      if (partyStateId === companyStateId) {
        gstType = EGstType.S_CGST;
      } else {
        gstType = EGstType.IGST;
      }
    }

    if (!gstType) {
      const firstItem = this.invoiceItemDetails?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate);
      if (firstItem) {
        if (!!firstItem.IGSTRate) {
          gstType = EGstType.IGST;
        } else if (!!firstItem.SGSTRate && !!firstItem.CGSTRate) {
          gstType = EGstType.S_CGST;
        }
      }
    }
    return gstType;
  }

  updateValidation(control: AbstractControl, add: boolean, fields: string[], disable: boolean = true, setNullWhenDisable: boolean = false): void {
    fields.forEach((field) => {
      const fieldControl = control.get(field);
      if (fieldControl) {
        add ? fieldControl.addValidators(Validators.required) : fieldControl.removeValidators(Validators.required);
        if (disable) {
          add ? fieldControl.enable({ emitEvent: false }) : fieldControl.disable({ emitEvent: false });
          setNullWhenDisable && !add ? fieldControl.setValue(null, { emitEvent: false }) : null;
        }
        fieldControl.updateValueAndValidity({ emitEvent: false });
      }
    });
  }

  calculateItemValue(): void {
    const itemTotals = {
      itemBaseTotal: 0,
      itemCGST: 0,
      itemSGST: 0,
      itemIGST: 0,
      itemSubTotal: 0
    };
    this.invoiceItemDetails.controls.forEach((form) => {
      const item = form.getRawValue();
      let amount = item.amount ?? 0;
      const CGSTRate = item.CGSTRate ?? 0;
      const SGSTRate = item.SGSTRate ?? 0;
      const IGSTRate = item.IGSTRate ?? 0;

      if (item.quantity && item.rate) {
        amount = toFixedNumber(item.quantity * item.rate * (1 - (item.discount ?? 0) / 100));
      }

      const CGSTAmount = toFixedNumber((amount * CGSTRate) / 100);
      const SGSTAmount = toFixedNumber((amount * SGSTRate) / 100);
      const IGSTAmount = toFixedNumber((amount * IGSTRate) / 100);
      const subTotal = toFixedNumber(amount + CGSTAmount + SGSTAmount + IGSTAmount);
      itemTotals.itemBaseTotal += toFixedNumber(amount);
      itemTotals.itemCGST += CGSTAmount;
      itemTotals.itemSGST += SGSTAmount;
      itemTotals.itemIGST += IGSTAmount;
      itemTotals.itemSubTotal += subTotal;

      form.patchValue({ CGSTAmount, SGSTAmount, IGSTAmount, subTotal, amount }, { emitEvent: false });
    });
    itemTotals.itemBaseTotal = toFixedNumber(itemTotals.itemBaseTotal);
    itemTotals.itemCGST = toFixedNumber(itemTotals.itemCGST);
    itemTotals.itemSGST = toFixedNumber(itemTotals.itemSGST);
    itemTotals.itemIGST = toFixedNumber(itemTotals.itemIGST);
    itemTotals.itemSubTotal = toFixedNumber(itemTotals.itemSubTotal);
    this.bulkUploadForm.patchValue({ ...itemTotals, baseTotal: itemTotals.itemBaseTotal });
  }

  populateGstDetails(): void {
    if (!this.invoiceItemDetails.length) {
      this.bulkUploadForm.patchValue({ gstSubTotal: 0, CGST: 0, SGST: 0, IGST: 0 });
      return;
    }
    const invoiceInfo = this.bulkUploadForm.getRawValue();

    const totals = {
      CGST: toFixedNumber((invoiceInfo.itemCGST ?? 0) + (invoiceInfo.addItemCGST ?? 0)),
      SGST: toFixedNumber((invoiceInfo.itemSGST ?? 0) + (invoiceInfo.addItemSGST ?? 0)),
      IGST: toFixedNumber((invoiceInfo.itemIGST ?? 0) + (invoiceInfo.addItemIGST ?? 0)),
      gstSubTotal: 0
    };
    totals.gstSubTotal = toFixedNumber(totals.CGST + totals.SGST + totals.IGST);
    this.bulkUploadForm.patchValue(totals);
  }

  calculateTotal() {
    const totals = this.bulkUploadForm.getRawValue();
    const grandTotal = (totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0) + (totals.CGST ?? 0) + (totals.SGST ?? 0) + (totals.IGST ?? 0) + (totals.TCS ?? 0);
    const roundGrandTotal = toFixedNumber(Math.round(grandTotal));
    const roundOfAmount = toFixedNumber(roundGrandTotal - grandTotal);
    this.bulkUploadForm.patchValue({ subTotal: toFixedNumber((totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0)), roundOfAmount, grandTotal: roundGrandTotal });
  }

  calculateTcs(): void {
    let totalTCS = 0;
    const value = this.bulkUploadForm.controls.invoiceTcsDetails.getRawValue();
    const tcs = Math.round(toFixedNumber(((value?.assessableValue ?? 0) * (value?.rate ?? 0)) / 100));
    totalTCS += tcs;
    this.bulkUploadForm.controls.invoiceTcsDetails.patchValue({ amount: tcs }, { emitEvent: false });
    totalTCS = toFixedNumber(totalTCS);
    this.bulkUploadForm.patchValue({ TCS: totalTCS });
  }

  isFormValid(_messageService: MessageService): boolean {
    const invoiceInfo = this.bulkUploadForm.getRawValue();
    if (invoiceInfo.CGST && invoiceInfo.CGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'CGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (invoiceInfo.SGST && invoiceInfo.SGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'SGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (invoiceInfo.IGST && invoiceInfo.IGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'IGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (invoiceInfo.TCS && invoiceInfo.TCS < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'TCS amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    this.getFormValidationErrors(this.bulkUploadForm);
    return !this.bulkUploadForm.invalid;
  }

  getFormValidationErrors(form: FormGroup | FormArray, path: string = ''): void {
    Object.keys(form.controls).forEach((key) => {
      const control = form.get(key);
      const currentPath = path ? `${path}.${key}` : key;

      if (control instanceof FormGroup || control instanceof FormArray) {
        this.getFormValidationErrors(control, currentPath);
      } else if (control && control.invalid && control.errors) {
        console.log(`Error in "${currentPath}":`, control.errors);
      }
    });
  }

  buildPayload() {
    const invoiceInfo = this.bulkUploadForm.getRawValue();
    if (invoiceInfo?.date) {
      invoiceInfo.date = moment(invoiceInfo.date).format('YYYY-MM-DD HH:mm:ss');
    }
    invoiceInfo.invoiceItemDetails.forEach((val) => {
      val.hsnSacCode = val.hsnSacCode ? val.hsnSacCode?.toString() : '';
    });

    return invoiceInfo;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

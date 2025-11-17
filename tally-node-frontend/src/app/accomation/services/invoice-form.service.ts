import { inject, Injectable, OnDestroy } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EGstType, IInvoiceStaticValues } from '../../shared/models/common.model';
import { combineLatest, debounceTime, distinctUntilChanged, map, Observable, shareReplay, startWith, Subject, takeUntil } from 'rxjs';
import { toFixedNumber } from '../../shared/utilities/general';
import moment from 'moment';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { MessageService } from 'primeng/api';
import {
  EInvoiceModuleType,
  IInvoice,
  IInvoiceAdditionalItems,
  IInvoiceAdditionalItemsForm,
  IInvoiceForm,
  IInvoiceItemDetails,
  IInvoiceItemDetailsForm,
  IInvoiceTcsDetailForm,
  IInvoiceTcsDetails
} from '../../shared/models/invoice.model';
import { LookupMasterDataTypeCd } from '../../shared/models/lookupMasterData.model';
import { LocalStorageKey } from '../../shared/constant/localStorageKey.constant';
import { hsnSacCodeLengthValidator } from '../../shared/utils/common.utils';

@Injectable({
  providedIn: 'root'
})
export class InvoiceFormService implements OnDestroy {
  fb = inject(FormBuilder);
  _localStorageService = inject(LocalStorageService);
  isReviewOrArchive: boolean = false;
  isReadonly: boolean = false;
  isEditing: boolean = false;
  private readonly destroy$ = new Subject<void>();
  invoiceForm: FormGroup<IInvoiceForm> = this.fb.group<IInvoiceForm>(
    {
      id: this.fb.control(null),
      saleId: this.fb.control({ value: null, disabled: true }),
      voucherType: this.fb.control(null, Validators.required),
      voucherTypeGUID: this.fb.control(null, Validators.required),
      voucherNumberSerial: this.fb.control(null, Validators.required),
      voucherNumberSerialOriginal: this.fb.control(null),
      date: this.fb.control(new Date(), Validators.required),
      billNo: this.fb.control({ value: null, disabled: true }, Validators.required),
      billNoOriginal: this.fb.control({ value: null, disabled: true }),
      invoiceNo: this.fb.control(null, Validators.required),
      invoiceNoOriginal: this.fb.control(null),
      companyName: this.fb.control(this._localStorageService.getItem(LocalStorageKey.COMPANY_NAME), Validators.required),
      companyGstRegistration: this.fb.control(null),
      companyGstRegistrationGUID: this.fb.control(null),
      companyGSTIN: this.fb.control(null, Validators.pattern(/^\w+$/)),
      companyContactNo: this.fb.control(null),
      companyEmail: this.fb.control(null),
      companyPAN: this.fb.control(null),
      companyStateId: this.fb.control(this._localStorageService.getCompanyState()?.id || null, Validators.required),
      companyAdd1: this.fb.control(null, Validators.required),
      companyAdd2: this.fb.control(null, Validators.required),
      companyCity: this.fb.control(null, Validators.required),
      companyPin: this.fb.control(null, Validators.required),
      partyName: this.fb.control(null, Validators.required),
      partyGSTIN: this.fb.control(null, Validators.pattern(/^\w+$/)),
      partyContactNo: this.fb.control(null),
      partyEmail: this.fb.control(null),
      partyPAN: this.fb.control(null),
      partyStateId: this.fb.control(null, Validators.required),
      partyAdd1: this.fb.control(null, Validators.required),
      partyAdd2: this.fb.control(null, Validators.required),
      partyCity: this.fb.control(null, Validators.required),
      partyPin: this.fb.control(null, Validators.required),
      isShipToEnabled: this.fb.control(false),
      isShipToSameAsBillTo: this.fb.control(false),
      shipToName: this.fb.control(null),
      shipToGSTIN: this.fb.control(null, Validators.pattern(/^\w+$/)),
      shipToContactNo: this.fb.control(null),
      shipToEmail: this.fb.control(null),
      shipToPAN: this.fb.control(null),
      shipToStateId: this.fb.control(null),
      shipToAdd1: this.fb.control(null),
      shipToAdd2: this.fb.control(null),
      shipToCity: this.fb.control(null),
      shipToPin: this.fb.control(null),
      poNo: this.fb.control(null),
      poDate: this.fb.control(null),
      challanNo: this.fb.control(null),
      challanDate: this.fb.control(null),
      vehicleNo: this.fb.control(null),
      creditDays: this.fb.control(null),
      transName: this.fb.control(null),
      lrNo: this.fb.control(null),
      remarks: this.fb.control(null),
      errorMsg: this.fb.control(null),
      baseTotal: this.fb.control(0, Validators.required),
      subTotal: this.fb.control(0, Validators.required),
      CGST: this.fb.control(0, Validators.required),
      SGST: this.fb.control(0, Validators.required),
      IGST: this.fb.control(0, Validators.required),
      TCS: this.fb.control(0, Validators.required),
      itemBaseTotal: this.fb.control(0, Validators.required),
      itemSubTotal: this.fb.control(0, Validators.required),
      itemCGST: this.fb.control(0, Validators.required),
      itemSGST: this.fb.control(0, Validators.required),
      itemIGST: this.fb.control(0, Validators.required),
      addItemBaseTotal: this.fb.control(0, Validators.required),
      addItemSubTotal: this.fb.control(0, Validators.required),
      addItemCGST: this.fb.control(0, Validators.required),
      addItemSGST: this.fb.control(0, Validators.required),
      addItemIGST: this.fb.control(0, Validators.required),
      gstSubTotal: this.fb.control(0, Validators.required),
      roundOfAmount: this.fb.control(0, Validators.required),
      grandTotal: this.fb.control(0, Validators.required),
      eWayBillId: this.fb.control(null),
      ewayBillNo: this.fb.control(null),
      ewayBillDate: this.fb.control(null),
      validUpto: this.fb.control(null),
      eInvoiceId: this.fb.control(null),
      ackNo: this.fb.control(null),
      ackDate: this.fb.control(null),
      irn: this.fb.control(null),
      isEWayCreatedFromEInvoice: this.fb.control(false),
      invoiceItemDetails: this.fb.array<FormGroup<IInvoiceItemDetailsForm>>([]),
      invoiceAddItemDetails: this.fb.array<FormGroup<IInvoiceAdditionalItemsForm>>([]),
      invoiceTcsDetails: this.fb.array<FormGroup<IInvoiceTcsDetailForm>>([]),
      isCreatedFromEInvoice: this.fb.control(null),
      cancelDate: this.fb.control(null),
      isGenerateEWayBill: this.fb.control(null),
      supplyType: this.fb.control({ value: LookupMasterDataTypeCd.SUPPLY_TYPE.OUTWARD, disabled: true }),
      subType: this.fb.control({ value: LookupMasterDataTypeCd.SUB_TYPE.SUPPLY, disabled: true }),
      docType: this.fb.control({ value: LookupMasterDataTypeCd.DOCUMENT_TYPE.TAX_INVOICE, disabled: true }),
      transactionType: this.fb.control({ value: LookupMasterDataTypeCd.BILL_TRANSACTION_TYPE.REGULAR, disabled: true }),
      dispatchFrom: this.fb.control(null),
      dispatchFromGUID: this.fb.control(null),
      dispatchFromGSTIN: this.fb.control(null),
      dispatchFromAdd1: this.fb.control(null),
      dispatchFromAdd2: this.fb.control(null),
      dispatchFromAdd3: this.fb.control(null),
      dispatchFromAdd4: this.fb.control(null),
      dispatchFromAdd5: this.fb.control(null),
      dispatchFromPin: this.fb.control(null),
      dispatchFromState: this.fb.control(null),
      transporterId: this.fb.control(null),
      distance: this.fb.control(0),
      mode: this.fb.control(null),
      vehicleType: this.fb.control(LookupMasterDataTypeCd.VEHICLE_TYPE.REGULAR),
      transDocNo: this.fb.control(null),
      transDocDate: this.fb.control(null),
      invoiceType: this.fb.control(null)
    },
    { updateOn: 'blur' }
  );

  invoiceType$: Observable<EInvoiceModuleType | null> = this.invoiceForm.controls.invoiceType.valueChanges.pipe(
    startWith(EInvoiceModuleType.WITHOUT_JOURNAL_ITEM),
    distinctUntilChanged(),
    takeUntil(this.destroy$),
    shareReplay(1)
  );

  constructor() {
    this.setupFormListeners();
  }

  getValue(controlName: keyof IInvoiceForm) {
    return this.invoiceForm.get(controlName)?.value ?? null;
  }

  getControls(controlName: keyof IInvoiceForm): FormControl {
    return this.invoiceForm.get(controlName) as FormControl;
  }

  get invoiceItemDetailForm() {
    return this.invoiceForm.controls.invoiceItemDetails;
  }

  get isInvoiceItemDetailsInvalid(): boolean {
    return this.invoiceItemDetailForm.controls.some((group) => group.invalid && group.touched);
  }

  addInvoiceItemDetails(values?: Partial<IInvoiceItemDetails>, emitEvent?: boolean) {
    const invoiceItemDetails: FormGroup<IInvoiceItemDetailsForm> = this.fb.group<IInvoiceItemDetailsForm>({
      id: this.fb.control(null),
      description: this.fb.control(null),
      hsnSacCode: this.fb.control(null, hsnSacCodeLengthValidator),
      amount: this.fb.control(0),
      GSTRate: this.fb.control({ value: 0, disabled: true }),
      CGSTRate: this.fb.control(0),
      CGSTAmount: this.fb.control({ value: 0, disabled: true }),
      SGSTRate: this.fb.control(0),
      SGSTAmount: this.fb.control({ value: 0, disabled: true }),
      IGSTRate: this.fb.control(0),
      IGSTAmount: this.fb.control({ value: 0, disabled: true }),
      subTotal: this.fb.control({ value: 0, disabled: true }),
      itemName: this.fb.control(null, Validators.required),
      itemNameGUID: this.fb.control(null),
      stockItemUnit: this.fb.control(null),
      quantity: this.fb.control(0),
      rate: this.fb.control(0),
      discount: this.fb.control(0)
    });
    if (values) {
      invoiceItemDetails.patchValue(values);
    }
    this.invoiceItemDetailForm.push(invoiceItemDetails, { emitEvent });
  }

  removeInvoiceItemDetails(index: number) {
    this.invoiceItemDetailForm.removeAt(index);
  }

  get invoiceAdditionalDetailsForm() {
    return this.invoiceForm.controls.invoiceAddItemDetails;
  }

  get isInvoiceAdditionalDetailsInvalid(): boolean {
    return this.invoiceAdditionalDetailsForm.controls.some((group) => group.invalid && group.touched);
  }

  addInvoiceAdditionalDetails(value?: Partial<IInvoiceAdditionalItems>, emitEvent?: boolean) {
    const additionalDetails: FormGroup<IInvoiceAdditionalItemsForm> = this.fb.group<IInvoiceAdditionalItemsForm>({
      id: this.fb.control(null),
      taxableValue: this.fb.control(false, { updateOn: 'change' }),
      ledgerName: this.fb.control(null),
      ledgerNameGUID: this.fb.control(null),
      amount: this.fb.control(0),
      GSTRate: this.fb.control({ value: 0, disabled: true }),
      CGSTRate: this.fb.control({ value: 0, disabled: true }),
      CGSTAmount: this.fb.control({ value: 0, disabled: true }),
      SGSTRate: this.fb.control({ value: 0, disabled: true }),
      SGSTAmount: this.fb.control({ value: 0, disabled: true }),
      IGSTRate: this.fb.control({ value: 0, disabled: true }),
      IGSTAmount: this.fb.control({ value: 0, disabled: true }),
      subTotal: this.fb.control({ value: 0, disabled: true })
    });
    if (value) {
      additionalDetails.patchValue(value);
    }
    this.invoiceAdditionalDetailsForm.push(additionalDetails, { emitEvent });
  }

  removeInvoiceAdditionalDetails(index: number) {
    this.invoiceAdditionalDetailsForm.removeAt(index);
  }

  get invoiceTcsDetailsForm() {
    return this.invoiceForm.controls.invoiceTcsDetails;
  }

  addInvoiceTcsDetails(value?: Partial<IInvoiceTcsDetails>, emitEvent?: boolean) {
    const itemGroup: FormGroup<IInvoiceTcsDetailForm> = this.fb.group<IInvoiceTcsDetailForm>({
      id: this.fb.control(null),
      ledger: this.fb.control(null),
      ledgerGUID: this.fb.control(null),
      assessableValue: this.fb.control(
        (this.invoiceForm.controls?.baseTotal?.value ?? 0) + (this.invoiceForm.controls?.addItemBaseTotal?.value ?? 0) + (this.invoiceForm.controls?.gstSubTotal?.value ?? 0)
      ),
      rate: this.fb.control(0),
      amount: this.fb.control({ value: 0, disabled: true })
    });
    if (value) {
      itemGroup.patchValue(value);
    }
    this.invoiceTcsDetailsForm.push(itemGroup, { emitEvent });
  }

  removeInvoiceTcsDetails(index: number) {
    this.invoiceTcsDetailsForm.removeAt(index);
  }

  getGstType() {
    const partyStateId = this.invoiceForm.controls.partyStateId?.value;
    const companyStateId = this.invoiceForm.controls.companyStateId?.value;
    let gstType: EGstType | null = null;
    if (partyStateId && companyStateId) {
      if (partyStateId === companyStateId) {
        gstType = EGstType.S_CGST;
      } else {
        gstType = EGstType.IGST;
      }
    }

    if (!gstType) {
      const firstItem =
        this.invoiceItemDetailForm?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate) ||
        this.invoiceAdditionalDetailsForm?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate);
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

  get isWithItemInvoiceType() {
    return this.invoiceForm.controls.invoiceType.value === EInvoiceModuleType.WITH_ITEM;
  }
  get isWithOutItemInvoiceType() {
    return this.invoiceForm.controls.invoiceType.value === EInvoiceModuleType.WITHOUT_JOURNAL_ITEM;
  }
  get GSTIN() {
    return this.invoiceForm.get('companyGSTIN')?.value;
  }

  patchFormValue(value: IInvoice, isDisabled: boolean = false) {
    this.invoiceItemDetailForm.clear();
    this.invoiceAdditionalDetailsForm.clear();
    this.invoiceForm.reset();
    this.isEditing = true;
    value.invoiceItemDetails.forEach((item) => {
      this.addInvoiceItemDetails(item, false);
    });
    value.invoiceAddItemDetails.forEach((item) => {
      this.addInvoiceAdditionalDetails(item, false);
    });
    value.invoiceTcsDetails.forEach((item) => {
      this.addInvoiceTcsDetails(item, false);
    });
    this.invoiceForm.patchValue(
      {
        ...value,
        date: new Date(value.date),
        poDate: value.poDate ? new Date(value.poDate) : null,
        challanDate: value.challanDate ? new Date(value.challanDate) : null,
        companyPin: value.companyPin || null,
        partyPin: value.partyPin || null,
        shipToPin: value.shipToPin || null,
        voucherNumberSerialOriginal: value.voucherNumberSerial,
        invoiceNoOriginal: value.invoiceNo,
        billNoOriginal: value.billNo
      },
      { emitEvent: true }
    );
    if (value.voucherTypeGUID && value.voucherNumberSerial) {
      this.invoiceForm.controls.voucherTypeGUID.disable();
      this.invoiceForm.controls.voucherNumberSerial.disable();
      this.invoiceForm.controls.billNo.disable();
      this.invoiceForm.controls.invoiceNo.disable();
    }
    this.validateTransactionType();
    if (isDisabled) {
      this.isReadonly = true;
      this.invoiceForm.disable();
    }
  }

  patchPartialFormValue(value: Partial<IInvoice>) {
    this.invoiceForm.patchValue({ ...value });
  }

  clearGstField(item: FormGroup<IInvoiceAdditionalItemsForm | IInvoiceItemDetailsForm>, type: 'CGST' | 'SGST' | 'IGST') {
    if (type === 'CGST' || type === 'SGST') {
      item.controls.CGSTRate.setValue(0);
      item.controls.SGSTRate.setValue(0);
    } else {
      item.controls.IGSTRate.setValue(0);
    }
  }

  totals$: Observable<IInvoiceStaticValues> = combineLatest([
    this.invoiceForm.controls.baseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.subTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.CGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.SGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.IGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.itemBaseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.itemSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.itemCGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.itemSGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.itemIGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.addItemSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.addItemBaseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.addItemCGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.addItemSGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.addItemIGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.gstSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.TCS.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.roundOfAmount.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.invoiceForm.controls.grandTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
  ]).pipe(
    map(
      ([
        baseTotal,
        subTotal,
        CGST,
        SGST,
        IGST,
        itemBaseTotal,
        itemSubTotal,
        itemCGST,
        itemSGST,
        itemIGST,
        addItemSubTotal,
        addItemBaseTotal,
        addItemCGST,
        addItemSGST,
        addItemIGST,
        gstSubTotal,
        TCS,
        roundOfAmount,
        grandTotal
      ]) => ({
        baseTotal,
        subTotal,
        CGST,
        SGST,
        IGST,
        itemBaseTotal,
        itemSubTotal,
        itemCGST,
        itemSGST,
        itemIGST,
        addItemSubTotal,
        addItemBaseTotal,
        addItemCGST,
        addItemSGST,
        addItemIGST,
        gstSubTotal,
        TCS,
        roundOfAmount,
        grandTotal
      })
    ),
    shareReplay(1)
  );

  private setupFormListeners(): void {
    this.invoiceItemDetailForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });
    this.invoiceAdditionalDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.calculateAdditionItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.invoiceForm.controls.partyName.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.calculateAdditionItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.invoiceForm.controls.companyGstRegistration.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
    });

    this.invoiceTcsDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.calculateTcs();
      this.calculateTotal();
    });

    combineLatest([
      this.invoiceForm.controls.isShipToSameAsBillTo.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyName.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyGSTIN.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyContactNo.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyEmail.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyPAN.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyStateId.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyAdd1.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyAdd2.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyCity.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
      this.invoiceForm.controls.partyPin.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
    ]).subscribe((res) => {
      const formValue = this.invoiceForm.getRawValue();
      if (formValue.isShipToSameAsBillTo && formValue.isShipToEnabled) {
        this.invoiceForm.patchValue({
          shipToName: formValue.partyName,
          shipToGSTIN: formValue.partyGSTIN,
          shipToContactNo: formValue.partyContactNo,
          shipToEmail: formValue.partyEmail,
          shipToPAN: formValue.partyPAN,
          shipToStateId: formValue.partyStateId,
          shipToAdd1: formValue.partyAdd1,
          shipToAdd2: formValue.partyAdd2,
          shipToCity: formValue.partyCity,
          shipToPin: formValue.partyPin
        });
        this.toggleFields(
          ['shipToName', 'shipToGSTIN', 'shipToContactNo', 'shipToEmail', 'shipToPAN', 'shipToStateId', 'shipToAdd1', 'shipToAdd2', 'shipToCity', 'shipToPin'],
          false,
          false
        );
      } else if (formValue.isShipToEnabled) {
        this.toggleFields(
          ['shipToName', 'shipToGSTIN', 'shipToContactNo', 'shipToEmail', 'shipToPAN', 'shipToStateId', 'shipToAdd1', 'shipToAdd2', 'shipToCity', 'shipToPin'],
          true,
          false
        );
      }
    });

    this.invoiceForm.controls.isShipToEnabled.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.updateValidation(
        this.invoiceForm,
        !!this.getValue('isShipToEnabled'),
        ['shipToName', 'shipToGSTIN', 'shipToContactNo', 'shipToEmail', 'shipToPAN', 'shipToStateId', 'shipToAdd1', 'shipToAdd2', 'shipToCity', 'shipToPin'],
        true,
        true
      );
    });

    this.invoiceType$.subscribe(() => {
      this.toggleItemLedgerFromDetails();
    });

    this.invoiceForm.controls.partyGSTIN.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.calculateAdditionItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.invoiceForm.controls.companyGstRegistrationGUID.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
    });
    this.invoiceForm.controls.companyStateId.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
    });
    this.invoiceForm.controls.partyStateId.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
    });
  }

  updateValidation(control: AbstractControl, add: boolean, fields: string[], disable: boolean = true, setNullWhenDisable: boolean = false): void {
    fields.forEach((field) => {
      const fieldControl = control.get(field);
      if (fieldControl) {
        add ? fieldControl.addValidators(Validators.required) : fieldControl.removeValidators(Validators.required);
        if (disable) {
          add && !this.isReadonly ? fieldControl.enable({ emitEvent: false }) : fieldControl.disable({ emitEvent: false });
          setNullWhenDisable && !add ? fieldControl.setValue(null, { emitEvent: false }) : null;
        }
        fieldControl.updateValueAndValidity({ emitEvent: false });
      }
    });
  }

  toggleGstFields(): void {
    const toggleFields = (control: AbstractControl, enable: boolean, fields: string[], value: number = 0) => {
      fields.forEach((field) => {
        const fieldControl = control.get(field);
        if (fieldControl) {
          if (!enable) fieldControl.setValue(value, { emitEvent: false });
          enable && !this.isReadonly ? fieldControl.enable({ emitEvent: false }) : fieldControl.disable({ emitEvent: false });
        }
      });
    };

    [...this.invoiceItemDetailForm.controls, ...this.invoiceAdditionalDetailsForm.controls].forEach((control) => {
      const { CGSTRate, SGSTRate, IGSTRate } = control.controls;

      // Ensure rates have default values if null
      [CGSTRate, SGSTRate, IGSTRate].forEach((rate) => {
        if (rate && rate.value === null) rate.setValue(0, { emitEvent: false });
      });

      const gstType = this.getGstType();
      const hasCGST_SGST = gstType === EGstType.S_CGST || !!CGSTRate?.value || !!SGSTRate?.value;
      // Use type assertion to safely check `taxableValue`
      const formValue = control.value as Partial<IInvoiceItemDetails & IInvoiceAdditionalItems>;
      const hasTaxableValue = formValue.taxableValue !== undefined;

      if (hasTaxableValue && formValue.taxableValue === false) {
        toggleFields(control, false, ['CGSTRate', 'SGSTRate', 'IGSTRate']);
        return;
      }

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
  calculateItemValue(): void {
    const itemTotals = {
      itemBaseTotal: 0,
      itemCGST: 0,
      itemSGST: 0,
      itemIGST: 0,
      itemSubTotal: 0
    };
    this.invoiceItemDetailForm.controls.forEach((form) => {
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
    this.invoiceForm.patchValue({ ...itemTotals, baseTotal: itemTotals.itemBaseTotal });
  }

  calculateAdditionItemValue(): void {
    const itemTotals = {
      addItemBaseTotal: 0,
      addItemCGST: 0,
      addItemSGST: 0,
      addItemIGST: 0,
      addItemSubTotal: 0
    };
    this.invoiceAdditionalDetailsForm.controls.forEach((form) => {
      const item = form.getRawValue();
      const amount = item.amount ?? 0;
      const CGSTRate = item.CGSTRate ?? 0;
      const SGSTRate = item.SGSTRate ?? 0;
      const IGSTRate = item.IGSTRate ?? 0;

      const CGSTAmount = toFixedNumber((amount * CGSTRate) / 100);
      const SGSTAmount = toFixedNumber((amount * SGSTRate) / 100);
      const IGSTAmount = toFixedNumber((amount * IGSTRate) / 100);
      const subTotal = toFixedNumber(amount + CGSTAmount + SGSTAmount + IGSTAmount);
      itemTotals.addItemBaseTotal += toFixedNumber(amount);
      itemTotals.addItemCGST += CGSTAmount;
      itemTotals.addItemSGST += SGSTAmount;
      itemTotals.addItemIGST += IGSTAmount;
      itemTotals.addItemSubTotal += subTotal;

      form.patchValue(
        {
          CGSTAmount: toFixedNumber(CGSTAmount),
          SGSTAmount: toFixedNumber(SGSTAmount),
          IGSTAmount: toFixedNumber(IGSTAmount),
          subTotal: toFixedNumber(subTotal),
          amount: toFixedNumber(amount)
        },
        { emitEvent: false }
      );
    });
    itemTotals.addItemBaseTotal = toFixedNumber(itemTotals.addItemBaseTotal);
    itemTotals.addItemCGST = toFixedNumber(itemTotals.addItemCGST);
    itemTotals.addItemSGST = toFixedNumber(itemTotals.addItemSGST);
    itemTotals.addItemIGST = toFixedNumber(itemTotals.addItemIGST);
    itemTotals.addItemSubTotal = toFixedNumber(itemTotals.addItemSubTotal);
    const values = this.invoiceForm.getRawValue();
    this.invoiceForm.patchValue({ ...itemTotals, subTotal: toFixedNumber((values?.baseTotal ?? 0) + itemTotals.addItemBaseTotal) });
  }

  populateGstDetails(): void {
    if (!this.invoiceItemDetailForm.length && !this.invoiceAdditionalDetailsForm.length) {
      this.invoiceForm.patchValue({ gstSubTotal: 0, CGST: 0, SGST: 0, IGST: 0 });
      return;
    }
    const invoiceInfo = this.invoiceForm.getRawValue();

    const totals = {
      CGST: toFixedNumber((invoiceInfo.itemCGST ?? 0) + (invoiceInfo.addItemCGST ?? 0)),
      SGST: toFixedNumber((invoiceInfo.itemSGST ?? 0) + (invoiceInfo.addItemSGST ?? 0)),
      IGST: toFixedNumber((invoiceInfo.itemIGST ?? 0) + (invoiceInfo.addItemIGST ?? 0)),
      gstSubTotal: 0
    };
    totals.gstSubTotal = toFixedNumber(totals.CGST + totals.SGST + totals.IGST);
    this.invoiceForm.patchValue(totals);
  }

  calculateTcs(): void {
    let totalTCS = 0;
    this.invoiceTcsDetailsForm.controls.forEach((form) => {
      const value = form.getRawValue();
      const tcs = Math.round(toFixedNumber(((value?.assessableValue ?? 0) * (value?.rate ?? 0)) / 100));
      totalTCS += tcs;
      !!tcs ? this.updateValidation(form, true, ['ledger'], false) : this.updateValidation(form, false, ['ledger'], false);
      form.patchValue({ amount: tcs }, { emitEvent: false });
    });
    totalTCS = toFixedNumber(totalTCS);
    this.invoiceForm.patchValue({ TCS: totalTCS });
  }

  calculateTotal() {
    const totals = this.invoiceForm.getRawValue();
    const grandTotal = (totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0) + (totals.CGST ?? 0) + (totals.SGST ?? 0) + (totals.IGST ?? 0) + (totals.TCS ?? 0);
    const roundGrandTotal = toFixedNumber(Math.round(grandTotal));
    const roundOfAmount = toFixedNumber(roundGrandTotal - grandTotal);
    this.invoiceForm.patchValue({ subTotal: toFixedNumber((totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0)), roundOfAmount, grandTotal: roundGrandTotal });
  }

  setNewForm() {
    this.setupAddManuallyForm();
  }

  setupAddManuallyForm() {
    this.invoiceForm.reset({
      invoiceType: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM,
      isShipToEnabled: false,
      isShipToSameAsBillTo: false,
      date: new Date(),
      companyName: this._localStorageService.getItem(LocalStorageKey.COMPANY_NAME),
      companyStateId: this._localStorageService.getCompanyState()?.id
    });
    this.invoiceForm.controls.partyName.enable();
    this.invoiceForm.updateValueAndValidity();
    this.addInvoiceItemDetails();
  }

  buildPayload() {
    const invoiceInfo = this.invoiceForm.getRawValue();
    if (invoiceInfo?.date) {
      invoiceInfo.date = moment(invoiceInfo.date).format('YYYY-MM-DD HH:mm:ss');
    }
    if (invoiceInfo?.poDate) {
      invoiceInfo.poDate = moment(invoiceInfo.poDate).format('YYYY-MM-DD HH:mm:ss');
    }
    if (invoiceInfo?.challanDate) {
      invoiceInfo.challanDate = moment(invoiceInfo.challanDate).format('YYYY-MM-DD HH:mm:ss');
    }
    invoiceInfo.invoiceItemDetails.forEach((val) => {
      val.hsnSacCode = val.hsnSacCode ? val.hsnSacCode?.toString() : '';
    });

    invoiceInfo.invoiceAddItemDetails = invoiceInfo.invoiceAddItemDetails.filter((item) => item.amount !== 0);
    return invoiceInfo;
  }

  isFormValid(_messageService: MessageService): boolean {
    const invoiceInfo = this.invoiceForm.getRawValue();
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
    return !this.invoiceForm.invalid;
  }

  toggleFields(controls: Array<keyof IInvoiceForm>, condition: boolean, setNullWhenDisable: boolean = true) {
    controls.forEach((controlName) => {
      const control = this.getControls(controlName);
      if (condition && !this.isReadonly) {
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

  toggleItemLedgerFromDetails() {
    if (this.isReadonly) return;
    this.invoiceItemDetailForm.controls.forEach((form) => {
      form.controls.itemName.setValue(null);
      if (this.isWithOutItemInvoiceType) {
        form.controls.quantity.removeValidators(Validators.required);
      } else {
        form.controls.quantity.addValidators(Validators.required);
      }
      form.updateValueAndValidity({ emitEvent: false });
    });
    this.invoiceAdditionalDetailsForm.controls.forEach((form) => {
      form.controls.ledgerName.setValue(null);
      form.updateValueAndValidity({ emitEvent: false });
    });
  }

  changeEWayOrEInvoiceValidators(isAddValidator: boolean) {
    const invoiceFormValue = this.invoiceForm.getRawValue();

    const functionName: 'addValidators' | 'removeValidators' = isAddValidator ? 'addValidators' : 'removeValidators';
    const functionNameForTransportId: 'addValidators' | 'removeValidators' =
      isAddValidator && invoiceFormValue.invoiceType === EInvoiceModuleType.WITH_ITEM ? 'addValidators' : 'removeValidators';
    this.getControls('supplyType')[functionName](Validators.required);
    this.getControls('subType')[functionName](Validators.required);
    this.getControls('docType')[functionName](Validators.required);
    this.getControls('transactionType')[functionName]([Validators.required, Validators.pattern(/^\w+$/)]);
    this.getControls('transporterId')[functionNameForTransportId](Validators.required);
    this.getControls('transactionType')[functionName](Validators.pattern(/^\w+$/));
    this.getControls('vehicleType')[functionName](Validators.required);
    this.getControls('mode')[functionName](Validators.required);
  }

  validateTransactionType() {
    const formVale = this.invoiceForm.getRawValue();
    if (formVale.isShipToEnabled && formVale.partyGSTIN !== formVale.shipToGSTIN) {
      // ship to available
      if (formVale.dispatchFrom) {
        // combination
        this.getControls('transactionType').setValue(LookupMasterDataTypeCd.BILL_TRANSACTION_TYPE.COMBINATION_OF_2_AND_3);
      } else {
        // bill to ship to
        this.getControls('transactionType').setValue(LookupMasterDataTypeCd.BILL_TRANSACTION_TYPE.BILL_TO_SHIP_TO);
      }
    } else if (!formVale.isShipToEnabled || formVale.partyGSTIN === formVale.shipToGSTIN) {
      // ship to not available or it is same as bill To
      if (formVale.dispatchFrom) {
        // bill from dispatch from
        this.getControls('transactionType').setValue(LookupMasterDataTypeCd.BILL_TRANSACTION_TYPE.BILL_FROM_DISPATCH_FROM);
      } else {
        // regular
        this.getControls('transactionType').setValue(LookupMasterDataTypeCd.BILL_TRANSACTION_TYPE.REGULAR);
      }
    } else {
      // regular
      this.getControls('transactionType').setValue(LookupMasterDataTypeCd.BILL_TRANSACTION_TYPE.REGULAR);
    }
  }

  getInvoiceDetailsControl(index: number, controlName: keyof IInvoiceItemDetailsForm) {
    return this.invoiceForm.controls.invoiceItemDetails.at(index).get(controlName) as FormControl;
  }

  getControl(path: string) {
    return this.invoiceForm.get(path) as FormControl;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

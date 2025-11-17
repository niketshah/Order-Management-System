import { inject, Injectable, OnDestroy } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged, map, Observable, shareReplay, startWith, Subject, takeUntil } from 'rxjs';
import { toFixedNumber } from '../../shared/utilities/general';
import moment from 'moment';
import { EGstType, IQuotationStaticValues } from '../../shared/models/common.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { MessageService } from 'primeng/api';
import {
  EQuotationType,
  IQuotation,
  IQuotationAdditionalItems,
  IQuotationAdditionalItemsForm,
  IQuotationForm,
  IQuotationItemDetails,
  IQuotationItemDetailsForm
} from '../../shared/models/quotation.model';
import { hsnSacCodeLengthValidator } from '../../shared/utils/common.utils';

@Injectable({
  providedIn: 'root'
})
export class QuotationFormService implements OnDestroy {
  fb = inject(FormBuilder);
  _localStorageService = inject(LocalStorageService);
  isReadonly: boolean = false;
  isEditing: boolean = false;
  private readonly destroy$ = new Subject<void>();
  quotationForm: FormGroup<IQuotationForm> = this.fb.group<IQuotationForm>(
    {
      id: this.fb.control(null),
      processStatus: this.fb.control(null),
      seriesName: this.fb.control(null),
      prefix: this.fb.control({ value: null, disabled: true }),
      suffix: this.fb.control({ value: null, disabled: true }),
      gstRegistration: this.fb.control(null),
      gstRegistrationGUID: this.fb.control(null),
      quotationNo: this.fb.control({ value: null, disabled: true }, Validators.required),
      quotationDate: this.fb.control(null, Validators.required),
      partyName: this.fb.control(null, Validators.required),
      partyGSTIN: this.fb.control(null, Validators.pattern(/^\w+$/)),
      partyEmail: this.fb.control(null, Validators.email),
      partyAddress: this.fb.control(null, Validators.required),
      partyPhone: this.fb.control(null),
      validUpto: this.fb.control(null),
      baseTotal: this.fb.control(0, Validators.required),
      subTotal: this.fb.control(0, Validators.required),
      CGST: this.fb.control(0, Validators.required),
      SGST: this.fb.control(0, Validators.required),
      IGST: this.fb.control(0, Validators.required),
      itemBaseTotal: this.fb.control(0, Validators.required),
      itemSubTotal: this.fb.control(0, Validators.required),
      itemCGST: this.fb.control(0, Validators.required),
      itemSGST: this.fb.control(0, Validators.required),
      itemIGST: this.fb.control(0, Validators.required),
      addItemSubTotal: this.fb.control(0, Validators.required),
      addItemBaseTotal: this.fb.control(0, Validators.required),
      addItemCGST: this.fb.control(0, Validators.required),
      addItemSGST: this.fb.control(0, Validators.required),
      addItemIGST: this.fb.control(0, Validators.required),
      gstSubTotal: this.fb.control(0, Validators.required),
      roundOfAmount: this.fb.control(0, Validators.required),
      grandTotal: this.fb.control(0, Validators.required),
      originalQuotationId: this.fb.control(null),
      quotationType: this.fb.control(EQuotationType.WITHOUT_JOURNAL_ITEM, Validators.required),
      version: this.fb.control(1, Validators.required),
      quotationItemDetails: this.fb.array<FormGroup<IQuotationItemDetailsForm>>([]),
      quotationAddItemDetails: this.fb.array<FormGroup<IQuotationAdditionalItemsForm>>([])
    },
    { updateOn: 'blur' }
  );

  quotationType$: Observable<EQuotationType | null> = this.quotationForm.controls.quotationType.valueChanges.pipe(
    startWith(EQuotationType.WITHOUT_JOURNAL_ITEM),
    distinctUntilChanged(),
    takeUntil(this.destroy$),
    shareReplay(1)
  );

  constructor() {
    this.setupFormListeners();
  }

  getValue(controlName: keyof IQuotation) {
    return this.quotationForm.get(controlName)?.value ?? null;
  }

  getControls(controlName: keyof IQuotation): FormControl {
    return this.quotationForm.get(controlName) as FormControl;
  }

  get quotationItemDetailsForm() {
    return this.quotationForm.controls.quotationItemDetails;
  }

  get isQuotationItemDetailsInvalid(): boolean {
    return this.quotationItemDetailsForm.controls.some((group) => group.invalid && group.touched);
  }

  addQuotationItemDetails(values?: Partial<IQuotationItemDetails>, emitEvent?: boolean) {
    const quotationItemDetails: FormGroup<IQuotationItemDetailsForm> = this.fb.group<IQuotationItemDetailsForm>({
      id: this.fb.control(null),
      itemName: this.fb.control(null, Validators.required),
      itemNameGUID: this.fb.control(null),
      description: this.fb.control(null),
      hsnSacCode: this.fb.control(null, hsnSacCodeLengthValidator),
      quantity: this.fb.control(0, Validators.required),
      stockItemUnit: this.fb.control(null),
      rate: this.fb.control(0, Validators.required),
      discount: this.fb.control(0),
      amount: this.fb.control(0, Validators.required),
      GSTRate: this.fb.control(0),
      GSTAmount: this.fb.control({ value: 0, disabled: true }),
      CGSTRate: this.fb.control({ value: 0, disabled: true }),
      CGSTAmount: this.fb.control({ value: 0, disabled: true }),
      SGSTRate: this.fb.control({ value: 0, disabled: true }),
      SGSTAmount: this.fb.control({ value: 0, disabled: true }),
      IGSTRate: this.fb.control({ value: 0, disabled: true }),
      IGSTAmount: this.fb.control({ value: 0, disabled: true }),
      subTotal: this.fb.control({ value: 0, disabled: true })
    });
    if (values) {
      quotationItemDetails.patchValue(values);
    }
    this.quotationItemDetailsForm.push(quotationItemDetails, { emitEvent });
  }

  removeQuotationItemDetails(index: number) {
    this.quotationItemDetailsForm.removeAt(index);
  }

  moveQuotationItemToAdditionalItem(index: number) {
    const item = this.quotationItemDetailsForm.at(index).getRawValue();
    this.removeQuotationItemDetails(index);
    this.addQuotationAdditionalDetails(
      {
        taxableValue: !!item.GSTRate,
        additionalItemName: item.itemName as string,
        amount: item.amount ?? 0,
        GSTRate: item.GSTRate ?? 0,
        GSTAmount: item.GSTAmount ?? 0,
        CGSTRate: item.CGSTRate ?? 0,
        CGSTAmount: item.CGSTAmount ?? 0,
        SGSTRate: item.SGSTRate ?? 0,
        SGSTAmount: item.SGSTAmount ?? 0,
        IGSTRate: item.IGSTRate ?? 0,
        IGSTAmount: item.IGSTAmount ?? 0,
        subTotal: item.subTotal ?? 0
      },
      true
    );
  }

  get quotationAdditionalDetailsForm() {
    return this.quotationForm.controls.quotationAddItemDetails;
  }

  get isQuotationAdditionalDetailsInvalid(): boolean {
    return this.quotationAdditionalDetailsForm.controls.some((group) => group.invalid && group.touched);
  }

  addQuotationAdditionalDetails(value?: Partial<IQuotationAdditionalItems>, emitEvent?: boolean) {
    const additionalDetails: FormGroup<IQuotationAdditionalItemsForm> = this.fb.group<IQuotationAdditionalItemsForm>({
      id: this.fb.control(null),
      taxableValue: this.fb.control(false, { updateOn: 'change' }),
      additionalItemName: this.fb.control(null),
      additionalItemNameGUID: this.fb.control(null),
      amount: this.fb.control(0),
      GSTRate: this.fb.control({ value: 0, disabled: true }),
      GSTAmount: this.fb.control({ value: 0, disabled: true }),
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
    this.quotationAdditionalDetailsForm.push(additionalDetails, { emitEvent });
  }

  removeQuotationAdditionalDetails(index: number) {
    this.quotationAdditionalDetailsForm.removeAt(index);
  }

  get isWithItemQuotationType() {
    return this.quotationForm.controls.quotationType.value === EQuotationType.WITH_ITEM;
  }
  get isWithOutItemQuotationType() {
    return this.quotationForm.controls.quotationType.value === EQuotationType.WITHOUT_JOURNAL_ITEM;
  }

  patchFormValue(value: IQuotation, isDisabled: boolean = false) {
    this.quotationForm.reset();
    this.quotationItemDetailsForm.clear();
    this.quotationAdditionalDetailsForm.clear();

    value.quotationItemDetails.forEach((item) => {
      this.addQuotationItemDetails(item, false);
    });
    value.quotationAddItemDetails.forEach((item) => {
      this.addQuotationAdditionalDetails(item, false);
    });
    this.quotationForm.patchValue({
      ...value,
      quotationDate: value.quotationDate ? new Date(value.quotationDate) : null,
      validUpto: value.validUpto ? new Date(value.validUpto) : null
    });
    if (isDisabled) {
      this.isReadonly = true;
      this.quotationForm.disable();
    }
  }

  patchPartialFormValue(value: Partial<IQuotation>) {
    this.quotationForm.patchValue({ ...value });
  }

  clearGstField(item: FormGroup<IQuotationAdditionalItemsForm | IQuotationItemDetailsForm>, type: 'CGST' | 'SGST' | 'IGST') {
    if (type === 'CGST' || type === 'SGST') {
      item.controls.CGSTRate.setValue(0);
      item.controls.SGSTRate.setValue(0);
    } else {
      item.controls.IGSTRate.setValue(0);
    }
  }

  totals$: Observable<IQuotationStaticValues> = combineLatest([
    this.quotationForm.controls.baseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.subTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.CGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.SGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.IGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.itemBaseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.itemSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.itemCGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.itemSGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.itemIGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.addItemSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.addItemBaseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.addItemCGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.addItemSGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.addItemIGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.gstSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.roundOfAmount.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.quotationForm.controls.grandTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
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
        roundOfAmount,
        grandTotal
      })
    ),
    shareReplay(1)
  );

  private setupFormListeners(): void {
    this.quotationItemDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });
    this.quotationAdditionalDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.calculateAdditionItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.quotationForm.controls.partyGSTIN.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.calculateAdditionItemValue();
      this.populateGstDetails();
      this.calculateTotal();
    });

    this.quotationType$.subscribe(() => {
      this.toggleItemLedgerFromDetails();
    });

    this.quotationForm.controls.gstRegistration.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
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

    [...this.quotationItemDetailsForm.controls, ...this.quotationAdditionalDetailsForm.controls].forEach((control) => {
      const { CGSTRate, SGSTRate, IGSTRate, GSTRate } = control.controls;

      // Ensure rates have default values if null
      [CGSTRate, SGSTRate, IGSTRate, GSTRate].forEach((rate) => {
        if (rate && rate.value === null) rate.setValue(0, { emitEvent: false });
      });
      if (GSTRate?.value != null) {
        CGSTRate?.setValue(0, { emitEvent: false });
        SGSTRate?.setValue(0, { emitEvent: false });
        IGSTRate?.setValue(0, { emitEvent: false });
      }

      const gstType = this.getGstType();
      const hasCGST_SGST = gstType === EGstType.S_CGST || !!CGSTRate?.value || !!SGSTRate?.value;

      // Use type assertion to safely check `taxableValue`
      const formValue = control.value as Partial<IQuotationItemDetails & IQuotationAdditionalItems>;
      const hasTaxableValue = formValue.taxableValue !== undefined;
      if (hasTaxableValue && formValue.taxableValue === false) {
        toggleFields(control, false, ['GSTRate']);
        return;
      }

      if (hasCGST_SGST && gstType !== EGstType.IGST) {
        const IGSTRateVal = GSTRate?.value;
        // toggleFields(control, false, ['IGSTRate']);
        if (!!IGSTRateVal) {
          SGSTRate.setValue(IGSTRateVal / 2, { emitEvent: false });
          CGSTRate.setValue(IGSTRateVal / 2, { emitEvent: false });
          IGSTRate.setValue(0, { emitEvent: false });
        }
        if (CGSTRate && SGSTRate && CGSTRate.value !== SGSTRate.value) {
          SGSTRate.setValue(CGSTRate.value || SGSTRate.value, { emitEvent: false });
          CGSTRate.setValue(SGSTRate.value, { emitEvent: false });
          IGSTRate.setValue(0, { emitEvent: false });
        }
        // toggleFields(control, true, ['CGSTRate', 'SGSTRate']);
        this.updateValidation(control, true, ['CGSTRate', 'SGSTRate']);
      } else {
        // toggleFields(control, true, ['IGSTRate']);
        this.updateValidation(control, false, ['CGSTRate', 'SGSTRate']);
        const GSTRateVal = GSTRate?.value;
        if (!!GSTRateVal) {
          IGSTRate.setValue(GSTRateVal, { emitEvent: false });
          SGSTRate.setValue(0, { emitEvent: false });
          CGSTRate.setValue(0, { emitEvent: false });
        }
      }

      // toggleFields(control, gstType !== EGstType.IGST, ['CGSTRate', 'SGSTRate']);
      toggleFields(control, true, ['GSTRate']);
    });
  }

  getGstType() {
    const partyGSTIN = this.quotationForm.get('partyGSTIN')?.value;
    const companyState = this._localStorageService.getCompanyState();
    let gstType: EGstType | null = null;
    if (companyState && partyGSTIN) {
      if (partyGSTIN) {
        const partyStateCode = partyGSTIN.slice(0, 2);
        if (partyStateCode && partyStateCode.length === 2 && companyState.stateCode) {
          if (partyStateCode.toUpperCase() === companyState.stateCode.toUpperCase()) {
            gstType = EGstType.S_CGST;
          } else {
            gstType = EGstType.IGST;
          }
        }
      }
    }

    if (!gstType) {
      const firstItem =
        this.quotationItemDetailsForm?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate) ||
        this.quotationAdditionalDetailsForm?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate);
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

  calculateItemValue(): void {
    const itemTotals = {
      itemBaseTotal: 0,
      itemCGST: 0,
      itemSGST: 0,
      itemIGST: 0,
      itemSubTotal: 0
    };
    this.quotationItemDetailsForm.controls.forEach((form) => {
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
      const GSTAmount = toFixedNumber(CGSTAmount + SGSTAmount + IGSTAmount);
      const subTotal = toFixedNumber(amount + CGSTAmount + SGSTAmount + IGSTAmount);
      itemTotals.itemBaseTotal += toFixedNumber(amount);
      itemTotals.itemCGST += CGSTAmount;
      itemTotals.itemSGST += SGSTAmount;
      itemTotals.itemIGST += IGSTAmount;
      itemTotals.itemSubTotal += subTotal;

      form.patchValue({ CGSTAmount, SGSTAmount, IGSTAmount, subTotal, amount, GSTAmount }, { emitEvent: false });
    });
    itemTotals.itemBaseTotal = toFixedNumber(itemTotals.itemBaseTotal);
    itemTotals.itemCGST = toFixedNumber(itemTotals.itemCGST);
    itemTotals.itemSGST = toFixedNumber(itemTotals.itemSGST);
    itemTotals.itemIGST = toFixedNumber(itemTotals.itemIGST);
    itemTotals.itemSubTotal = toFixedNumber(itemTotals.itemSubTotal);
    this.quotationForm.patchValue({ ...itemTotals, baseTotal: itemTotals.itemBaseTotal });
  }

  calculateAdditionItemValue(): void {
    const itemTotals = {
      addItemBaseTotal: 0,
      addItemCGST: 0,
      addItemSGST: 0,
      addItemIGST: 0,
      addItemSubTotal: 0
    };
    this.quotationAdditionalDetailsForm.controls.forEach((form) => {
      const item = form.getRawValue();
      const amount = item.amount ?? 0;
      const CGSTRate = item.CGSTRate ?? 0;
      const SGSTRate = item.SGSTRate ?? 0;
      const IGSTRate = item.IGSTRate ?? 0;

      const CGSTAmount = toFixedNumber((amount * CGSTRate) / 100);
      const SGSTAmount = toFixedNumber((amount * SGSTRate) / 100);
      const IGSTAmount = toFixedNumber((amount * IGSTRate) / 100);
      const GSTAmount = toFixedNumber(CGSTAmount + SGSTAmount + IGSTAmount);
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
          amount: toFixedNumber(amount),
          GSTAmount
        },
        { emitEvent: false }
      );
    });
    itemTotals.addItemBaseTotal = toFixedNumber(itemTotals.addItemBaseTotal);
    itemTotals.addItemCGST = toFixedNumber(itemTotals.addItemCGST);
    itemTotals.addItemSGST = toFixedNumber(itemTotals.addItemSGST);
    itemTotals.addItemIGST = toFixedNumber(itemTotals.addItemIGST);
    itemTotals.addItemSubTotal = toFixedNumber(itemTotals.addItemSubTotal);
    const values = this.quotationForm.getRawValue();
    this.quotationForm.patchValue({ ...itemTotals, subTotal: toFixedNumber((values?.baseTotal ?? 0) + itemTotals.addItemBaseTotal) });
  }

  populateGstDetails(): void {
    if (!this.quotationItemDetailsForm.length && !this.quotationAdditionalDetailsForm.length) {
      this.quotationForm.patchValue({ gstSubTotal: 0, CGST: 0, SGST: 0, IGST: 0 });
      return;
    }
    const totals = {
      CGST: 0,
      SGST: 0,
      IGST: 0,
      gstSubTotal: 0
    };
    [this.quotationItemDetailsForm, this.quotationAdditionalDetailsForm].forEach((formArray) => {
      const formValue = formArray.getRawValue();
      formValue.forEach((formItemValue) => {
        totals.CGST += formItemValue.CGSTAmount ?? 0;
        totals.SGST += formItemValue.SGSTAmount ?? 0;
        totals.IGST += formItemValue.IGSTAmount ?? 0;
      });
    });
    totals.gstSubTotal = totals.CGST + totals.SGST + totals.IGST;
    totals.IGST = toFixedNumber(totals.IGST);
    totals.CGST = toFixedNumber(totals.CGST);
    totals.SGST = toFixedNumber(totals.SGST);
    totals.gstSubTotal = toFixedNumber(totals.gstSubTotal);
    this.quotationForm.patchValue({ ...totals });
  }

  calculateTotal() {
    const totals = this.quotationForm.getRawValue();
    const grandTotal = (totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0) + (totals.CGST ?? 0) + (totals.SGST ?? 0) + (totals.IGST ?? 0);
    const roundGrandTotal = toFixedNumber(Math.round(grandTotal));
    const roundOfAmount = toFixedNumber(roundGrandTotal - grandTotal);
    this.quotationForm.patchValue({ subTotal: toFixedNumber((totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0)), roundOfAmount, grandTotal: roundGrandTotal });
  }

  toggleItemLedgerFromDetails() {
    if (this.isReadonly) return;
    this.quotationItemDetailsForm.controls.forEach((form) => {
      form.controls.itemName.setValue(null);
      if (this.isWithOutItemQuotationType) {
        form.controls.stockItemUnit.removeValidators(Validators.required);
      } else {
        form.controls.stockItemUnit.addValidators(Validators.required);
      }
      form.updateValueAndValidity({ emitEvent: false });
    });
  }

  setNewForm() {
    this.isEditing = false;
    this.setupAddManuallyForm();
  }

  setupAddManuallyForm() {
    this.quotationForm.reset({ quotationType: EQuotationType.WITHOUT_JOURNAL_ITEM, version: 1 });
    this.quotationForm.controls.partyName.enable();
    this.addQuotationItemDetails();
    this.quotationForm.updateValueAndValidity();
    this.addQuotationAdditionalDetails();
  }

  buildPayload() {
    const quotationInfo = this.quotationForm.getRawValue();
    if (quotationInfo?.validUpto) {
      quotationInfo.validUpto = moment(quotationInfo.validUpto).format('YYYY-MM-DD HH:mm:ss');
    }
    if (quotationInfo?.quotationDate) {
      quotationInfo.quotationDate = moment(quotationInfo.quotationDate).format('YYYY-MM-DD HH:mm:ss');
    }
    if (quotationInfo.quotationNo) {
      quotationInfo.quotationNo = quotationInfo.quotationNo.toString();
    }
    quotationInfo.quotationItemDetails.forEach((val) => (val.hsnSacCode = val.hsnSacCode ? val.hsnSacCode.toString() : ''));
    quotationInfo.quotationAddItemDetails = quotationInfo.quotationAddItemDetails.filter((item) => item.amount !== 0);

    return quotationInfo;
  }

  isFormValid(_messageService: MessageService): boolean {
    const quotationInfo = this.quotationForm.getRawValue();
    if (quotationInfo.CGST && quotationInfo.CGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'CGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (quotationInfo.SGST && quotationInfo.SGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'SGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (quotationInfo.IGST && quotationInfo.IGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'IGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    return !this.quotationForm.invalid;
  }

  toggleFields(controls: Array<keyof IQuotationForm>, condition: boolean, setNullValue: boolean = true) {
    controls.forEach((controlName) => {
      const control = this.getControls(controlName);
      if (condition && !this.isReadonly) {
        control.enable();
      } else {
        control.disable();
        if (setNullValue) {
          control.setValue(null);
        }
      }
      control.updateValueAndValidity();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

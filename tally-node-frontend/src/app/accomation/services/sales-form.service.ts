import { inject, Injectable, OnDestroy } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged, map, Observable, shareReplay, startWith, Subject, takeUntil } from 'rxjs';
import { calculateEditedAmount, toFixedNumber } from '../../shared/utilities/general';
import moment from 'moment';
import { SalesService } from './sales.service';
import {
  EItemFieldName,
  ESaleType,
  ISale,
  ISaleAdditionalItems,
  ISaleAdditionalItemsForm,
  ISaleDetails,
  ISaleDetailsForm,
  ISaleForm,
  ISaleGstDetails,
  ISaleGstDetailsForm,
  ISaleTcsDetailsForm,
  ISaleTdsDetails,
  ISaleTdsDetailsForm
} from '../../shared/models/sales.model';
import { EGstType, EInvoiceSource, IExpenseSalesStaticValues } from '../../shared/models/common.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { MessageService } from 'primeng/api';
import { LookupMasterDataTypeCd } from '../../shared/models/lookupMasterData.model';
import { CompanyGstLedgerMappingService } from './companyGstLedgerMapping.service';
import { ECompanyGstLedgerMappingModuleType, ICompanyGstLedgerMappingModel } from '../../shared/models/companyGstMapping.model';
import { hsnSacCodeLengthValidator } from '../../shared/utils/common.utils';
import { CommonConstant } from '../../shared/constant/common.constant';

@Injectable({
  providedIn: 'root'
})
export class SalesFormService implements OnDestroy {
  fb = inject(FormBuilder);
  salesService = inject(SalesService);
  _localStorageService = inject(LocalStorageService);
  _companyGstLedgerMappingService = inject(CompanyGstLedgerMappingService);
  isReviewOrArchive: boolean = false;
  isApplyLedgerToAllBtnForItemEnable: boolean = false;
  isApplyLedgerToAllBtnForAdditionalItemEnable: boolean = false;
  isApplyStockLedgerToAllBtnForItemEnable: boolean = false;
  isManuallyAdd: boolean = false;
  isReadonly: boolean = false;
  companyGstLedgerMapping: ICompanyGstLedgerMappingModel[] = [];
  private readonly destroy$ = new Subject<void>();
  salesForm: FormGroup<ISaleForm> = this.fb.group<ISaleForm>(
    {
      id: this.fb.control(null),
      processStatus: this.fb.control(null),
      voucherType: this.fb.control(null, Validators.required),
      voucherTypeGUID: this.fb.control(null, Validators.required),
      voucherDate: this.fb.control(null, Validators.required),
      voucherNumber: this.fb.control(null, [Validators.required, Validators.maxLength(51)]),
      invoiceDate: this.fb.control(null, Validators.required),
      invoiceNo: this.fb.control(null, [Validators.required, Validators.maxLength(51)]),
      saleLedger: this.fb.control(null),
      saleLedgerGUID: this.fb.control(null),
      gstRegistration: this.fb.control(null, Validators.required),
      gstRegistrationNumber: this.fb.control(null),
      gstRegistrationPOS: this.fb.control(null),
      gstRegistrationState: this.fb.control(null),
      gstRegistrationGUID: this.fb.control(null, Validators.required),
      voucherNumberSerial: this.fb.control(null, Validators.required),
      voucherNumberingMethod: this.fb.control(null),
      partyName: this.fb.control({ value: null, disabled: true }),
      partyMailingAddress: this.fb.control({ value: null, disabled: true }),
      partyAddressLine1: this.fb.control({ value: null, disabled: true }),
      partyAddressLine2: this.fb.control({ value: null, disabled: true }),
      partyAddressLine3: this.fb.control({ value: null, disabled: true }),
      partyAddressLine4: this.fb.control({ value: null, disabled: true }),
      partyAddressLine5: this.fb.control({ value: null, disabled: true }),
      state: this.fb.control({ value: null, disabled: true }),
      partyPinCode: this.fb.control({ value: null, disabled: true }),
      partyCountry: this.fb.control({ value: null, disabled: true }),
      partyPOS: this.fb.control({ value: null, disabled: true }),
      partyGstRegistrationType: this.fb.control({ value: null, disabled: true }),
      companyGstRegistrationType: this.fb.control({ value: null, disabled: true }),
      partyGSTIN: this.fb.control({ value: null, disabled: true }, Validators.pattern(/^\w+$/)),
      partyGSTINFromOCR: this.fb.control({ value: null, disabled: true }, Validators.pattern(/^\w+$/)),
      partyLedger: this.fb.control(null, Validators.required),
      partyLedgerGUID: this.fb.control(null, Validators.required),
      costCenter: this.fb.control(null),
      costCenterGUID: this.fb.control(null),
      godown: this.fb.control(null),
      godownGUID: this.fb.control(null),
      narration: this.fb.control(null, Validators.maxLength(251)),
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
      TCS: this.fb.control(0, Validators.required),
      TDS: this.fb.control(0, Validators.required),
      roundOfLedger: this.fb.control(null),
      roundOfLedgerGUID: this.fb.control(null),
      roundOfAmount: this.fb.control(0, Validators.required),
      isRoundOfCleared: this.fb.control(false),
      grandTotal: this.fb.control(0, Validators.required),
      saleType: this.fb.control(ESaleType.WITHOUT_ITEM, Validators.required),
      saleDetails: this.fb.array<FormGroup<ISaleDetailsForm>>([]),
      saleAddItemDetails: this.fb.array<FormGroup<ISaleAdditionalItemsForm>>([]),
      saleTdsDetails: this.fb.array<FormGroup<ISaleTdsDetailsForm>>([]),
      saleTcsDetails: this.fb.array<FormGroup<ISaleTcsDetailsForm>>([]),
      saleGstDetails: this.fb.array<FormGroup<ISaleGstDetailsForm>>([]),
      path: this.fb.control(null),
      fileExtension: this.fb.control(null),
      source: this.fb.control(EInvoiceSource.MANUAL)
    },
    { updateOn: 'blur' }
  );

  saleType$: Observable<ESaleType | null> = this.salesForm.controls.saleType.valueChanges.pipe(startWith(ESaleType.WITHOUT_ITEM), takeUntil(this.destroy$), shareReplay(1));

  constructor() {
    this.setupFormListeners();
    this.getCompanyGstLedgerMapping();
  }

  getValue(controlName: keyof ISale) {
    return this.salesForm.get(controlName)?.value ?? null;
  }

  getControls(controlName: keyof ISale): FormControl {
    return this.salesForm.get(controlName) as FormControl;
  }

  get salesDetailsForm() {
    return this.salesForm.controls.saleDetails;
  }

  get isSalesDetailsInvalid(): boolean {
    return this.salesDetailsForm.controls.some((group) => group.invalid && group.touched);
  }

  addSalesDetails(values?: Partial<ISaleDetails>, emitEvent?: boolean) {
    const saleDetails: FormGroup<ISaleDetailsForm> = this.fb.group<ISaleDetailsForm>({
      id: this.fb.control(null),
      saleName: this.fb.control(null),
      saleLedger: this.fb.control({ value: null, disabled: this.isWithItemSalesType }, Validators.required),
      saleLedgerGUID: this.fb.control({ value: null, disabled: this.isWithItemSalesType }, Validators.required),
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
      isRcmApplicable: this.fb.control(false, Validators.required),
      taxabilityType: this.fb.control(LookupMasterDataTypeCd.TAXABILITY_TYPE_CD.TAXABLE),
      stockItemLedger: this.fb.control({ value: null, disabled: !this.isWithItemSalesType }, Validators.required),
      stockItemLedgerGUID: this.fb.control({ value: null, disabled: !this.isWithItemSalesType }, Validators.required),
      stockItemUnit: this.fb.control({ value: null, disabled: !this.isWithItemSalesType }),
      quantity: this.fb.control(0),
      rate: this.fb.control(0),
      discount: this.fb.control(0)
    });
    if (values) {
      saleDetails.patchValue({ ...values });
    }
    this.salesDetailsForm.push(saleDetails, { emitEvent });
  }

  removeSalesDetails(index: number) {
    this.salesDetailsForm.removeAt(index);
  }

  moveSalesItemToAdditionalItem(index: number) {
    const item = this.salesDetailsForm.at(index).getRawValue();
    this.removeSalesDetails(index);
    const additionalDetails: FormGroup<ISaleAdditionalItemsForm> = this.fb.group<ISaleAdditionalItemsForm>({
      id: this.fb.control(item.id ?? null),
      taxableValue: this.fb.control(false, Validators.required),
      additionalItemName: this.fb.control({ value: item?.saleName ?? null, disabled: !this.isManuallyAdd }),
      ledgerName: this.fb.control(item?.saleLedger ?? null, Validators.required),
      ledgerNameGUID: this.fb.control(item?.saleLedgerGUID ?? null, Validators.required),
      amount: this.fb.control(item.amount ?? 0),
      GSTRate: this.fb.control({ value: item.GSTRate ?? 0, disabled: true }),
      CGSTRate: this.fb.control(item.CGSTRate ?? 0),
      CGSTAmount: this.fb.control({ value: item.CGSTAmount ?? 0, disabled: true }),
      SGSTRate: this.fb.control(item.SGSTRate ?? 0),
      SGSTAmount: this.fb.control({ value: item.SGSTAmount ?? 0, disabled: true }),
      IGSTRate: this.fb.control(item.IGSTRate ?? 0),
      IGSTAmount: this.fb.control({ value: item.IGSTAmount ?? 0, disabled: true }),
      subTotal: this.fb.control({ value: item.subTotal ?? 0, disabled: true })
    });
    this.salesAdditionalDetailsForm.push(additionalDetails);
  }

  get salesAdditionalDetailsForm() {
    return this.salesForm.controls.saleAddItemDetails;
  }

  get isSalesAdditionalDetailsInvalid(): boolean {
    return this.salesAdditionalDetailsForm.controls.some((group) => group.invalid && group.touched);
  }

  addSalesAdditionalDetails(value?: Partial<ISaleAdditionalItems>, emitEvent?: boolean) {
    const additionalDetails: FormGroup<ISaleAdditionalItemsForm> = this.fb.group<ISaleAdditionalItemsForm>({
      id: this.fb.control(null),
      taxableValue: this.fb.control(false, { updateOn: 'change' }),
      additionalItemName: this.fb.control(null),
      ledgerName: this.fb.control(null, Validators.required),
      ledgerNameGUID: this.fb.control(null, Validators.required),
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
      additionalDetails.patchValue({ ...value });
    }
    this.salesAdditionalDetailsForm.push(additionalDetails, { emitEvent });
  }

  getGstType() {
    const companyGstRegistrationType = this.salesForm.get('companyGstRegistrationType')?.value;

    if (companyGstRegistrationType === CommonConstant.REGULAR_SEZ) {
      return EGstType.IGST;
    }

    const partyGSTIN = this.salesForm.get('partyGSTIN')?.value;
    const partyPOS = this.salesForm.get('partyPOS')?.value;
    const partyState = this.salesForm.get('state')?.value;
    const gstRegistrationState = this.salesForm.get('gstRegistrationState')?.value;
    const gstRegistrationNumber = this.salesForm.get('gstRegistrationNumber')?.value;
    const companyState = this._localStorageService.getCompanyState();
    let gstType: EGstType | null = null;
    if ((partyPOS || partyGSTIN || partyState) && (gstRegistrationState || gstRegistrationNumber)) {
      if (partyPOS && gstRegistrationState && partyPOS.trim().toLowerCase() == gstRegistrationState.trim().toLowerCase()) {
        gstType = EGstType.S_CGST;
      } else if (partyPOS && gstRegistrationState && partyPOS.trim().toLowerCase() != gstRegistrationState.trim().toLowerCase()) {
        gstType = EGstType.IGST;
      } else if (gstRegistrationNumber && partyGSTIN) {
        const partyStateCode = partyGSTIN.slice(0, 2);
        const gstStateCode = gstRegistrationNumber.slice(0, 2);
        if (partyStateCode && partyStateCode.length === 2 && gstStateCode && gstStateCode.length === 2) {
          if (partyStateCode.toUpperCase() === gstStateCode.toUpperCase()) {
            gstType = EGstType.S_CGST;
          } else {
            gstType = EGstType.IGST;
          }
        }
      } else {
        gstType = null;
      }
    }

    if (companyState && (partyPOS || partyGSTIN || partyState) && !gstType) {
      if (partyGSTIN) {
        const partyStateCode = partyGSTIN.slice(0, 2);
        if (partyStateCode && partyStateCode.length === 2 && companyState.stateCode) {
          if (partyStateCode.toUpperCase() === companyState.stateCode.toUpperCase()) {
            gstType = EGstType.S_CGST;
          } else if (!partyPOS) {
            gstType = EGstType.IGST;
          } else {
            gstType = EGstType.IGST;
          }
        }
      }

      if (partyPOS && companyState.name) {
        if (partyPOS.trim().toLowerCase() === companyState.name.trim().toLowerCase()) {
          gstType = EGstType.S_CGST;
        } else if (!partyState) {
          gstType = null;
        } else {
          gstType = EGstType.IGST;
        }
      }

      if (partyState && companyState.name) {
        if (partyState.trim().toLowerCase() === companyState.name.trim().toLowerCase()) {
          gstType = EGstType.S_CGST;
        } else {
          gstType = EGstType.IGST;
        }
      }
    }

    if (!gstType) {
      const firstItem =
        this.salesDetailsForm?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate) ||
        this.salesAdditionalDetailsForm?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate);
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

  removeSalesAdditionalDetails(index: number) {
    this.salesAdditionalDetailsForm.removeAt(index);
  }

  get salesGstDetailsForm() {
    return this.salesForm.controls.saleGstDetails;
  }

  addSalesGstDetails(value?: Partial<ISaleGstDetails>, emitEvent?: boolean) {
    const gstDetails: FormGroup<ISaleGstDetailsForm> = this.fb.group<ISaleGstDetailsForm>({
      id: this.fb.control(null),
      CGSTLedger: this.fb.control(null),
      SGSTLedger: this.fb.control(null),
      IGSTLedger: this.fb.control(null),
      CGSTLedgerGUID: this.fb.control(null),
      SGSTLedgerGUID: this.fb.control(null),
      IGSTLedgerGUID: this.fb.control(null),
      CGSTRate: this.fb.control({ value: 0, disabled: true }),
      SGSTRate: this.fb.control({ value: 0, disabled: true }),
      IGSTRate: this.fb.control({ value: 0, disabled: true }),
      CGSTAmount: this.fb.control({ value: 0, disabled: true }),
      SGSTAmount: this.fb.control({ value: 0, disabled: true }),
      IGSTAmount: this.fb.control({ value: 0, disabled: true }),
      subTotal: this.fb.control({ value: 0, disabled: true })
    });
    if (value) {
      !!value.IGSTAmount
        ? this.updateValidation(gstDetails, true, ['IGSTLedger', 'IGSTLedgerGUID'], true, true)
        : this.updateValidation(gstDetails, false, ['IGSTLedger', 'IGSTLedgerGUID'], true, true);
      !!value.SGSTAmount
        ? this.updateValidation(gstDetails, true, ['SGSTLedger', 'SGSTLedgerGUID'], true, true)
        : this.updateValidation(gstDetails, false, ['SGSTLedger', 'SGSTLedgerGUID'], true, true);
      !!value.CGSTAmount
        ? this.updateValidation(gstDetails, true, ['CGSTLedger', 'CGSTLedgerGUID'], true, true)
        : this.updateValidation(gstDetails, false, ['CGSTLedger', 'CGSTLedgerGUID'], true, true);
      this.mapCompanyGstLedger(value);
      gstDetails.patchValue(value);
    }
    this.salesGstDetailsForm.push(gstDetails, { emitEvent });
  }

  removeSalesGstDetails(index: number, emitEvent?: boolean) {
    this.salesGstDetailsForm.removeAt(index, { emitEvent });
  }

  get salesTdsDetailsForm() {
    return this.salesForm.controls.saleTdsDetails;
  }

  addSalesTdsDetails(value?: Partial<ISaleTdsDetails>, emitEvent?: boolean) {
    const itemGroup: FormGroup<ISaleTdsDetailsForm> = this.fb.group<ISaleTdsDetailsForm>({
      id: this.fb.control(null),
      ledger: this.fb.control(null),
      ledgerGUID: this.fb.control(null),
      assessableValue: this.fb.control(this.salesForm.controls?.baseTotal?.value ?? 0),
      rate: this.fb.control(0),
      amount: this.fb.control({ value: 0, disabled: true })
    });
    if (value) {
      itemGroup.patchValue(value);
    }

    this.salesTdsDetailsForm.push(itemGroup, { emitEvent });
  }

  removeSalesTdsDetails(index: number) {
    this.salesTdsDetailsForm.removeAt(index);
  }
  get salesTcsDetailsForm() {
    return this.salesForm.controls.saleTcsDetails;
  }

  addSalesTcsDetails(value?: Partial<ISaleTdsDetails>, emitEvent?: boolean) {
    const itemGroup: FormGroup<ISaleTdsDetailsForm> = this.fb.group<ISaleTdsDetailsForm>({
      id: this.fb.control(null),
      ledger: this.fb.control(null),
      ledgerGUID: this.fb.control(null),
      assessableValue: this.fb.control(
        (this.salesForm.controls?.baseTotal?.value ?? 0) + (this.salesForm.controls?.addItemBaseTotal?.value ?? 0) + (this.salesForm.controls?.gstSubTotal?.value ?? 0)
      ),
      rate: this.fb.control(0),
      amount: this.fb.control({ value: 0, disabled: true })
    });
    if (value) {
      itemGroup.patchValue(value);
    }
    this.salesTcsDetailsForm.push(itemGroup, { emitEvent });
  }

  removeSalesTcsDetails(index: number) {
    this.salesTcsDetailsForm.removeAt(index);
  }

  get isWithItemSalesType() {
    return this.salesForm.controls.saleType.value === ESaleType.WITH_ITEM;
  }
  get isWithOutItemSalesType() {
    return this.salesForm.controls.saleType.value === ESaleType.WITHOUT_ITEM;
  }
  get isJournalSalesType() {
    return this.salesForm.controls.saleType.value === ESaleType.JOURNAL;
  }

  patchFormValue(value: ISale, isDisabled: boolean = false) {
    this.salesForm.reset();
    this.salesDetailsForm.clear();
    this.salesAdditionalDetailsForm.clear();
    this.salesGstDetailsForm.clear();
    this.salesTcsDetailsForm.clear();
    this.salesTdsDetailsForm.clear();

    value.saleDetails.forEach((item) => {
      this.addSalesDetails(item, false);
    });
    value.saleAddItemDetails.forEach((item) => {
      this.addSalesAdditionalDetails(item, false);
    });
    value.saleGstDetails.forEach((item) => {
      this.addSalesGstDetails(item, false);
    });
    value.saleTcsDetails.forEach((item) => {
      this.addSalesTcsDetails(item, false);
    });
    value.saleTdsDetails.forEach((item) => {
      this.addSalesTdsDetails(item, false);
    });
    this.salesForm.patchValue({ ...value, invoiceDate: new Date(value.invoiceDate), voucherDate: new Date(value.voucherDate) });
    if (isDisabled) {
      this.isReadonly = true;
      this.salesForm.disable();
    }
  }

  patchPartialFormValue(value: Partial<ISale>) {
    this.salesForm.patchValue({ ...value });
  }

  applyLedgerToAll(component: 'salesDetails' | 'salesAddItemDetails', fieldName: EItemFieldName) {
    if (component === 'salesDetails') {
      const formArray = this.salesDetailsForm.controls;

      if (formArray.length) {
        switch (fieldName) {
          case EItemFieldName.STOCK_LEDGER:
            if (this.isWithItemSalesType) {
              const { stockItemLedgerGUID, stockItemLedger, stockItemUnit } = formArray[0].getRawValue();
              formArray.forEach((form) => form.patchValue({ stockItemLedgerGUID, stockItemLedger, stockItemUnit }));
            } else {
              const { saleLedger, saleLedgerGUID } = formArray[0].value;
              formArray.forEach((form) => form.patchValue({ saleLedger, saleLedgerGUID }));
            }
            break;

          case EItemFieldName.C_SGST_RATE:
            const { CGSTRate, SGSTRate } = formArray[0].getRawValue();
            formArray.forEach((form) => form.patchValue({ CGSTRate, SGSTRate }));
            break;

          case EItemFieldName.IGST_RATE:
            const { IGSTRate } = formArray[0].getRawValue();
            formArray.forEach((form) => form.patchValue({ IGSTRate }));
            break;
          case EItemFieldName.DISCOUNT:
            const { discount } = formArray[0].getRawValue();
            formArray.forEach((form) => form.patchValue({ discount }));
            break;

          case EItemFieldName.RCM:
            if (!this.isWithOutItemSalesType) {
              const { isRcmApplicable } = formArray[0].getRawValue();
              formArray.forEach((form) => form.patchValue({ isRcmApplicable }));
            }
            break;

          case EItemFieldName.TAXABILITY_TYPE:
            if (!this.isWithOutItemSalesType) {
              const { taxabilityType } = formArray[0].getRawValue();
              formArray.forEach((form) => form.patchValue({ taxabilityType }));
            }
            break;

          default:
            break;
        }
      }
    } else if (component === 'salesAddItemDetails') {
      const formArray = this.salesAdditionalDetailsForm.controls;

      if (formArray.length) {
        const { ledgerName, ledgerNameGUID } = formArray[0].value;
        formArray.forEach((form) => form.patchValue({ ledgerName, ledgerNameGUID }));
      }
    }
  }

  clearGstField(item: FormGroup<ISaleAdditionalItemsForm | ISaleDetailsForm>, type: 'CGST' | 'SGST' | 'IGST') {
    if (type === 'CGST' || type === 'SGST') {
      item.controls.CGSTRate.setValue(0);
      item.controls.SGSTRate.setValue(0);
    } else {
      item.controls.IGSTRate.setValue(0);
    }
  }

  clearRoundOff() {
    this.patchPartialFormValue({
      roundOfAmount: 0,
      isRoundOfCleared: true
    });
    this.calculateTotal();
  }

  autoCalculateRoundOff() {
    this.patchPartialFormValue({
      roundOfAmount: 0,
      isRoundOfCleared: false
    });
    this.calculateTotal();
  }

  totals$: Observable<IExpenseSalesStaticValues> = combineLatest([
    this.salesForm.controls.baseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.subTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.CGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.SGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.IGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.itemBaseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.itemSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.itemCGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.itemSGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.itemIGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.addItemSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.addItemBaseTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.addItemCGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.addItemSGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.addItemIGST.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.gstSubTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.TCS.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.TDS.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.roundOfAmount.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)),
    this.salesForm.controls.grandTotal.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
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
        TDS,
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
        TDS,
        roundOfAmount,
        grandTotal
      })
    ),
    shareReplay(1)
  );

  private setupFormListeners(): void {
    this.salesDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.populateGstDetails();
      this.calculateAssessableValue();
      this.calculateTotal();
      this.checkForLedger();
    });

    this.salesAdditionalDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.calculateAdditionItemValue();
      this.populateGstDetails();
      this.calculateAssessableValue();
      this.calculateTotal();
      this.checkForLedger();
    });

    this.salesTdsDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.calculateTds();
      this.calculateTotal();
    });

    this.salesTcsDetailsForm.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.calculateTcs();
      this.calculateTotal();
    });

    this.salesForm.controls.invoiceDate.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.onInvoiceDateChange(res);
    });

    this.salesForm.controls.partyLedgerGUID.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.calculateAdditionItemValue();
      this.populateGstDetails();
      this.calculateAssessableValue();
      this.calculateTotal();
    });

    this.saleType$.subscribe(() => {
      this.toggleItemLedgerFromDetails();
    });

    this.salesForm.controls.gstRegistration.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
    });
    this.salesForm.get('source')?.valueChanges.subscribe((source) => {
      const enable = source === EInvoiceSource.OCR ? 'partyGSTINFromOCR' : 'partyGSTIN';
      const disable = source === EInvoiceSource.OCR ? 'partyGSTIN' : 'partyGSTINFromOCR';
      this.salesForm.get(enable)?.enable();
      this.salesForm.get(disable)?.disable();
    });
  }

  onInvoiceDateChange(value: Date | string | null) {
    if (value && !this.salesForm.controls.voucherDate.value) this.salesForm.controls.voucherDate.setValue(value, { emitEvent: false });
  }

  checkForLedger(): void {
    this.isApplyLedgerToAllBtnForItemEnable = !!this.salesDetailsForm.controls?.[0]?.controls?.saleLedgerGUID?.value;
    this.isApplyLedgerToAllBtnForAdditionalItemEnable = !!this.salesAdditionalDetailsForm.controls?.[0]?.controls?.ledgerNameGUID?.value;
    this.isApplyStockLedgerToAllBtnForItemEnable = !!this.salesDetailsForm.controls?.[0]?.controls?.stockItemLedgerGUID.value;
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

    [...this.salesDetailsForm.controls, ...this.salesAdditionalDetailsForm.controls].forEach((control) => {
      const { CGSTRate, SGSTRate, IGSTRate } = control.controls;

      // Ensure rates have default values if null
      [CGSTRate, SGSTRate, IGSTRate].forEach((rate) => {
        if (rate && rate.value === null) rate.setValue(0, { emitEvent: false });
      });

      const gstType = this.getGstType();
      const hasCGST_SGST = gstType === EGstType.S_CGST || !!CGSTRate?.value || !!SGSTRate?.value;

      // Use type assertion to safely check `taxableValue`
      const formValue = control.value as Partial<ISaleDetails & ISaleAdditionalItems>;
      const hasTaxableValue = formValue.taxableValue !== undefined;
      if (hasTaxableValue && formValue.taxableValue === false) {
        toggleFields(control, false, ['CGSTRate', 'SGSTRate', 'IGSTRate']);
        return;
      }
      const hasTaxabilityTypeTaxable = !formValue.taxabilityType || formValue.taxabilityType === LookupMasterDataTypeCd.TAXABILITY_TYPE_CD.TAXABLE;
      if (!hasTaxabilityTypeTaxable) {
        toggleFields(control, false, ['CGSTRate', 'SGSTRate', 'IGSTRate']);
        return;
      }
      if (hasCGST_SGST && gstType !== EGstType.IGST) {
        const IGSTRateVal = IGSTRate?.value;
        toggleFields(control, false, ['IGSTRate', 'IGSTAmount']);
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
    this.salesDetailsForm.controls.forEach((form) => {
      const item = form.getRawValue();
      let amount = item.amount ?? 0;
      const CGSTRate = item.CGSTRate ?? 0;
      const SGSTRate = item.SGSTRate ?? 0;
      const IGSTRate = item.IGSTRate ?? 0;

      if (item.quantity && item.rate && this.isWithItemSalesType) {
        amount = toFixedNumber(item.quantity * item.rate * (1 - (item.discount ?? 0) / 100));
      }

      const CGSTAmount = toFixedNumber((amount * CGSTRate) / 100);
      let SGSTAmount = toFixedNumber((amount * SGSTRate) / 100);
      const IGSTAmount = toFixedNumber((amount * IGSTRate) / 100);
      if (CGSTAmount !== SGSTAmount) {
        SGSTAmount = CGSTAmount;
      }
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
    this.salesForm.patchValue({ ...itemTotals, baseTotal: itemTotals.itemBaseTotal });
  }

  calculateAdditionItemValue(): void {
    const itemTotals = {
      addItemBaseTotal: 0,
      addItemCGST: 0,
      addItemSGST: 0,
      addItemIGST: 0,
      addItemSubTotal: 0
    };
    this.salesAdditionalDetailsForm.controls.forEach((form) => {
      const item = form.getRawValue();
      const amount = item.amount ?? 0;
      const CGSTRate = item.CGSTRate ?? 0;
      const SGSTRate = item.SGSTRate ?? 0;
      const IGSTRate = item.IGSTRate ?? 0;

      const CGSTAmount = toFixedNumber((amount * CGSTRate) / 100);
      let SGSTAmount = toFixedNumber((amount * SGSTRate) / 100);
      const IGSTAmount = toFixedNumber((amount * IGSTRate) / 100);
      if (CGSTAmount !== SGSTAmount) {
        SGSTAmount = CGSTAmount;
      }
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
    const values = this.salesForm.getRawValue();
    this.salesForm.patchValue({ ...itemTotals, subTotal: toFixedNumber((values?.baseTotal ?? 0) + itemTotals.addItemBaseTotal) });
  }

  populateGstDetails(): void {
    if (!this.salesDetailsForm.length && !this.salesAdditionalDetailsForm.length) {
      this.salesGstDetailsForm.clear({ emitEvent: false });
      this.salesForm.patchValue({ gstSubTotal: 0, CGST: 0, SGST: 0, IGST: 0 });
      return;
    }
    const totals = {
      CGST: 0,
      SGST: 0,
      IGST: 0,
      gstSubTotal: 0
    };
    let existingGSTGroup: { GSTRate: number; GSTAmount: number; IGSTAmount: number }[] = [];
    let inComingGSTGroup: { GSTRate: number; GSTAmount: number; IGSTAmount: number }[] = [];
    const indexToRemove = new Set<number>();
    this.salesGstDetailsForm.controls.forEach((control) => {
      const CGST = control.get('CGSTRate')?.value ?? 0;
      const SGST = control.get('SGSTRate')?.value ?? 0;
      const IGST = control.get('IGSTRate')?.value ?? 0;
      const rate = (SGST + CGST + IGST) / 2;
      const duplicates = existingGSTGroup.find((x) => x.GSTRate === rate);
      if (!duplicates) {
        existingGSTGroup.push({ GSTRate: rate, GSTAmount: 0, IGSTAmount: 0 });
      }
    });
    [this.salesDetailsForm, this.salesAdditionalDetailsForm].forEach((formArray) => {
      const formValue = formArray.getRawValue();
      formValue.forEach((formItemValue) => {
        const CGST = formItemValue.CGSTRate ?? 0;
        const SGST = formItemValue.SGSTRate ?? 0;
        const IGST = formItemValue.IGSTRate ?? 0;
        const CGSTAmount = formItemValue.CGSTAmount ?? 0;
        const SGSTAmount = formItemValue.SGSTAmount ?? 0;
        const IGSTAmount = formItemValue.IGSTAmount ?? 0;
        const rate = SGST + CGST + IGST;
        const group = existingGSTGroup.find((item) => item.GSTRate === rate);
        const newGroup = inComingGSTGroup.find((item) => item.GSTRate === rate);
        if (group && !newGroup) {
          group.GSTAmount += CGSTAmount || SGSTAmount;
          group.IGSTAmount += IGSTAmount;
        } else if (!group && newGroup) {
          newGroup.GSTAmount += CGSTAmount || SGSTAmount;
          newGroup.IGSTAmount += IGSTAmount;
        } else if (CGSTAmount || IGSTAmount || SGSTAmount) {
          inComingGSTGroup.push({ GSTRate: rate, GSTAmount: SGSTAmount || CGSTAmount, IGSTAmount: IGSTAmount });
        }
      });
    });
    existingGSTGroup = existingGSTGroup.filter((x) => x.GSTAmount || x.IGSTAmount);
    this.salesGstDetailsForm.controls.forEach((form, index) => {
      const IGST = form.get('IGSTRate')?.value ?? 0;
      const CGST = form.get('CGSTRate')?.value ?? 0;
      const SGST = form.get('SGSTRate')?.value ?? 0;
      const rate = (SGST + CGST + IGST) / 2;
      const group = existingGSTGroup.find((value) => value.GSTRate === rate);
      if (group) {
        totals.IGST += group.IGSTAmount;
        totals.CGST += group.GSTAmount;
        totals.SGST += group.GSTAmount;
        !!group.IGSTAmount
          ? this.updateValidation(form, true, ['IGSTLedger', 'IGSTLedgerGUID'], true, true)
          : this.updateValidation(form, false, ['IGSTLedger', 'IGSTLedgerGUID'], true, true);
        !!group.GSTAmount
          ? this.updateValidation(form, true, ['SGSTLedger', 'SGSTLedgerGUID', 'CGSTLedger', 'CGSTLedgerGUID'], true, true)
          : this.updateValidation(form, false, ['SGSTLedger', 'SGSTLedgerGUID', 'CGSTLedger', 'CGSTLedgerGUID'], true, true);
        const formValue = form.getRawValue();
        const value = {
          IGSTRate: formValue.IGSTRate,
          IGSTAmount: group.IGSTAmount,
          SGSTRate: formValue.SGSTRate,
          SGSTAmount: group.GSTAmount,
          CGSTRate: formValue.CGSTRate,
          CGSTAmount: group.GSTAmount,
          IGSTLedgerGUID: formValue.IGSTLedgerGUID,
          IGSTLedger: formValue.IGSTLedger,
          CGSTLedgerGUID: formValue.CGSTLedgerGUID,
          CGSTLedger: formValue.CGSTLedger,
          SGSTLedgerGUID: formValue.SGSTLedgerGUID,
          SGSTLedger: formValue.SGSTLedger
        } as Partial<ISaleGstDetails>;
        this.mapCompanyGstLedger(value);
        form.patchValue(value, { emitEvent: false });
      } else {
        indexToRemove.add(index);
      }
    });
    indexToRemove.forEach((index) => this.removeSalesGstDetails(index, false));
    inComingGSTGroup.forEach((item) => {
      totals.IGST += item.IGSTAmount;
      totals.CGST += item.GSTAmount;
      totals.SGST += item.GSTAmount;
      this.addSalesGstDetails(
        { IGSTRate: item.GSTRate, IGSTAmount: item.IGSTAmount, CGSTAmount: item.GSTAmount, SGSTAmount: item.GSTAmount, SGSTRate: item.GSTRate / 2, CGSTRate: item.GSTRate / 2 },
        false
      );
    });
    totals.gstSubTotal = totals.CGST + totals.SGST + totals.IGST;

    totals.IGST = toFixedNumber(totals.IGST);
    totals.CGST = toFixedNumber(totals.CGST);
    totals.SGST = toFixedNumber(totals.SGST);
    totals.gstSubTotal = toFixedNumber(totals.gstSubTotal);
    this.salesForm.patchValue({ ...totals });
  }

  calculateTds(): void {
    let totalTDS = 0;
    this.salesTdsDetailsForm.controls.forEach((form) => {
      const value = form.getRawValue();
      const tds = Math.round(toFixedNumber(((value?.assessableValue ?? 0) * (value?.rate ?? 0)) / 100));
      totalTDS += tds;
      !!tds ? this.updateValidation(form, true, ['ledger', 'ledgerGUID'], false) : this.updateValidation(form, false, ['ledger', 'ledgerGUID'], false);
      form.patchValue({ amount: tds }, { emitEvent: false });
    });
    totalTDS = toFixedNumber(totalTDS);
    this.salesForm.patchValue({ TDS: totalTDS });
  }

  calculateTcs(): void {
    let totalTCS = 0;
    this.salesTcsDetailsForm.controls.forEach((form) => {
      const value = form.getRawValue();
      const tcs = Math.round(toFixedNumber(((value?.assessableValue ?? 0) * (value?.rate ?? 0)) / 100));
      totalTCS += tcs;
      !!tcs ? this.updateValidation(form, true, ['ledger', 'ledgerGUID'], false) : this.updateValidation(form, false, ['ledger', 'ledgerGUID'], false);
      form.patchValue({ amount: tcs }, { emitEvent: false });
    });
    totalTCS = toFixedNumber(totalTCS);
    this.salesForm.patchValue({ TCS: totalTCS });
  }

  calculateTotal(calculateAutoRoundOff: boolean = true) {
    const totals = this.salesForm.getRawValue();
    const grandTotal = (totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0) + (totals.CGST ?? 0) + (totals.SGST ?? 0) + (totals.IGST ?? 0) + (totals.TCS ?? 0);

    const existingRoundOff = totals.roundOfAmount;
    let roundOfAmount = 0;
    let roundGrandTotal = 0;

    if (totals.isRoundOfCleared && existingRoundOff !== null && existingRoundOff !== undefined && !isNaN(existingRoundOff)) {
      roundGrandTotal = toFixedNumber(grandTotal + existingRoundOff);
      roundOfAmount = toFixedNumber(existingRoundOff);
      this.salesForm.patchValue({ roundOfAmount }, { emitEvent: false });
    } else if (!totals.isRoundOfCleared) {
      roundGrandTotal = toFixedNumber(Math.round(grandTotal));
      roundOfAmount = toFixedNumber(roundGrandTotal - grandTotal);
      this.salesForm.patchValue({ roundOfAmount });
    }

    if (roundOfAmount) {
      this.salesForm.controls.roundOfLedger.addValidators(Validators.required);
      this.salesForm.controls.roundOfLedgerGUID.addValidators(Validators.required);
    } else {
      this.salesForm.controls.roundOfLedger.removeValidators(Validators.required);
      this.salesForm.controls.roundOfLedgerGUID.removeValidators(Validators.required);
    }
    this.salesForm.controls.roundOfLedger.updateValueAndValidity();
    this.salesForm.controls.roundOfLedgerGUID.updateValueAndValidity();
    this.salesForm.patchValue({ subTotal: toFixedNumber((totals.itemBaseTotal ?? 0) + (totals.addItemBaseTotal ?? 0)), grandTotal: roundGrandTotal });
  }

  toggleItemLedgerFromDetails() {
    if (this.isReadonly) return;
    this.salesDetailsForm.controls.forEach((form) => {
      if (this.isWithItemSalesType) {
        form.controls.saleLedger.disable();
        form.controls.saleLedgerGUID.disable();
        form.controls.stockItemLedger.enable();
        form.controls.stockItemLedgerGUID.enable();
      } else {
        form.controls.saleLedger.enable();
        form.controls.saleLedgerGUID.enable();
        form.controls.stockItemLedger.disable();
        form.controls.stockItemLedgerGUID.disable();
      }
      if (this.isWithOutItemSalesType) {
        form.controls.taxabilityType.disable();
        form.controls.taxabilityType.removeValidators(Validators.required);
      } else {
        form.controls.taxabilityType.enable();
        form.controls.taxabilityType.addValidators(Validators.required);
      }
      form.updateValueAndValidity({ emitEvent: false });
      if (this.isWithItemSalesType) {
        this.salesForm.controls.saleLedgerGUID.addValidators(Validators.required);
        this.salesForm.controls.saleLedger.addValidators(Validators.required);
      } else {
        this.salesForm.controls.saleLedger.removeValidators(Validators.required);
        this.salesForm.controls.saleLedgerGUID.removeValidators(Validators.required);
      }
      this.salesForm.controls.saleLedgerGUID.updateValueAndValidity({ emitEvent: false });
      this.salesForm.controls.saleLedger.updateValueAndValidity({ emitEvent: false });
    });
  }

  setNewForm() {
    this.isManuallyAdd = true;
    this.setupAddManuallyForm();
  }

  setupAddManuallyForm() {
    this.salesForm.reset({ saleType: ESaleType.WITHOUT_ITEM, source: EInvoiceSource.MANUAL, isRoundOfCleared: false });
    this.salesForm.controls.partyName.enable();
    this.salesForm.controls.partyGSTINFromOCR.enable();
    this.addSalesDetails();
    this.salesForm.updateValueAndValidity();
    this.addSalesAdditionalDetails();
    this.addSalesTdsDetails();
    this.addSalesTcsDetails();
  }

  buildPayload() {
    const salesInfo = this.salesForm.getRawValue();
    if (salesInfo?.voucherDate) {
      salesInfo.voucherDate = moment(salesInfo.voucherDate).format('YYYY-MM-DD HH:mm:ss');
    }
    if (salesInfo?.invoiceDate) {
      salesInfo.invoiceDate = moment(salesInfo.invoiceDate).format('YYYY-MM-DD HH:mm:ss');
    }
    salesInfo.saleDetails.forEach((val) => (val.hsnSacCode = val.hsnSacCode ? val.hsnSacCode.toString() : ''));
    return salesInfo;
  }

  isFormValid(_messageService: MessageService): boolean {
    const salesInfo = this.salesForm.getRawValue();
    if (salesInfo.CGST && salesInfo.CGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'CGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (salesInfo.SGST && salesInfo.SGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'SGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (salesInfo.IGST && salesInfo.IGST < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'IGST amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    if (salesInfo.TCS && salesInfo.TCS < 0) {
      _messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'TCS amount cannot be negative.',
        life: 3000
      });
      return false;
    }
    return !this.salesForm.invalid;
  }

  toggleFields(controls: Array<keyof ISaleForm>, condition: boolean) {
    controls.forEach((controlName) => {
      const control = this.getControls(controlName);
      if (condition && !this.isReadonly) {
        control.enable();
      } else {
        control.disable();
        control.setValue(null);
      }
      control.updateValueAndValidity();
    });
  }

  calculateAssessableValue() {
    const tdsAssessableValue = this.salesForm.controls.baseTotal.value;
    const tcsAssessableValue =
      (this.salesForm.controls?.baseTotal?.value ?? 0) + (this.salesForm.controls?.addItemBaseTotal?.value ?? 0) + (this.salesForm.controls?.gstSubTotal?.value ?? 0);
    this.salesTcsDetailsForm.controls.forEach((form) => {
      form.patchValue({ assessableValue: tcsAssessableValue });
    });
    this.salesTdsDetailsForm.controls.forEach((form) => {
      form.patchValue({ assessableValue: tdsAssessableValue });
    });
  }

  private getCompanyGstLedgerMapping() {
    this._companyGstLedgerMappingService.getCompanyGstLedgerMap(ECompanyGstLedgerMappingModuleType.SALES).subscribe({
      next: (res) => {
        this.companyGstLedgerMapping = res.data || [];
      }
    });
  }

  private mapCompanyGstLedger(value: Partial<ISaleGstDetails>) {
    if (this.companyGstLedgerMapping?.length) {
      const gstRate = value.IGSTRate ? value.IGSTRate : (value.CGSTRate ?? 0) + (value.SGSTRate ?? 0);
      const gstLedgerMapper = this.companyGstLedgerMapping.find((e) => e.gstRate === gstRate);
      if (gstLedgerMapper) {
        if (value.IGSTAmount && !value.IGSTLedgerGUID && gstLedgerMapper.IGSTLedgerGUID) {
          value.IGSTLedgerGUID = gstLedgerMapper.IGSTLedgerGUID;
          value.IGSTLedger = gstLedgerMapper.IGSTLedger;
        }
        if (value.CGSTAmount && !value.CGSTLedgerGUID && gstLedgerMapper.CGSTLedgerGUID) {
          value.CGSTLedgerGUID = gstLedgerMapper.CGSTLedgerGUID;
          value.CGSTLedger = gstLedgerMapper.CGSTLedger;
        }
        if (value.SGSTAmount && !value.SGSTLedgerGUID && gstLedgerMapper.SGSTLedgerGUID) {
          value.SGSTLedgerGUID = gstLedgerMapper.SGSTLedgerGUID;
          value.SGSTLedger = gstLedgerMapper.SGSTLedger;
        }
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

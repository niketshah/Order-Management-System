import { inject, Injectable } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ILedger } from '../../shared/models/ledger.model';
import { IGstRegistrationModel, IStockItemLedgerDataModel } from '../../shared/models/tallyMasterData.model';
import moment from 'moment';
import { debounceTime, distinctUntilChanged, takeUntil, Subject, Observable, startWith, shareReplay } from 'rxjs';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { EGstType } from '../../shared/models/common.model';
import { toFixedNumber } from '../../shared/utilities/general';
import { LookupMasterDataTypeCd } from '../../shared/models/lookupMasterData.model';
import { IBulkSaleDetailsForm, IBulkSaleForm, IBulkSales, IBulkSaleTCSForm, IBulkSaleTDSForm, ISaleDetails } from '../../shared/models/bulkSales.model';
import { ESaleType } from '../../shared/models/sales.model';
import { CommonConstant } from '../../shared/constant/common.constant';
import { hsnSacCodeLengthValidator } from '../../shared/utils/common.utils';

@Injectable({
  providedIn: 'root'
})
export class BulkSalesFormService {
  fb = inject(FormBuilder);
  _localStorageService = inject(LocalStorageService);

  private destroy$ = new Subject<void>();

  bulkUploadForm: FormGroup<IBulkSaleForm> = this.fb.group<IBulkSaleForm>(
    {
      id: this.fb.control(null),
      srNo: this.fb.control(null),
      processStatus: this.fb.control(null),
      voucherType: this.fb.control(null, Validators.required),
      voucherTypeGUID: this.fb.control(null, Validators.required),
      voucherDate: this.fb.control(null, Validators.required),
      voucherNumber: this.fb.control(null, [Validators.required, Validators.maxLength(51)]),
      invoiceDate: this.fb.control(null, Validators.required),
      invoiceNo: this.fb.control(null, [Validators.required, Validators.maxLength(51)]),
      saleLedger: this.fb.control(null, Validators.required),
      saleLedgerGUID: this.fb.control(null, Validators.required),
      gstRegistration: this.fb.control(null, Validators.required),
      gstRegistrationNumber: this.fb.control(null),
      gstRegistrationPOS: this.fb.control(null),
      gstRegistrationState: this.fb.control(null),
      gstRegistrationGUID: this.fb.control(null, Validators.required),
      voucherNumberSerial: this.fb.control(null, Validators.required),
      voucherNumberingMethod: this.fb.control(null),
      partyName: this.fb.control(null),
      partyPOS: this.fb.control(null),
      partyMailingAddress: this.fb.control(null),
      partyAddressLine1: this.fb.control(null),
      partyAddressLine2: this.fb.control(null),
      partyAddressLine3: this.fb.control(null),
      partyAddressLine4: this.fb.control(null),
      partyAddressLine5: this.fb.control(null),
      state: this.fb.control(null),
      partyPinCode: this.fb.control(null),
      partyCountry: this.fb.control(null),
      partyGstRegistrationType: this.fb.control(null),
      companyGstRegistrationType: this.fb.control(null),
      partyGSTIN: this.fb.control(null, Validators.pattern(/^\w+$/)),
      partyGSTINFromOCR: this.fb.control(null, Validators.pattern(/^\w+$/)),
      partyLedger: this.fb.control(null, Validators.required),
      partyLedgerGUID: this.fb.control(null, Validators.required),
      costCenter: this.fb.control(null),
      costCenterGUID: this.fb.control(null),
      godown: this.fb.control(null),
      godownGUID: this.fb.control(null),
      saleType: this.fb.control(null),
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
      gstSubTotal: this.fb.control(0, Validators.required),
      TCS: this.fb.control(0, Validators.required),
      TDS: this.fb.control(0, Validators.required),
      roundOfLedger: this.fb.control(null),
      roundOfLedgerGUID: this.fb.control(null),
      roundOfAmount: this.fb.control(0, Validators.required),
      isRoundOfCleared: this.fb.control(null),
      grandTotal: this.fb.control(0, Validators.required),
      pushInvoice: this.fb.control(null),
      narration: this.fb.control(null, Validators.maxLength(251)),
      errorMsg: this.fb.control(null),
      isTallyProcessing: this.fb.control(null),
      bulkFileId: this.fb.control(null),
      createdAt: this.fb.control(null),
      isValid: this.fb.control(true),
      saleDetails: this.fb.array<FormGroup<IBulkSaleDetailsForm>>([]),
      saleTdsDetails: this.fb.group<IBulkSaleTDSForm>(
        {
          id: this.fb.control(null),
          ledger: this.fb.control(null),
          ledgerGUID: this.fb.control(null),
          assessableValue: this.fb.control(0),
          rate: this.fb.control(0),
          amount: this.fb.control({ value: 0, disabled: true })
        },
        { updateOn: 'blur' }
      ),
      saleTcsDetails: this.fb.group<IBulkSaleTCSForm>(
        {
          id: this.fb.control(null),
          ledger: this.fb.control(null),
          ledgerGUID: this.fb.control(null),
          assessableValue: this.fb.control(0),
          rate: this.fb.control(0),
          amount: this.fb.control({ value: 0, disabled: true })
        },
        { updateOn: 'blur' }
      ),
      consigneeLedger: this.fb.control(null),
      consigneeLedgerGUID: this.fb.control(null),
      consigneeGSTIN: this.fb.control(null),
      consigneeMailingAddress: this.fb.control(null),
      consigneeAddressLine1: this.fb.control(null),
      consigneeAddressLine2: this.fb.control(null),
      consigneeAddressLine3: this.fb.control(null),
      consigneeAddressLine4: this.fb.control(null),
      consigneeAddressLine5: this.fb.control(null),
      consigneeState: this.fb.control(null),
      consigneeCountry: this.fb.control(null),
      consigneeName: this.fb.control(null),
      consigneeGSTINFromOCR: this.fb.control(null),
      freightDiscountTotal: this.fb.control(0),
      freightDiscountLedger: this.fb.control(null),
      freightDiscountLedgerGUID: this.fb.control(null),
      launchDiscountTotal: this.fb.control(0),
      launchDiscountLedger: this.fb.control(null),
      launchDiscountLedgerGUID: this.fb.control(null)
    },
    { updateOn: 'blur' }
  );

  saleType$: Observable<ESaleType | null> = this.bulkUploadForm.controls.saleType.valueChanges.pipe(startWith(), takeUntil(this.destroy$), shareReplay(1));

  get saleDetails() {
    return this.bulkUploadForm.controls.saleDetails;
  }

  get saleTdsDetails() {
    return this.bulkUploadForm.controls.saleTdsDetails;
  }

  get saleTcsDetails() {
    return this.bulkUploadForm.controls.saleTcsDetails;
  }

  addSaleDetails(value: ISaleDetails) {
    const saleDetails: FormGroup<IBulkSaleDetailsForm> = this.fb.group<IBulkSaleDetailsForm>({
      id: this.fb.control(value.id ?? null),
      saleName: this.fb.control(value.saleName ?? null),
      saleLedger: this.fb.control(value.saleLedger ?? null),
      saleLedgerGUID: this.fb.control(value.saleLedgerGUID ?? null),
      description: this.fb.control(value.description ?? null),
      hsnSacCode: this.fb.control(value.hsnSacCode ?? null, hsnSacCodeLengthValidator),
      amount: this.fb.control(value.amount ?? null),
      GSTRate: this.fb.control(value.GSTRate ?? null),
      CGSTLedger: this.fb.control(value.CGSTLedger ?? null),
      SGSTLedger: this.fb.control(value.SGSTLedger ?? null),
      IGSTLedger: this.fb.control(value.IGSTLedger ?? null),
      CGSTLedgerGUID: this.fb.control(value.CGSTLedgerGUID ?? null),
      SGSTLedgerGUID: this.fb.control(value.SGSTLedgerGUID ?? null),
      IGSTLedgerGUID: this.fb.control(value.IGSTLedgerGUID ?? null),
      CGSTRate: this.fb.control({ value: value.CGSTRate ?? 0, disabled: true }),
      SGSTRate: this.fb.control({ value: value.SGSTRate ?? 0, disabled: true }),
      IGSTRate: this.fb.control({ value: value.IGSTRate ?? 0, disabled: true }),
      CGSTAmount: this.fb.control({ value: value.CGSTAmount ?? 0, disabled: true }),
      SGSTAmount: this.fb.control({ value: value.SGSTAmount ?? 0, disabled: true }),
      IGSTAmount: this.fb.control({ value: value.IGSTAmount ?? 0, disabled: true }),
      subTotal: this.fb.control({ value: value.subTotal ?? 0, disabled: true }),
      stockItemLedger: this.fb.control(value.stockItemLedger ?? null),
      stockItemLedgerGUID: this.fb.control(value.stockItemLedgerGUID ?? null),
      stockItemUnit: this.fb.control(value.stockItemUnit ?? null),
      isRcmApplicable: this.fb.control(value.isRcmApplicable ?? false),
      taxabilityType: this.fb.control(value.taxabilityType ? value.taxabilityType : LookupMasterDataTypeCd.TAXABILITY_TYPE_CD.TAXABLE),
      quantity: this.fb.control(value.quantity ?? null),
      rate: this.fb.control(value.rate ?? null),
      discount: this.fb.control(value.discount ?? null),
      freightDiscount: this.fb.control({ value: value.freightDiscount ?? 0, disabled: true }),
      launchDiscount: this.fb.control({ value: value.launchDiscount ?? 0, disabled: true })
    });
    this.bulkUploadForm.controls.saleDetails.push(saleDetails);
  }

  getControl(path: string) {
    return this.bulkUploadForm.get(path) as FormControl;
  }

  getSaleDetailsControl(index: number, controlName: keyof IBulkSaleDetailsForm) {
    return this.bulkUploadForm.controls.saleDetails.at(index).get(controlName) as FormControl;
  }

  patchFormValue(sales: IBulkSales) {
    this.setupListener();
    this.bulkUploadForm.patchValue(sales);
    sales.saleDetails.forEach((details) => {
      this.addSaleDetails(details);
    });
  }

  setupListener() {
    this.saleDetails.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.toggleGstFields();
      this.toggleItemLedgerFromDetails();
      this.calculateItemValue();
      this.calculateAssessableValue();
      this.calculateTotal();
    });

    this.saleTdsDetails.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.calculateTds();
      this.calculateTotal();
    });
    this.saleTcsDetails.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(() => {
      this.calculateTcs();
      this.calculateTotal();
    });

    this.bulkUploadForm.controls.invoiceDate.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.onInvoiceDateChange(res);
    });

    this.bulkUploadForm.controls.partyLedgerGUID.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
      this.calculateAssessableValue();
      this.calculateTotal();
    });

    this.bulkUploadForm.controls.gstRegistration.valueChanges.pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe((res) => {
      this.toggleGstFields();
      this.calculateItemValue();
    });

    this.saleType$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.toggleItemLedgerFromDetails();
    });
  }

  toggleItemLedgerFromDetails() {
    this.saleDetails.controls.forEach((form) => {
      if (this.bulkUploadForm.controls.saleType.value === ESaleType.WITH_ITEM && form.controls.quantity.value) {
        form.controls.saleLedger.disable({ emitEvent: false });
        form.controls.saleLedgerGUID.disable({ emitEvent: false });
        form.controls.saleLedger.setValue(null, { emitEvent: false });
        form.controls.saleLedgerGUID.setValue(null, { emitEvent: false });
        form.controls.stockItemLedger.enable({ emitEvent: false });
        form.controls.stockItemLedgerGUID.enable({ emitEvent: false });
      } else {
        form.controls.saleLedger.enable({ emitEvent: false });
        form.controls.saleLedgerGUID.enable({ emitEvent: false });
        form.controls.stockItemLedger.disable({ emitEvent: false });
        form.controls.stockItemLedgerGUID.disable({ emitEvent: false });
        form.controls.stockItemLedger.setValue(null, { emitEvent: false });
        form.controls.stockItemLedgerGUID.setValue(null, { emitEvent: false });
      }

      form.updateValueAndValidity({ emitEvent: false });
    });
    if (this.bulkUploadForm.controls.saleType.value === ESaleType.WITH_ITEM) {
      this.bulkUploadForm.controls.saleLedgerGUID.addValidators(Validators.required);
      this.bulkUploadForm.controls.saleLedger.addValidators(Validators.required);
    } else {
      this.bulkUploadForm.controls.saleLedger.removeValidators(Validators.required);
      this.bulkUploadForm.controls.saleLedgerGUID.removeValidators(Validators.required);
    }
    this.bulkUploadForm.controls.saleLedgerGUID.updateValueAndValidity({ emitEvent: false });
    this.bulkUploadForm.controls.saleLedger.updateValueAndValidity({ emitEvent: false });
  }

  toggleGstFields(): void {
    const toggleFields = (control: AbstractControl, enable: boolean, fields: string[], value: number | null = 0) => {
      fields.forEach((field) => {
        const fieldControl = control.get(field);
        if (fieldControl) {
          if (!enable) fieldControl.setValue(value, { emitEvent: false });
          enable ? fieldControl.enable({ emitEvent: false }) : fieldControl.disable({ emitEvent: false });
        }
      });
    };

    this.saleDetails.controls.forEach((control) => {
      const { CGSTRate, SGSTRate, IGSTRate } = control.controls;

      // Ensure rates have default values if null
      [CGSTRate, SGSTRate, IGSTRate].forEach((rate) => {
        if (rate && rate.value === null) rate.setValue(0, { emitEvent: false });
      });

      const gstType = this.getGstType();
      const hasCGST_SGST = gstType === EGstType.S_CGST || !!CGSTRate?.value || !!SGSTRate?.value;
      const hasTaxabilityTypeTaxable = !control.controls.taxabilityType.value || control.controls.taxabilityType.value === LookupMasterDataTypeCd.TAXABILITY_TYPE_CD.TAXABLE;

      if (!hasTaxabilityTypeTaxable) {
        toggleFields(control, false, ['CGSTRate', 'SGSTRate', 'IGSTRate']);
        toggleFields(control, false, ['CGSTLedger', 'SGSTLedger', 'IGSTLedger'], null);
        toggleFields(control, false, ['CGSTLedgerGUID', 'SGSTLedgerGUID', 'IGSTLedgerGUID'], null);
        return;
      }
      if (hasCGST_SGST && gstType !== EGstType.IGST) {
        const IGSTRateVal = IGSTRate?.value;
        toggleFields(control, false, ['IGSTRate']);
        toggleFields(control, false, ['IGSTLedger', 'IGSTLedgerGUID'], null);
        if (!!IGSTRateVal) {
          SGSTRate.setValue(IGSTRateVal / 2, { emitEvent: false });
          CGSTRate.setValue(IGSTRateVal / 2, { emitEvent: false });
        }
        if (CGSTRate && SGSTRate && CGSTRate.value !== SGSTRate.value) {
          SGSTRate.setValue(CGSTRate.value || SGSTRate.value, { emitEvent: false });
          CGSTRate.setValue(SGSTRate.value, { emitEvent: false });
        }
        toggleFields(control, true, ['CGSTRate', 'SGSTRate']);
        toggleFields(control, true, ['CGSTLedgerGUID', 'SGSTLedgerGUID', 'CGSTLedger', 'SGSTLedger'], null);
        this.updateValidation(control, true, ['CGSTRate', 'SGSTRate', 'CGSTLedger', 'CGSTLedgerGUID', 'SGSTLedger', 'SGSTLedgerGUID']);
      } else {
        toggleFields(control, true, ['IGSTRate', 'IGSTLedger', 'IGSTLedgerGUID']);
        this.updateValidation(control, false, ['CGSTRate', 'SGSTRate', 'CGSTLedger', 'CGSTLedgerGUID', 'SGSTLedger', 'SGSTLedgerGUID']);
        const SGSTRateVal = SGSTRate?.value;
        const CGSTRateVal = CGSTRate?.value;
        if (!!SGSTRateVal && !!CGSTRateVal) {
          IGSTRate.setValue(SGSTRateVal + CGSTRateVal, { emitEvent: false });
        }
      }
      toggleFields(control, gstType !== EGstType.IGST, ['CGSTRate', 'SGSTRate']);
      toggleFields(control, gstType !== EGstType.IGST, ['CGSTLedgerGUID', 'SGSTLedgerGUID'], null);
      toggleFields(control, gstType !== EGstType.IGST, ['CGSTLedger', 'SGSTLedger'], null);
    });
  }

  clearListener() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onPartyLedgerChange(tEntity: ILedger | undefined) {
    this.bulkUploadForm.controls.partyMailingAddress.setValue(tEntity?.mailingName || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyAddressLine1.setValue(tEntity?.addressLine1 || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyAddressLine2.setValue(tEntity?.addressLine2 || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyAddressLine3.setValue(tEntity?.addressLine3 || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyAddressLine4.setValue(tEntity?.addressLine4 || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyAddressLine5.setValue(tEntity?.addressLine5 || null, { emitEvent: false });
    this.bulkUploadForm.controls.state.setValue(tEntity?.state || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyPinCode.setValue(tEntity?.pinCode || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyCountry.setValue(tEntity?.country || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyGstRegistrationType.setValue(tEntity?.gstRegistrationType || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyGSTIN.setValue(tEntity?.gstin || null, { emitEvent: false });
    this.bulkUploadForm.controls.gstRegistrationPOS.setValue(tEntity?.placeOfSupply || null, { emitEvent: false });
    this.bulkUploadForm.controls.partyPOS.setValue(tEntity?.placeOfSupply || null, { emitEvent: false });
  }

  onConsigneeLedgerChange(tEntity: ILedger | undefined) {
    this.bulkUploadForm.controls.consigneeMailingAddress.setValue(tEntity?.mailingName || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeAddressLine1.setValue(tEntity?.addressLine1 || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeAddressLine2.setValue(tEntity?.addressLine2 || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeAddressLine3.setValue(tEntity?.addressLine3 || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeAddressLine4.setValue(tEntity?.addressLine4 || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeAddressLine5.setValue(tEntity?.addressLine5 || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeState.setValue(tEntity?.state || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeCountry.setValue(tEntity?.country || null, { emitEvent: false });
    this.bulkUploadForm.controls.consigneeGSTIN.setValue(tEntity?.gstin || null, { emitEvent: false });
  }

  onGstRegistrationChange(tEntity: IGstRegistrationModel) {
    this.bulkUploadForm.controls.gstRegistrationNumber.setValue(tEntity?.gstNumber || null, { emitEvent: false });
    this.bulkUploadForm.controls.gstRegistrationState.setValue(tEntity?.state || null, { emitEvent: false });
    this.bulkUploadForm.controls.companyGstRegistrationType.setValue(tEntity?.registrationType || null, { emitEvent: false });
  }

  buildSalesPayload() {
    const saleInfo = this.bulkUploadForm.getRawValue();
    if (saleInfo?.voucherDate) {
      saleInfo.voucherDate = moment(saleInfo.voucherDate).format('YYYY-MM-DD HH:mm:ss');
    }
    if (saleInfo?.invoiceDate) {
      saleInfo.invoiceDate = moment(saleInfo.invoiceDate).format('YYYY-MM-DD HH:mm:ss');
    }

    return saleInfo;
  }
  clearForm() {
    this.clearListener();
    this.saleDetails.clear();
    this.bulkUploadForm.reset();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getGstType() {
    const companyGstRegistrationType = this.bulkUploadForm.get('companyGstRegistrationType')?.value;

    if (companyGstRegistrationType === CommonConstant.REGULAR_SEZ) {
      return EGstType.IGST;
    }

    const partyGSTIN = this.bulkUploadForm.get('partyGSTIN')?.value;
    const partyPOS = this.bulkUploadForm.get('partyPOS')?.value;
    const partyState = this.bulkUploadForm.get('state')?.value;
    const gstRegistrationState = this.bulkUploadForm.get('gstRegistrationState')?.value;
    const gstRegistrationPOS = this.bulkUploadForm.get('gstRegistrationPOS')?.value;
    const gstRegistrationNumber = this.bulkUploadForm.get('gstRegistrationNumber')?.value;
    const companyState = this._localStorageService.getCompanyState();

    let gstType: EGstType | null = null;
    if ((partyPOS || partyGSTIN || partyState) && (gstRegistrationState || gstRegistrationNumber)) {
      if (partyPOS && gstRegistrationState && partyPOS.trim().toLowerCase() == gstRegistrationState.trim().toLowerCase()) {
        gstType = EGstType.S_CGST;
      } else if (partyPOS && gstRegistrationPOS && partyPOS.trim().toLowerCase() == gstRegistrationPOS.trim().toLowerCase()) {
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
      const firstItem = this.saleDetails?.getRawValue()?.find((e) => e.CGSTRate || e.SGSTRate || e.IGSTRate || e.CGSTLedgerGUID || e.SGSTLedgerGUID || e.IGSTLedgerGUID);
      if (firstItem) {
        if (!!firstItem.IGSTRate || !!firstItem.IGSTLedgerGUID) {
          gstType = EGstType.IGST;
        } else if ((!!firstItem.SGSTRate && !!firstItem.CGSTRate) || (!!firstItem.SGSTLedgerGUID && !!firstItem.CGSTLedgerGUID)) {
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
      itemSubTotal: 0,
      CGST: 0,
      SGST: 0,
      IGST: 0,
      freightDiscountTotal: 0,
      launchDiscountTotal: 0
    };
    this.saleDetails.controls.forEach((form) => {
      const item = form.getRawValue();
      let amount = item.amount ?? 0;
      const CGSTRate = item.CGSTRate ?? 0;
      const SGSTRate = item.SGSTRate ?? 0;
      const IGSTRate = item.IGSTRate ?? 0;
      if (item.quantity && item.rate) {
        amount = toFixedNumber(item.quantity * item.rate * (1 - (item.discount ?? 0) / 100) - (item.freightDiscount ?? 0) - (item.launchDiscount ?? 0));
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
      itemTotals.CGST += CGSTAmount;
      itemTotals.SGST += SGSTAmount;
      itemTotals.IGST += IGSTAmount;
      itemTotals.freightDiscountTotal += item.freightDiscount ?? 0;
      itemTotals.launchDiscountTotal += item.launchDiscount ?? 0;

      form.patchValue({ CGSTAmount, SGSTAmount, IGSTAmount, subTotal, amount }, { emitEvent: false });
    });
    itemTotals.itemBaseTotal = toFixedNumber(itemTotals.itemBaseTotal);
    itemTotals.itemCGST = toFixedNumber(itemTotals.itemCGST);
    itemTotals.itemSGST = toFixedNumber(itemTotals.itemSGST);
    itemTotals.itemIGST = toFixedNumber(itemTotals.itemIGST);
    itemTotals.itemSubTotal = toFixedNumber(itemTotals.itemSubTotal);
    const gstSubTotal = itemTotals.itemCGST + itemTotals.itemSGST + itemTotals.itemIGST;
    this.bulkUploadForm.patchValue({ ...itemTotals, baseTotal: itemTotals.itemBaseTotal, gstSubTotal }, { emitEvent: false });
  }

  calculateAssessableValue() {
    const tdsAssessableValue = this.bulkUploadForm.controls.baseTotal.value;
    const tcsAssessableValue = (this.bulkUploadForm.controls?.baseTotal?.value ?? 0) + (this.bulkUploadForm.controls?.gstSubTotal?.value ?? 0);
    this.saleTcsDetails.controls.assessableValue.patchValue(tcsAssessableValue, { emitEvent: false });
    this.saleTdsDetails.controls.assessableValue.patchValue(tdsAssessableValue, { emitEvent: false });
  }

  calculateTotal() {
    const totals = this.bulkUploadForm.getRawValue();
    const grandTotal = (totals.itemBaseTotal ?? 0) + (totals.CGST ?? 0) + (totals.SGST ?? 0) + (totals.IGST ?? 0) + (totals.TCS ?? 0);

    const existingRoundOff = totals.roundOfAmount;
    let roundOfAmount = 0;
    let roundGrandTotal = 0;

    if (totals.isRoundOfCleared && existingRoundOff !== null && existingRoundOff !== undefined && !isNaN(existingRoundOff)) {
      roundGrandTotal = toFixedNumber(grandTotal + existingRoundOff);
      roundOfAmount = toFixedNumber(existingRoundOff);
      this.bulkUploadForm.patchValue({ roundOfAmount }, { emitEvent: false });
    } else if (!totals.isRoundOfCleared) {
      roundGrandTotal = toFixedNumber(Math.round(grandTotal));
      roundOfAmount = toFixedNumber(roundGrandTotal - grandTotal);
      this.bulkUploadForm.patchValue({ roundOfAmount });
    }

    if (roundOfAmount) {
      this.bulkUploadForm.controls.roundOfLedger.addValidators(Validators.required);
      this.bulkUploadForm.controls.roundOfLedgerGUID.addValidators(Validators.required);
    } else {
      this.bulkUploadForm.controls.roundOfLedger.removeValidators(Validators.required);
      this.bulkUploadForm.controls.roundOfLedgerGUID.removeValidators(Validators.required);
    }
    this.bulkUploadForm.controls.roundOfLedger.updateValueAndValidity();
    this.bulkUploadForm.controls.roundOfLedgerGUID.updateValueAndValidity();
    this.bulkUploadForm.patchValue({ subTotal: toFixedNumber(totals.itemBaseTotal ?? 0), roundOfAmount, grandTotal: roundGrandTotal }, { emitEvent: false });
  }

  calculateTds(): void {
    let totalTDS = 0;
    const value = this.saleTdsDetails.getRawValue();
    const tds = Math.round(toFixedNumber(((value?.assessableValue ?? 0) * (value?.rate ?? 0)) / 100));
    totalTDS += tds;
    !!tds ? this.updateValidation(this.saleTdsDetails, true, ['ledger', 'ledgerGUID'], false) : this.updateValidation(this.saleTdsDetails, false, ['ledger', 'ledgerGUID'], false);
    this.saleTdsDetails.patchValue({ amount: tds }, { emitEvent: false });
    totalTDS = toFixedNumber(totalTDS);
    this.bulkUploadForm.patchValue({ TDS: totalTDS }, { emitEvent: false });
  }

  calculateTcs(): void {
    let totalTCS = 0;
    const value = this.saleTcsDetails.getRawValue();
    const tcs = Math.round(toFixedNumber(((value?.assessableValue ?? 0) * (value?.rate ?? 0)) / 100));
    totalTCS += tcs;
    !!tcs ? this.updateValidation(this.saleTcsDetails, true, ['ledger', 'ledgerGUID'], false) : this.updateValidation(this.saleTcsDetails, false, ['ledger', 'ledgerGUID'], false);
    this.saleTcsDetails.patchValue({ amount: tcs }, { emitEvent: false });
    totalTCS = toFixedNumber(totalTCS);
    this.bulkUploadForm.patchValue({ TCS: totalTCS }, { emitEvent: false });
  }
  onInvoiceDateChange(value: Date | string | null) {
    if (value && !this.bulkUploadForm.controls.voucherDate.value) this.bulkUploadForm.controls.voucherDate.setValue(value, { emitEvent: false });
  }

  makeFormTouched() {
    const logFormErrors = (control: AbstractControl, path: string = '') => {
      if (control instanceof FormGroup) {
        Object.keys(control.controls).forEach((key) => {
          logFormErrors(control.controls[key], path ? `${path}.${key}` : key);
        });
      } else if (Array.isArray((control as any).controls)) {
        (control as any).controls.forEach((ctrl: AbstractControl, idx: number) => {
          logFormErrors(ctrl, `${path}[${idx}]`);
        });
      } else {
        if (control.errors) {
          console.log(`Error at ${path}:`, control.errors);
        }
      }
    };
    logFormErrors(this.bulkUploadForm);
    this.bulkUploadForm.markAllAsTouched();
  }

  onStockItemLedgerChange(item: IStockItemLedgerDataModel, index: number) {
    this.saleDetails.at(index).get('stockItemUnit')?.setValue(item?.stockUnit);
  }

  isValidSales(sale: IBulkSales, gstData: IGstRegistrationModel[]): boolean {
    if (
      !sale.voucherDate ||
      !sale.voucherNumber ||
      sale.voucherNumber.length > 51 ||
      !sale.voucherType ||
      !sale.voucherTypeGUID ||
      !sale.invoiceDate ||
      !sale.invoiceNo ||
      sale.invoiceNo.length > 51 ||
      !sale.partyLedger ||
      !sale.partyLedgerGUID ||
      sale.narration?.length > 251
    ) {
      return false;
    }
    if (gstData.length && (!sale.gstRegistration || !sale.gstRegistrationGUID || !sale.voucherNumberSerial)) {
      return false;
    }
    if (sale.saleType === ESaleType.WITH_ITEM && (!sale.saleLedger || !sale.saleLedgerGUID)) {
      return false;
    }

    if (sale.roundOfAmount && (!sale.roundOfLedger || !sale.roundOfLedgerGUID)) {
      return false;
    }

    const valid = sale.saleDetails.every((item) => {
      if (sale.saleType === ESaleType.WITH_ITEM && item.quantity && (!item.stockItemLedger || !item.stockItemLedgerGUID)) {
        return false;
      } else if (sale.saleType === ESaleType.WITH_ITEM && !item.quantity && (!item.saleLedger || !item.saleLedgerGUID)) {
        return false;
      } else if (sale.saleType !== ESaleType.WITH_ITEM && (!item.saleLedger || !item.saleLedgerGUID)) {
        return false;
      }
      if (item.GSTRate && (item.CGSTRate || item.SGSTRate || item.IGSTRate)) {
        if ((!item.CGSTLedger || !item.SGSTLedger || !item.SGSTLedgerGUID || !item.CGSTLedgerGUID) && (!item.IGSTLedger || !item.IGSTLedgerGUID)) {
          return false;
        }
      }
      return true;
    });

    return valid;
  }

  clearRoundOff() {
    this.bulkUploadForm.patchValue({
      roundOfAmount: 0,
      isRoundOfCleared: true
    });
    this.calculateTotal();
  }

  autoCalculateRoundOff() {
    this.bulkUploadForm.patchValue({
      roundOfAmount: 0,
      isRoundOfCleared: false
    });
    this.calculateTotal();
  }
}

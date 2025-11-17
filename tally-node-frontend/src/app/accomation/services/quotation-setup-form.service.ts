import { inject, Injectable } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { IQuotationSetup, IQuotationSetupForm, IQuotationSetupSeries, IQuotationSetupSeriesForm } from '../../shared/models/quotationSetup.model';
import { LookupMasterDataTypeCd } from '../../shared/models/lookupMasterData.model';

@Injectable({
  providedIn: 'root'
})
export class QuotationSetupFormService {
  fb = inject(FormBuilder);
  isReadonly: boolean = false;
  quotationSetupForm: FormGroup<IQuotationSetupForm> = this.fb.group<IQuotationSetupForm>(
    {
      template: this.fb.control(LookupMasterDataTypeCd.QUOTATION_TEMPLATE_TYPE.PORTRAIT, Validators.required),
      series: this.fb.array<FormGroup<IQuotationSetupSeriesForm>>([])
    },
    { updateOn: 'blur' }
  );

  constructor() {}

  getValue(controlName: keyof IQuotationSetup) {
    return this.quotationSetupForm.get(controlName)?.value ?? null;
  }

  getControls(controlName: keyof IQuotationSetup): FormControl {
    return this.quotationSetupForm.get(controlName) as FormControl;
  }

  get quotationSetupSeriesForm() {
    return this.quotationSetupForm.controls.series;
  }

  addQuotationSetupSeries(values?: Partial<IQuotationSetupSeries>, emitEvent?: boolean) {
    const quotationSetupSeries: FormGroup<IQuotationSetupSeriesForm> = this.fb.group<IQuotationSetupSeriesForm>({
      seriesName: this.fb.control(null, Validators.required),
      gstRegistration: this.fb.control(null),
      gstRegistrationGUID: this.fb.control(null),
      prefix: this.fb.control(null),
      srNo: this.fb.control(1, Validators.required),
      suffix: this.fb.control(null),
      companyGSTIN: this.fb.control(null, Validators.pattern(/^\w+$/)),
      address1: this.fb.control(null),
      address2: this.fb.control(null),
      address3: this.fb.control(null),
      address4: this.fb.control(null),
      pinCode: this.fb.control(null, Validators.maxLength(6)),
      phoneNo: this.fb.control(null),
      email: this.fb.control(null, Validators.email),
      resetSeries: this.fb.control(null),
      termsAndCondition: this.fb.control(null),
      rawTermsAndCondition: this.fb.control(null)
    });
    if (values) {
      quotationSetupSeries.patchValue(values);
    }
    this.quotationSetupSeriesForm.push(quotationSetupSeries, { emitEvent });
  }

  removeQuotationItemDetails(index: number) {
    this.quotationSetupSeriesForm.removeAt(index);
  }

  patchFormValue(value: IQuotationSetup, isDisabled: boolean = false) {
    this.quotationSetupForm.reset();
    this.quotationSetupSeriesForm.clear();

    value.series.forEach((item) => {
      this.addQuotationSetupSeries(item, false);
    });
    this.quotationSetupForm.patchValue({
      ...value
    });
    if (isDisabled) {
      this.isReadonly = true;
      this.quotationSetupForm.disable();
    }
  }

  patchPartialFormValue(value: Partial<IQuotationSetup>) {
    this.quotationSetupForm.patchValue({ ...value });
  }

  isFormValid(): boolean {
    return !this.quotationSetupForm.invalid;
  }
}

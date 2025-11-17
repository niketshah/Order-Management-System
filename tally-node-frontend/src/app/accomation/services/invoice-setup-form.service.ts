import { inject, Injectable } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { IInvoiceSetup, IInvoiceSetupForm, IInvoiceSetupSeries, IInvoiceSetupSeriesForm } from '../../shared/models/invoiceSetupModel.model';
import { LocalStorageService } from '../../shared/services/localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class InvoiceSetupFormService {
  fb = inject(FormBuilder);
  _localStorageService = inject(LocalStorageService);
  isReadonly: boolean = false;

  invoiceSetupForm: FormGroup<IInvoiceSetupForm> = this.fb.group<IInvoiceSetupForm>(
    {
      series: this.fb.array<FormGroup<IInvoiceSetupSeriesForm>>([])
    },
    { updateOn: 'blur' }
  );

  getValue(controlName: keyof IInvoiceSetup) {
    return this.invoiceSetupForm.get(controlName)?.value ?? null;
  }

  getControls(controlName: keyof IInvoiceSetup): FormControl {
    return this.invoiceSetupForm.get(controlName) as FormControl;
  }

  get invoiceSetupSeriesForm() {
    return this.invoiceSetupForm.controls.series;
  }

  addInvoiceSetupSeries(values?: Partial<IInvoiceSetupSeries>, emitEvent?: boolean) {
    const invoiceSetupSeries: FormGroup<IInvoiceSetupSeriesForm> = this.fb.group<IInvoiceSetupSeriesForm>({
      voucherType: this.fb.control(null, Validators.required),
      voucherTypeGUID: this.fb.control(null, Validators.required),
      voucherSeries: this.fb.control(null, Validators.required),
      gstRegistration: this.fb.control(null),
      gstRegistrationGUID: this.fb.control(null),
      companyGSTIN: this.fb.control(null),
      address1: this.fb.control(null, Validators.required),
      address2: this.fb.control(null, Validators.required),
      city: this.fb.control(null, Validators.required),
      companyStateId: this.fb.control(this._localStorageService.getCompanyState()?.id || null, Validators.required),
      pinCode: this.fb.control(null, [Validators.required, Validators.maxLength(6)]),
      phoneNo: this.fb.control(null),
      email: this.fb.control(null, Validators.email),
      termsAndCondition: this.fb.control(null),
      rawTermsAndCondition: this.fb.control(null)
    });
    if (values) {
      invoiceSetupSeries.patchValue(values);
    }
    this.invoiceSetupSeriesForm.push(invoiceSetupSeries, { emitEvent });
  }

  removeInvoiceSeries(index: number) {
    this.invoiceSetupSeriesForm.removeAt(index);
  }

  patchFormValue(value: IInvoiceSetup, isDisabled: boolean = false) {
    this.invoiceSetupForm.reset();
    this.invoiceSetupSeriesForm.clear();

    value.series.forEach((item) => {
      this.addInvoiceSetupSeries(item, false);
    });
    this.invoiceSetupForm.patchValue({
      ...value
    });
    if (isDisabled) {
      this.isReadonly = true;
      this.invoiceSetupForm.disable();
    }
  }

  isFormValid(): boolean {
    return !this.invoiceSetupForm.invalid;
  }
}

import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { CompanyService } from '../../../services/company.service';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { FloatLabelModule } from 'primeng/floatlabel';
import { Store } from '@ngrx/store';
import { selectCredits } from '../../../../state/common-storage/common.selector';
import { loadCredits } from '../../../../state/common-storage/common.action';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';

@Component({
  selector: 'app-manage-credits',
  templateUrl: './manage-credits.component.html',
  styleUrls: ['./manage-credits.component.scss'],
  imports: [ReactiveFormsModule, CommonModule, InputTextModule, DialogModule, SelectModule, InputNumberModule, ToggleButtonModule, FloatLabelModule, ButtonComponent]
})
export class ManageCreditsComponent implements OnInit {
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();
  @Input() manageCredits!: boolean;

  _fb = inject(FormBuilder);
  _messageHandlerService = inject(MessageHandlerService);
  _companyService = inject(CompanyService);
  _store = inject(Store);

  manageCreditForm!: FormGroup;
  companyList: any[] = [];
  orgCredit: number | null = null;
  isSubmitted = false;
  buttonType = EButtonType;
  ngOnInit() {
    this.initForms();
    this.getCompanyData();
    this.getOrgCredit();
  }

  getOrgCredit() {
    this._store.select(selectCredits).subscribe((res) => {
      this.orgCredit = res;
    });
  }

  onClose() {
    this.submit.emit(-1);
  }

  onSubmit() {
    this.isSubmitted = true;
    this.manageCreditForm.updateValueAndValidity();

    if (this.manageCreditForm.valid) {
      const formData = this.manageCreditForm.value;

      const body: any = {
        companyId: formData.company.id,
        assignUnlimited: formData.assignedUnlimited
      };

      if (formData.creditAssigned !== null) body.creditAssign = Number(formData.creditAssigned);
      if (formData.creditReturned !== null) body.creditReturned = Number(formData.creditReturned);

      this._companyService.addCredit(body).subscribe({
        next: (response: any) => {
          this._messageHandlerService.handleSuccess(response.message);
          this._store.dispatch(loadCredits());
          setTimeout(() => {
            this.resetForm();
          }, 1000);

          this.submit.emit(-1);
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    } else {
      markFormGroupTouched(this.manageCreditForm);
    }
  }

  private resetForm() {
    this.manageCreditForm.reset();
    this.manageCreditForm.markAsPristine();
    this.manageCreditForm.markAsUntouched();
  }

  getCompanyData() {
    this._companyService.getCompanyData('').subscribe({
      next: (response: any) => {
        this.companyList = response.data;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  private initForms() {
    this.manageCreditForm = this._fb.group(
      {
        company: ['', Validators.required],
        creditAssigned: [null, [Validators.min(0), this.positiveNumberValidator]],
        assignedUnlimited: [false],
        creditReturned: [null]
      },
      {
        validators: [this.creditReturnedValidator, this.requiredCreditAssignedValidator()]
      }
    );

    this.handleFormChanges();
  }

  private handleFormChanges() {
    const { assignedUnlimited, creditAssigned, creditReturned, company } = this.manageCreditForm.controls;

    company?.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe((company: any) => {
      if (!company) return;

      const { creditsAvailable } = company;
      const isUnlimited = creditsAvailable === null;
      assignedUnlimited?.setValue(isUnlimited, { emitEvent: false });

      if (isUnlimited) {
        this.manageCreditForm.patchValue({ creditAssigned: null });
        creditAssigned?.disable();
        creditReturned?.disable();
      } else {
        this.manageCreditForm.patchValue({ creditAssigned: creditsAvailable });
        creditAssigned?.enable();
        creditReturned?.enable();
        this.updateCreditFields(isUnlimited);
      }
    });
    assignedUnlimited?.valueChanges.pipe(distinctUntilChanged()).subscribe((value: boolean) => this.updateCreditFields(value));

    [creditAssigned, creditReturned].forEach((control) => control?.valueChanges.pipe(distinctUntilChanged()).subscribe(() => this.updateCreditFields(assignedUnlimited?.value)));
  }

  private updateCreditFields(assignedUnlimited: boolean) {
    const creditAssignedControl = this.manageCreditForm.get('creditAssigned');
    const creditReturnedControl = this.manageCreditForm.get('creditReturned');

    if (assignedUnlimited) {
      creditAssignedControl?.disable();
      creditAssignedControl?.setValue(null);
      creditReturnedControl?.disable();
      creditReturnedControl?.setValue(null);
    } else {
      creditAssignedControl?.enable();
      creditReturnedControl?.enable();

      if (creditReturnedControl?.value) {
        creditAssignedControl?.disable();
        creditAssignedControl?.setValue(null);
      }

      if (creditAssignedControl?.value) {
        creditReturnedControl?.disable();
        creditReturnedControl?.setValue(null);
      }
    }
  }

  private creditReturnedValidator(form: FormGroup) {
    const company = form.get('company')?.value;
    const creditReturned = form.get('creditReturned')?.value;

    if (company && creditReturned !== null && creditReturned > company.creditsAvailable) {
      form.get('creditReturned')?.setErrors({ exceedsAvailableCredits: true });
    } else {
      form.get('creditReturned')?.setErrors(null);
    }

    return null;
  }

  private requiredCreditAssignedValidator() {
    return (form: FormGroup): ValidationErrors | null => {
      const assignedUnlimited = form.get('assignedUnlimited')?.value;
      const creditAssigned = form.get('creditAssigned')?.value;
      const creditReturned = form.get('creditReturned')?.value;

      if (!assignedUnlimited && this.isSubmitted && !creditReturned && (creditAssigned === null || creditAssigned === '')) {
        form.get('creditAssigned')?.setErrors({ requiredIfUnlimited: true });
      } else if (!assignedUnlimited && creditAssigned !== null && creditAssigned > this.orgCredit!) {
        form.get('creditAssigned')?.setErrors({ exceedsOrgCredit: true });
      } else {
        form.get('creditAssigned')?.setErrors(null);
      }

      return null;
    };
  }

  private positiveNumberValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value !== null && value < 0) {
      return { nonPositive: true };
    }
    return null;
  }
}

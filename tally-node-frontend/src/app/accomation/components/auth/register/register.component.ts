import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { MenuItem, MessageService } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { environment } from '../../../../../environments/environment';
import { Plan } from '../../../../shared/models/plan.model';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../shared/services/auth.service';
import { Router } from '@angular/router';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DataService } from '../../../services/data.service';
import { PlanService } from '../../../services/plan.service';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { UtilityService } from '../../../services/utility.service';
import { EPlanType } from '../../../../shared/models/common.model';
import { BadgeModule } from 'primeng/badge';
import { NgxCaptchaModule } from 'ngx-captcha';
import { StepsModule } from 'primeng/steps';
import { ProcessComponent } from '../../process/process.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { SelectButtonModule } from 'primeng/selectbutton';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectModule } from 'primeng/select';
import { VerifyEmailComponent } from '../verify-email/verify-email.component';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { Subject, takeUntil } from 'rxjs';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { PlanCardComponent } from '../../../../shared/components/plan-card/plan-card.component';
import { emailNotAllowed } from '../../../validator/emai-not-allowed.validator';
import { AgentCodeInputComponent } from '../../common/agent-code-input/agent-code-input.component';

@Component({
  selector: 'app-register',
  imports: [
    CardModule,
    DialogModule,
    ToastModule,
    BadgeModule,
    InputComponent,
    ProcessComponent,
    StepsModule,
    ReactiveFormsModule,
    SelectModule,
    SelectButtonModule,
    RadioButtonModule,
    NgxCaptchaModule,
    ButtonComponent,
    PlanCardComponent,
    AgentCodeInputComponent
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  providers: [MessageService, AuthService, DataService, PlanService, UtilityService, DialogService]
})
export class RegisterComponent {
  destroy$ = new Subject<void>();
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _cbr = inject(ChangeDetectorRef);
  _authService = inject(AuthService);
  _dataService = inject(DataService);
  _planService = inject(PlanService);
  _dialogService = inject(DialogService);
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  code: string = '';
  registrationForm!: FormGroup;
  informationForm!: FormGroup;

  activeIndex: number = 0;
  routeItems: MenuItem[] = [];
  headingData = {
    startOfHeading: '',
    middleOfHeading: '',
    lastPartOfHeading: ''
  };

  businessIcon = '';
  accountingIcon = '';

  designationOptions: any[] = [];
  softwareOptions: any[] = [];
  accountingInformationOptions: any[] = [];
  transactionVolumeOptionData: any[] = [];
  planCards: Plan[] = [];
  listIndustry: any[] = [];
  listUserType: any[] = [];
  leadsResponseData: any;
  leadDetailsResponseData: any;
  registrationFormEditData: any;
  registrationFormEditFlag: boolean = false;
  showContinueButton: boolean = false;
  continueFromStep3Data: any;

  userType = environment.userTypes;
  showLoginPopup = false;
  buttonType = EButtonType;

  ref: DynamicDialogRef | undefined;

  siteKey: string = environment.reCAPTCHA.siteKey;

  ngOnInit() {
    this.initializeData();
    this.getUserType();
    this.initForms();
  }

  ngOnDestroy() {
    if (this.ref) {
      this.ref.close();
    }
    this._authService.removeToken();
  }

  private initializeData() {
    this.routeItems = this._dataService.routeItems;
    this.businessIcon = this._dataService.bussinessIcon;
    this.accountingIcon = this._dataService.accouningIcon;
    this.designationOptions = this._dataService.designationOptions;
    this.softwareOptions = this._dataService.softwareOptions;
    this.accountingInformationOptions = this._dataService.accountingInformationOptions;
    this.transactionVolumeOptionData = this._dataService.transactionVolumeOptions;
  }

  prevPage() {
    this.registrationFormEditData = this._authService.getStoredData();
    this.registrationFormEditFlag = true;
    this.registrationForm.patchValue(this.registrationFormEditData.leadsResponseData);
    this.activeIndex = this.activeIndex - 1;
  }

  onRegistrationSubmit() {
    if (this.registrationForm.valid) {
      const formData = this.registrationForm.value;
      const loginModel = {
        userTypeId: formData.userType.id,
        email: formData.email,
        name: formData.name,
        number: formData.contactNo ? String(formData.contactNo) : '',
        organizationName: formData.organizationName
      };
      this._authService.addStoredData('code', this.code);
      if (this.registrationFormEditFlag) {
        setTimeout(() => {
          this.registrationFormEditData = this._authService.getStoredData();
          this.updateLeads(loginModel);
        }, 200);
      } else {
        this.registerLeads(loginModel);
      }
    } else {
      markFormGroupTouched(this.registrationForm);
    }
  }

  onInformationSubmit() {
    if (this.informationForm.valid) {
      const informationFormData = this.informationForm.value;

      const body = {
        designation: informationFormData.designation.name,
        noOfAcc: informationFormData.noOfAcc,
        volOfAcc: informationFormData.volOfAcc,
        currAccSoftware: informationFormData.currAccSoftware.name === 'Other' ? informationFormData.otherSoftware : informationFormData.currAccSoftware.name,
        industryId: informationFormData.industryId.id,
        leadId: this.leadsResponseData?.id
      };

      this._authService.registerLeadDetails(body).subscribe({
        next: (response: any) => {
          this.activeIndex++;
          this.leadDetailsResponseData = response;
          this._authService.addStoredData('leadDetailsResponseData', this.leadDetailsResponseData.data);
          this.setHeadingData('Best ', 'Plans', 'For Business');
          this.registrationFormEditData = this._authService.getStoredData();
          this.getPlan();
        },
        error: (error) => this.handleError(error, 'Enter Valid Credentials')
      });
    } else {
      markFormGroupTouched(this.informationForm);
    }
  }

  onPlanUpgrade(planId: number) {
    this._planService.upgradePlan(planId).subscribe({
      next: (response: any) => {
        if (response.data) {
          this.payNowWithRazorPay(response.data);
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  payNowWithRazorPay(optionData: any) {
    UtilityService.openRazorPay(optionData, () => {
      this.verifyPlanOrder(optionData.id);
    });
  }

  verifyPlanOrder(orderId: string) {
    this._planService.verifyPlanOrder(orderId).subscribe({
      next: (response: any) => {
        this._messageHandlerService.handleSuccess(response.message);
        this._cbr.detectChanges();
        this.showLoginPopup = true;
      },
      error: (error) => this.handleError(error, 'Something Went Wrong.Please contact your administrator')
    });
  }

  onPlanPricingClick(card: Plan) {
    const planId = card.id;
    const amount = card.amount;
    this._authService.addStoredData('planId', planId);
    const token = this._authService.getToken();
    if (token) {
      if (amount === 0) {
        this._cbr.detectChanges();
        this.showLoginPopup = true;
      } else {
        this.onPlanUpgrade(planId);
      }
    } else {
      this.ref = this._dialogService.open(VerifyEmailComponent, {
        showHeader: false,
        contentStyle: { overflow: 'auto', borderRadius: '20px', padding: '0px' },
        baseZIndex: 10000,
        maximizable: false,
        modal: true,
        closable: false,
        style: {
          minWidth: '300px',
          maxWidth: '780px',
          width: '780px'
        }
      });
      this.ref.onClose.subscribe((res) => {
        if (res) {
          if (amount === 0) {
            this._cbr.detectChanges();
            this.showLoginPopup = true;
          } else {
            this.onPlanUpgrade(planId);
          }
        }
      });
    }
  }

  getFormControls(controlName: string): FormControl {
    return this.registrationForm.get(controlName)! as FormControl;
  }

  getInfoFormControls(controlName: string): FormControl {
    return this.informationForm.get(controlName)! as FormControl;
  }

  OnConfirmClick() {
    this._router.navigate(['auth/login']);
  }

  private initForms() {
    this.registrationForm = this._fb.group({
      userType: [null, Validators.required],
      email: ['', [Validators.required, Validators.email]],
      name: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/), emailNotAllowed]],
      contactNo: [null, [Validators.pattern(/^\d{10}$/)]],
      organizationName: ['', [Validators.required, Validators.pattern(/^(?!\s*$).+/)]],
      recaptcha: ['', Validators.required]
    });

    this.informationForm = this._fb.group({
      designation: ['', Validators.required],
      noOfAcc: ['', Validators.required],
      volOfAcc: ['', Validators.required],
      currAccSoftware: ['', Validators.required],
      industryId: ['', Validators.required],
      otherSoftware: ['']
    });

    this.informationForm
      ?.get('currAccSoftware')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value: any) => {
        const otherSoftwareControl = this.informationForm.get('otherSoftware');
        if (value.name === 'Other') {
          otherSoftwareControl?.setValidators([Validators.required]);
        } else {
          otherSoftwareControl?.clearValidators();
        }
        otherSoftwareControl?.updateValueAndValidity();
      });

    this.registrationForm
      .get('userType')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        const numberOfAccountantsControl = this.informationForm.get('noOfAcc');
        if (value.name == this.userType.ACCOUNTING_FIRM) {
          numberOfAccountantsControl?.addValidators([Validators.required]);
        } else {
          numberOfAccountantsControl?.removeValidators([Validators.required]);
        }
        numberOfAccountantsControl?.updateValueAndValidity();
      });
  }

  private getUserType() {
    this._authService.userType().subscribe({
      next: (response: any) => {
        this.listUserType = response.data;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  private getIndustry() {
    this._authService.getIndustry().subscribe({
      next: (response: any) => {
        this.listIndustry = response.data;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  private getPlan() {
    const userTypeId = this.registrationFormEditData?.leadsResponseData?.userTypeId?.id;

    const planType = EPlanType.BASE_PLAN;
    let params = `?userTypeId=${userTypeId}&planType=${planType}`;

    this._authService.getPlan(params).subscribe({
      next: (response: any) => {
        this.planCards = response.data;
      },
      error: (error) => this.handleError(error, 'Enter Valid Credentials')
    });
  }

  continueFromStep3() {
    this.activeIndex = 2;
    this._authService.addStoredData('leadsResponseData', this.continueFromStep3Data.data);
    this.leadDetailsResponseData = this.continueFromStep3Data;
    this._authService.addStoredData('leadDetailsResponseData', this.continueFromStep3Data.data.leadDetails[0]);
    this.setHeadingData('Best ', 'Plans', 'For Business');
    this.registrationFormEditData = this._authService.getStoredData();
    this.getPlan();
  }

  private updateLeads(loginModel: any) {
    this._authService.updateLeads(this.registrationFormEditData.leadsResponseData.id, loginModel).subscribe({
      next: (response: any) => {
        this.activeIndex++;
        this.leadsResponseData = response.data;
        this._authService.addStoredData('leadsResponseData', this.leadsResponseData);
        this.setHeadingDataByUserType(loginModel.userTypeId);
        this.getIndustry();
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  private registerLeads(loginModel: any) {
    this._authService.registerLeads(loginModel).subscribe({
      next: (response: any) => {
        if (response.step === 3) {
          this.showContinueButton = true;
          this.continueFromStep3Data = response;
        } else {
          this.leadsResponseData = response.data;
          this.activeIndex++;
          this._authService.addStoredData('leadsResponseData', this.leadsResponseData);
          this.setHeadingDataByUserType(loginModel.userTypeId);
          this.getIndustry();
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  private setHeadingData(start: string, middle: string, end: string) {
    this.headingData = {
      startOfHeading: start,
      middleOfHeading: middle,
      lastPartOfHeading: end
    };
  }

  private setHeadingDataByUserType(userTypeId: number) {
    if (userTypeId === 4) {
      this.setHeadingData('', 'Business User ', 'Information');
    } else {
      this.setHeadingData('', 'Accounting Firm', 'Information');
    }
  }

  private handleError(error: any, defaultMessage: string) {
    const errorMessage = error?.error?.message ? error.error.message : defaultMessage;
    this._messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }

  onCodeChange(code: string) {
    this.code = code;
  }
}

import { Component, EventEmitter, inject, Input, input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IAddEditPlan, ICommonDataModel, ILookUpUserType, IPlanForm, IPlanList, IPlanModules } from '../../../model/sa.plan.model';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { MultiSelectModule } from 'primeng/multiselect';
import { FloatLabelModule } from 'primeng/floatlabel';
import { SaPlanService } from '../../../services/sa-plan.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Nullable } from '../../../../shared/models/common.model';
import { DialogModule } from 'primeng/dialog';
import { ReceivedData } from '../../../../shared/models/bussiness.model';
import { TreeSelectModule } from 'primeng/treeselect';

@Component({
  selector: 'app-sa-add-edit-plan',
  imports: [InputComponent, InputSelectComponent, ButtonComponent, MultiSelectModule, FloatLabelModule, ReactiveFormsModule, DialogModule, TreeSelectModule],
  templateUrl: './sa-add-edit-plan.component.html',
  styleUrl: './sa-add-edit-plan.component.scss'
})
export class SaAddEditPlanComponent implements OnInit {
  receivedData: ReceivedData<IPlanList> = {
    isEdit: false,
    editInfo: null
  };

  @Input() set editData(editData: any) {
    this.receivedData = editData;
  }
  @Output() onClose: EventEmitter<void> = new EventEmitter();

  _fb = inject(FormBuilder);
  _router = inject(Router);
  _route = inject(ActivatedRoute);
  _saPlanService = inject(SaPlanService);
  _messageHandlerService = inject(MessageHandlerService);

  planModuleData: any[] = [];

  isPrivateData: ICommonDataModel<boolean>[] = [
    { actualName: 'Yes', actualValue: true },
    { actualName: 'No', actualValue: false }
  ];

  planTypeData: ICommonDataModel<string>[] = [
    { actualName: 'Base Plan', actualValue: 'base_plan' },
    { actualName: 'Add On Plan', actualValue: 'add_on_plan' }
  ];

  userTypeData: ILookUpUserType[] = [];
  buttonType = EButtonType;

  planId!: number;

  planForm: FormGroup<IPlanForm> = this._fb.group<IPlanForm>({
    order: this._fb.control(null, Validators.required),
    name: this._fb.control(null, Validators.required),
    description: this._fb.control(null),
    userTypeId: this._fb.control(null, Validators.required),
    planType: this._fb.control(null, Validators.required),
    planModuleIds: this._fb.control<number[] | null>(null, Validators.required),
    isPrivate: this._fb.control(null, Validators.required),
    noOfUser: this._fb.control(null, Validators.required),
    noOfCredit: this._fb.control(null, Validators.required),
    noOfDays: this._fb.control(null, Validators.required),
    noOfBusiness: this._fb.control(null, Validators.required),
    startDate: this._fb.control(null, Validators.required),
    endDate: this._fb.control(null, Validators.required),
    amount: this._fb.control(null, Validators.required),
    features: this._fb.control(null)
  });

  ngOnInit(): void {
    this.fetchLookUpMasterData();
    this.planId = this.receivedData?.editInfo?.id as number;
    if (this.planId) {
      this.fetchPlanById();
    }
  }

  fetchPlanById() {
    this._saPlanService.getPlanById(this.planId).subscribe({
      next: (response) => {
        const planData = response.data;
        if (planData) {
          const planModuleIds = this.planModuleData.filter((module) => planData.planModuleIds.includes(module.id)).map((module) => module.id);
          this.planForm.patchValue({
            userTypeId: planData?.userTypeId,
            name: planData?.name,
            description: planData?.description,
            isPrivate: planData?.isPrivate,
            noOfUser: planData?.noOfUser,
            noOfCredit: planData?.noOfCredit,
            noOfDays: planData?.noOfDays,
            noOfBusiness: planData?.noOfBusiness,
            startDate: new Date(planData?.startDate as Date),
            endDate: new Date(planData?.endDate as Date),
            amount: planData?.amount,
            features: planData?.features,
            order: planData?.order,
            planType: planData?.planType,
            planModuleIds: planModuleIds
          });
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  fetchLookUpMasterData() {
    this._saPlanService.getPlanModule().subscribe({
      next: (response) => {
        this.planModuleData = response.data;
      }
    });

    this._saPlanService.getPlanUserType().subscribe({
      next: (response) => {
        this.userTypeData = response.data;
      }
    });
  }

  getPlanFormControls(controlName: keyof IPlanForm): FormControl {
    return this.planForm.get(controlName) as FormControl;
  }

  onSubmit() {
    if (this.planForm.valid) {
      const formData = this.planForm.getRawValue();

      const tPayload: Nullable<IAddEditPlan> = {
        order: formData?.order,
        name: formData?.name,
        description: formData?.description,
        userTypeId: formData?.userTypeId,
        isPrivate: formData?.isPrivate,
        noOfUser: formData?.noOfUser,
        noOfCredit: formData?.noOfCredit,
        noOfDays: formData?.noOfDays,
        noOfBusiness: formData?.noOfBusiness,
        startDate: formData?.startDate,
        endDate: formData?.endDate,
        amount: formData?.amount,
        features: formData?.features,
        planType: formData?.planType,
        planModuleIds: formData?.planModuleIds
      };

      if (!this.planId) {
        this._saPlanService.addPlan(tPayload).subscribe({
          next: (response) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      } else {
        this._saPlanService.editPlan(this.planId, tPayload).subscribe({
          next: (response) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      }
    } else {
      markFormGroupTouched(this.planForm);
    }
  }
}

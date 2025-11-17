import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { ModalData, Nullable } from '../../../../../shared/models/common.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { CategoryService } from '../../../../services/category.service';
import { EButtonType } from '../../../../../shared/models/button.model';
import { ICreateRuleApproverForm, ICreateRuleForm, IRuleCreate, IRules } from '../../../../../shared/models/rules.model';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { ManageUsersService } from '../../../../services/manage-users.service';
import { IManageUsers } from '../../../../../shared/models/manage-users.model';
import { TableModule } from 'primeng/table';
import { RulesService } from '../../../../services/rules.service';
import { ICategory } from '../../../../../shared/models/category.model';
import { ListAccountDataModel } from '../../../../../shared/models/accountant.model';

@Component({
  selector: 'app-add-edit-rule',
  imports: [ReactiveFormsModule, TableModule, InputComponent, ButtonComponent, InputSelectComponent],
  templateUrl: './add-edit-rule.component.html',
  styleUrl: './add-edit-rule.component.scss'
})
export class AddEditRuleComponent {
  @Input({ required: true }) modalData!: ModalData<IRules>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  _fb = inject(FormBuilder);
  _messageHandler = inject(MessageHandlerService);
  _categoryServices = inject(CategoryService);
  _ruleService = inject(RulesService);
  _manageUserService = inject(ManageUsersService);
  buttonType = EButtonType;
  categories: ICategory[] = [];
  users: ListAccountDataModel[] = [];

  ruleForm = this._fb.group<ICreateRuleForm>({
    id: this._fb.control(null),
    categoryId: this._fb.control(null, Validators.required),
    fromAmount: this._fb.control(0, Validators.required),
    toAmount: this._fb.control(0, Validators.required),
    ruleApprovers: this._fb.array<FormGroup<ICreateRuleApproverForm>>([], [Validators.required, this.maxLengthArray(3)])
  });

  maxLengthArray(max: number): ValidatorFn {
    return (control: AbstractControl) => {
      if (control instanceof FormArray) {
        return control.length > max ? { maxLengthArray: { requiredLength: max, actualLength: control.length } } : null;
      }
      return null;
    };
  }

  ngOnInit() {
    this.loadMaster();
    if ((this.modalData.mode === 'edit' || this.modalData.mode === 'view') && this.modalData?.editInfo?.id) {
      this._ruleService.getRule(this.modalData.editInfo.id).subscribe({
        next: ({ data }) => {
          this.patchForm(data, this.modalData.mode == 'view');
        },
        error: (error) => this._messageHandler.handleError(error)
      });
    }
  }

  loadMaster() {
    this._categoryServices.getMasterCategories().subscribe({
      next: ({ data }) => {
        this.categories = data;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
    this._manageUserService.getApproverUsers().subscribe({
      next: ({ data }) => {
        this.users = data;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }

  getControlName(name: keyof ICreateRuleForm): FormControl {
    return this.ruleForm.get(name) as FormControl;
  }

  addApproval() {
    const paramForm = this._fb.group<ICreateRuleApproverForm>({
      approverId: this._fb.control(null, Validators.required),
      sequenceNo: this._fb.control(this.getApprovals.length + 1, Validators.required)
    });

    this.ruleForm.controls.ruleApprovers.push(paramForm);
  }

  get getApprovals() {
    return this.ruleForm.controls.ruleApprovers.controls;
  }

  removeApproval(index: number) {
    this.ruleForm.controls.ruleApprovers.removeAt(index);
    this.getApprovals.forEach((control, idx) => {
      control.patchValue({ sequenceNo: idx + 1 });
    });
  }

  getAvailableUsers(index: number) {
    const selectedIds = this.getApprovals.map((c) => c.get('approverId')?.value).filter((v) => v !== null && v !== undefined && v !== 0);

    const currentSelected = this.ruleForm.controls.ruleApprovers.at(index).get('approverId')?.value;

    return this.users.filter((u) => u?.id === currentSelected || !selectedIds.includes(u?.id));
  }

  onSubmit() {
    console.log(this.ruleForm);
    if (!this.ruleForm.invalid) {
      const payload: Nullable<IRuleCreate> = this.ruleForm.getRawValue();
      if (this.modalData.editInfo?.id) {
        this._ruleService.updateRule(payload).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      } else {
        this._ruleService.addRules(payload).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      }
    } else {
      this.ruleForm.markAllAsTouched();
    }
  }

  patchForm(value: IRules, readOnly: boolean) {
    this.ruleForm.patchValue(value);
    if (readOnly) {
      this.ruleForm.disable();
    }
    if (value.approvers && value.approvers.length) {
      const approvers = value.approvers.map((approver) =>
        this._fb.group<ICreateRuleApproverForm>({
          approverId: this._fb.control(approver.approverId, Validators.required),
          sequenceNo: this._fb.control(approver.sequenceNo, Validators.required)
        })
      );
      const approverFormArray = this._fb.array<FormGroup<ICreateRuleApproverForm>>(approvers, [Validators.required, this.maxLengthArray(3)]);
      this.ruleForm.setControl('ruleApprovers', approverFormArray);
    }
  }
}

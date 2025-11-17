import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalData, Nullable } from '../../../../shared/models/common.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { IModules, IModulesCreate, IModulesForm, IParentModules } from '../../../../shared/models/modules.model';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { AdminModulesService } from '../../../services/admin-modules.service';
import { IOperationList } from '../../../../shared/models/operation.model';
import { AdminOperationService } from '../../../services/admin-operation.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-add-edit-modules',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent, InputSelectComponent],
  templateUrl: './add-edit-modules.component.html',
  styleUrl: './add-edit-modules.component.scss'
})
export class AddEditModulesComponent {
  @Input({ required: true }) modalData!: ModalData<IModules>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  _fb = inject(FormBuilder);
  _messageHandler = inject(MessageHandlerService);
  _moduleService = inject(AdminModulesService);
  _operationService = inject(AdminOperationService);
  buttonType = EButtonType;
  parentModules: IParentModules[] = [];
  operations: IOperationList[] = [];
  modulesForm = this._fb.group<IModulesForm>({
    id: this._fb.control(null),
    moduleName: this._fb.control(null, Validators.required),
    description: this._fb.control(null, Validators.required),
    parentModule: this._fb.control(null),
    operations: this._fb.control(null, Validators.required)
  });

  ngOnInit() {
    this.getInItData();
    if ((this.modalData.mode === 'edit' || this.modalData.mode === 'view') && this.modalData?.editInfo?.id) {
      this._moduleService.getModule(this.modalData.editInfo.id).subscribe({
        next: ({ data }) => {
          this.patchForm(data, this.modalData.mode == 'view');
        },
        error: (error) => this._messageHandler.handleError(error)
      });
    }
  }

  getControlName(name: keyof IModulesForm): FormControl {
    return this.modulesForm.get(name) as FormControl;
  }

  onSubmit() {
    if (!this.modulesForm.invalid) {
      const payload = this.modulesForm.getRawValue();
      if (this.modalData.editInfo?.id) {
        this._moduleService.updateModule(payload).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      } else {
        this._moduleService.createModule(payload).subscribe({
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
      this.modulesForm.markAllAsTouched();
    }
  }

  getInItData() {
    forkJoin({
      parentModules: this._moduleService.getParentModules(),
      operations: this._operationService.getOperationList()
    }).subscribe({
      next: ({ parentModules, operations }) => {
        this.parentModules = parentModules.data;
        this.operations = operations.data;
      },
      error: (error) => {
        this._messageHandler.handleError(error);
      }
    });
  }

  patchForm(value: IModules, readOnly: boolean) {
    this.modulesForm.patchValue({ ...value, parentModule: value.parentModuleId, moduleName: value.name, operations: value.operation.map((op) => op.id) });
    if (readOnly) {
      this.modulesForm.disable();
    }
  }
}

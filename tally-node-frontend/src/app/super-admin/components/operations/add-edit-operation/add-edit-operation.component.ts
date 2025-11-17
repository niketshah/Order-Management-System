import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ModalData } from '../../../../shared/models/common.model';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { IOperationForm, IOperations } from '../../../../shared/models/operation.model';
import { AdminOperationService } from '../../../services/admin-operation.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';

@Component({
  selector: 'app-add-edit-operation',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './add-edit-operation.component.html',
  styleUrl: './add-edit-operation.component.scss'
})
export class AddEditOperationComponent {
  @Input({ required: true }) modalData!: ModalData<IOperations>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  _fb = inject(FormBuilder);
  _messageHandler = inject(MessageHandlerService);
  _operationService = inject(AdminOperationService);
  buttonType = EButtonType;

  operationForm = this._fb.group<IOperationForm>({
    operationName: this._fb.control(null, Validators.required),
    id: this._fb.control(null)
  });

  ngOnInit() {
    if ((this.modalData.mode === 'edit' || this.modalData.mode === 'view') && this.modalData?.editInfo?.id) {
      this._operationService.getOperation(this.modalData.editInfo.id).subscribe({
        next: ({ data }) => {
          this.patchForm(data, this.modalData.mode == 'view');
        },
        error: (error) => this._messageHandler.handleError(error)
      });
    }
  }

  getControlName(name: string): FormControl {
    return this.operationForm.get(name) as FormControl;
  }

  patchForm(value: IOperations, readOnly: boolean) {
    this.operationForm.patchValue({ operationName: value.name, id: value.id });
    if (readOnly) {
      this.operationForm.disable();
    }
  }

  onSubmit() {
    if (!this.operationForm.invalid) {
      const payload = this.operationForm.getRawValue();
      if (this.modalData.editInfo?.id) {
        this._operationService.updateOperation(payload).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      } else {
        this._operationService.createOperation(payload).subscribe({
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
      this.operationForm.markAllAsTouched();
    }
  }
}

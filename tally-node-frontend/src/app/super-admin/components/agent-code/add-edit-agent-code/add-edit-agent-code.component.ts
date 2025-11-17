import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ModalData } from '../../../../shared/models/common.model';
import { IAgentCode, IAgentCodeForm } from '../../../../shared/models/agentCode.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { AgentCodeService } from '../../../services/agent-code.service';

@Component({
  selector: 'app-add-edit-agent-code',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './add-edit-agent-code.component.html',
  styleUrl: './add-edit-agent-code.component.scss'
})
export class AddEditAgentCodeComponent {
  @Input({ required: true }) modalData!: ModalData<IAgentCode>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  _fb = inject(FormBuilder);
  _messageHandler = inject(MessageHandlerService);
  _agentCodeService = inject(AgentCodeService);
  buttonType = EButtonType;

  agentCodeForm = this._fb.group<IAgentCodeForm>({
    name: this._fb.control(null, Validators.required),
    description: this._fb.control(null, Validators.required),
    validFrom: this._fb.control(null),
    validTo: this._fb.control(null),
    id: this._fb.control(null)
  });

  ngOnInit() {
    if ((this.modalData.mode === 'edit' || this.modalData.mode === 'view') && this.modalData?.editInfo?.id) {
      this._agentCodeService.getAgentCode(this.modalData.editInfo.id).subscribe({
        next: ({ data }) => {
          this.patchForm(data, this.modalData.mode == 'view');
        },
        error: (error) => this._messageHandler.handleError(error)
      });
    }
  }

  onSubmit() {
    if (!this.agentCodeForm.invalid) {
      const payload = this.agentCodeForm.getRawValue();
      if (this.modalData.editInfo?.id) {
        this._agentCodeService.updateAgentCode(payload).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      } else {
        this._agentCodeService.createAgentCode(payload).subscribe({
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
      this.agentCodeForm.markAllAsTouched();
    }
  }

  getControlName(name: keyof IAgentCodeForm): FormControl {
    return this.agentCodeForm.get(name) as FormControl;
  }

  patchForm(value: IAgentCode, readOnly: boolean) {
    this.agentCodeForm.patchValue({ ...value, validFrom: value.validFrom ? new Date(value.validFrom) : null, validTo: value.validTo ? new Date(value.validTo) : null });
    if (readOnly) {
      this.agentCodeForm.disable();
    }
  }
}

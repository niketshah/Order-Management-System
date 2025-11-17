import { Component, EventEmitter, inject, Output } from '@angular/core';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { CommonService } from '../../../services/common.service';

@Component({
  selector: 'app-agent-code-input',
  imports: [FloatLabelModule, InputTextModule, IconFieldModule, InputIcon, ReactiveFormsModule],
  templateUrl: './agent-code-input.component.html',
  styleUrl: './agent-code-input.component.scss'
})
export class AgentCodeInputComponent {
  codeValidate: 'valid' | 'invalid' | 'empty' = 'empty';

  _fb = inject(FormBuilder);
  _commonService = inject(CommonService);
  @Output() onCodeChange: EventEmitter<string> = new EventEmitter<string>();

  asyncValidator = (control: AbstractControl<string>): Promise<ValidationErrors | null> => {
    return new Promise((resolve) => {
      if (control.dirty || control.touched) {
        const value = control.value?.toUpperCase();
        this._commonService.validateAgentCode(value).subscribe({
          next: (res) => {
            if (res && res.data.isValid) {
              this.codeValidate = 'valid';
              resolve(null);
            } else {
              this.codeValidate = 'invalid';
              resolve({ invalid: true });
            }
            this.onCodeChange.emit(value);
          }
        });
      }
      resolve(null);
    });
  };

  agentCodeForm: FormGroup = this._fb.group({
    agentCode: this._fb.control(null, {
      validators: [Validators.maxLength(8)],
      asyncValidators: this.asyncValidator.bind(this),
      updateOn: 'blur'
    })
  });
}

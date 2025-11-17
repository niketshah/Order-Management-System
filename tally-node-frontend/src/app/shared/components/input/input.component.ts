import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputOtpModule } from 'primeng/inputotp';
import { DatePickerModule } from 'primeng/datepicker';
import { IInputType } from '../../models/common.model';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-input',
  imports: [InputTextModule, FloatLabelModule, ReactiveFormsModule, PasswordModule, CheckboxModule, InputNumberModule, InputOtpModule, DatePickerModule, TextareaModule],
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss'
})
export class InputComponent {
  @Input({ required: true }) controlName!: FormControl;
  @Input({ required: true }) label!: string;
  @Input({ required: true }) type!: IInputType;
  @Input({ required: true }) name!: string;
  @Input() max!: number | null;
  @Input() maxLength: number = 0;
  @Input() minLength: number = 0;
  @Input() min!: number | null;
  @Input() minDate!: Date;
  @Input() maxDate!: Date;
  @Input() OTPLength: number = 6;
  @Input() row: number = 3;
  @Input() column: number = 30;
  @Input() passwordMeter: boolean = false;
  @Input() styleClass: string = '';
  @Input() bodyClass: string = '';
  @Input() showButtonBar: boolean = true;
  @Input() readonlyInput: boolean = false;
  @Input() showClear: boolean = false;
  @Input() placeHolder: string = '';

  @Output() onValueChange: EventEmitter<any> = new EventEmitter<any>();
  @Output() onValueInput: EventEmitter<any> = new EventEmitter<any>();
  @Output() onValueClear: EventEmitter<any> = new EventEmitter<any>();

  onChange(event: any) {
    this.onValueChange.emit(event);
  }

  onInputClick(event: any) {
    this.onValueInput.emit(event);
  }

  onClearClick(event: any) {
    this.onValueClear.emit(event);
  }
  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }
}

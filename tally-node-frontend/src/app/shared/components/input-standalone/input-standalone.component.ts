import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IStandAloneInputType } from '../../models/common.model';
import { ReactiveFormsModule } from '@angular/forms';
import { CheckboxChangeEvent, CheckboxModule } from 'primeng/checkbox';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputOtpModule } from 'primeng/inputotp';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';

@Component({
  selector: 'app-input-standalone',
  imports: [InputTextModule, FloatLabelModule, ReactiveFormsModule, PasswordModule, CheckboxModule, InputNumberModule, InputOtpModule, DatePickerModule],
  templateUrl: './input-standalone.component.html',
  styleUrl: './input-standalone.component.scss'
})
export class InputStandaloneComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) type!: IStandAloneInputType;
  @Input({ required: true }) name!: string;
  @Input() styleClass: string = '';
  @Output() events: EventEmitter<CheckboxChangeEvent> = new EventEmitter();
}

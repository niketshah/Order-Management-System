import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ITableInputType } from '../../models/common.model';
import { CheckboxModule } from 'primeng/checkbox';
import { InputNumber, InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-table-input',
  imports: [CheckboxModule, InputNumberModule, InputTextModule, SelectModule, ReactiveFormsModule, DatePickerModule, TextareaModule],
  templateUrl: './table-input.component.html',
  styleUrl: './table-input.component.scss'
})
export class TableInputComponent {
  @Input({ required: true }) controlName!: FormControl;
  @Input({ required: true }) type!: ITableInputType;
  @Input() styleClass: string = '';
  @Input() key: string = '';
  @Input() valueKey: string = '';
  @Input() max!: number | null;
  @Input() min!: number | null;
  @Input() maxLength!: number | null;
  @Input() minLength!: number | null;
  @Input() options: any[] = [];
  @Input({ required: true }) label!: string;
  @Input() showCheckboxLabel: boolean = false;
  @Input() row: number = 3;
  @Input() column: number = 30;
  @Input() placeHolder: string = '';
  @Input() autoResize: boolean = true;

  @Output() onValueChange: EventEmitter<any> = new EventEmitter<any>();

  inputId: string = String(Date.now() + Math.floor(Math.random() * 1000));

  onFocus(input: InputNumber) {
    input.input.nativeElement.select();
  }

  onChange(event: any) {
    this.onValueChange.emit(event);
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }
}

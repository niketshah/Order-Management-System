import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { IButtonTypeModel } from '../../models/common.model';

@Component({
  selector: 'app-button-tabs',
  imports: [],
  templateUrl: './button-tabs.component.html',
  styleUrl: './button-tabs.component.scss'
})
export class ButtonTabsComponent {
  @Input() control!: FormControl;
  @Input() options!: IButtonTypeModel[];
  @Input() styleClass: string = '';
  @Output() change = new EventEmitter<number>();

  isDisabled: boolean = false;
  selectOption(value: number): void {
    if (this.control.value !== value) {
      this.control.setValue(value);
      this.change.emit(value);
    }
  }

  getActiveIndex(): number {
    if (this.control.disabled) {
      this.isDisabled = true;
    }
    return this.options.findIndex((option) => option.value === this.control.value);
  }

  onTabClick(selectedValue: number) {
    this.control.setValue(selectedValue); // Update the form control
    this.change.emit(selectedValue); // Emit to parent
  }
}

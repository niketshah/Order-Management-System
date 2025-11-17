import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UtilityService } from '../../../services/utility.service';
import { TooltipModule } from 'primeng/tooltip';
@Component({
  selector: 'app-common-dropdown',
  imports: [CommonModule, DropdownModule, FormsModule, ReactiveFormsModule, TooltipModule],
  templateUrl: './common-dropdown.component.html'
})
export class CommonDropdownComponent {
  selectedValue: any;
  customId: string = 'common_dropdown_' + Date.now();
  @Input() controlName!: FormControl;
  @Input() ngModelVar: any;
  @Input() optionData!: any[];
  @Input() optionDataLimit: number = 2000;
  @Input() isDisabled!: boolean;
  @Input() isRequired!: boolean;
  @Input() optionLabel!: string;
  @Input() filterBy: string = '';
  @Input() name!: string;
  @Input() style!: Object;
  @Input() placeholder: string = 'select here';
  @Input() virtualScroll: boolean = true;
  @Input() virtualScrollItemSize: number = 38;
  @Input() isTableField: boolean = false;
  @Input() isShowAddBtn!: boolean;
  @Input() showClear: boolean = true;
  @Input() dataKey!: string;
  @Input() isEnableSorting: boolean = true;

  @Output() onValueChange: EventEmitter<any> = new EventEmitter<any>();
  @Output() onAddBtnClick: EventEmitter<void> = new EventEmitter<void>();

  utilityService = inject(UtilityService);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['optionData']) {
      this.sortOptions();
    }
  }

  ngOnInit(): void {}

  // sortOptions() {
  //     if (this.optionData?.length && this.optionLabel && this.isEnableSorting) {
  //         this.optionData = this.utilityService.sortDropdown(this.optionDataLimit ? this.optionData.slice(0, this.optionDataLimit) : this.optionData, this.optionLabel);
  //     }
  // }
  sortOptions() {
    if (this.optionData?.length && this.optionLabel && this.isEnableSorting) {
      this.optionData = this.utilityService.sortDropdown(this.optionDataLimit ? this.optionData.slice(0, this.optionDataLimit) : this.optionData, this.optionLabel);
    }
  }

  onDropDownChange(event: any) {
    this.onValueChange.emit(event); // Emit full event, not just `event.value`
  }

  onChange = (theDate: Date) => {};

  onTouched = () => {};

  get value(): any {
    return this.selectedValue;
  }

  // Allows Angular to update the model.
  // Update the model and changes needed for the view here.
  writeValue(theDate: any): void {
    this.selectedValue = theDate;
    this.onChange(this.selectedValue);
  }

  // Allows Angular to register a function to call when the model changes.
  // Save the function as a property to call later here.
  registerOnChange(fn: (theDate: any) => void): void {
    this.onChange = fn;
  }

  // Allows Angular to register a function to call when the input has been touched.
  // Save the function as a property to call later here.
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // Allows Angular to disable the input.
  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  onModelChange(): void {
    this.onChange(this.selectedValue);
  }

  addBtnClick() {
    this.onAddBtnClick.emit();
  }

  ngOnDestroy(): void {}
}

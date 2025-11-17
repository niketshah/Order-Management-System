import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { SelectChangeEvent, SelectModule } from 'primeng/select';
import { MultiSelectChangeEvent, MultiSelectModule } from 'primeng/multiselect';
import { StatusComponent } from '../status/status.component';

@Component({
  selector: 'app-input-select',
  imports: [FloatLabelModule, SelectModule, ReactiveFormsModule, MultiSelectModule, StatusComponent],
  templateUrl: './input-select.component.html',
  styleUrl: './input-select.component.scss'
})
export class InputSelectComponent {
  @Input({ required: true }) controlName!: FormControl;
  @Input({ required: true }) options: any[] = [];
  @Input({ required: true }) key: string = '';
  @Input({ required: true }) valueKey: string = '';
  @Input({ required: true }) label!: string;
  @Input({ required: true }) name!: string;
  @Input() selectionLimit: number | null = null;
  @Input() selectAll: boolean = true;
  @Input() styleClass: string = '';
  @Input() type: string = 'select';
  @Input() virtualScroll: boolean = true;
  @Input() virtualScrollItemSize: number = 38;
  @Input() showFilter: boolean = true;
  @Input() showClear: boolean = true;
  @Input() placeHolder: string = '';

  @Output() onValueChange: EventEmitter<SelectChangeEvent | MultiSelectChangeEvent> = new EventEmitter<SelectChangeEvent | MultiSelectChangeEvent>();
  @Output() onValueClear: EventEmitter<void> = new EventEmitter<void>();

  onDropDownChange(event: SelectChangeEvent | MultiSelectChangeEvent) {
    this.onValueChange.emit(event);
  }

  onClear() {
    this.onValueClear.emit();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options']) {
      this.sortOptions();
    }
  }

  sortDropdown(array: any[], fieldName: string) {
    // Make a shallow copy of the array to avoid mutation of the original array
    return [...array].sort((a, b) => a[fieldName].localeCompare(b[fieldName]));
  }

  sortOptions() {
    if (this.options?.length && this.key) {
      // Use a copy of the array before sorting to avoid mutation of the original
      this.options = this.sortDropdown(this.options, this.key);
    }
  }
}

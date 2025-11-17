import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { SelectChangeEvent, SelectModule } from 'primeng/select';

@Component({
  selector: 'app-ledger-select',
  imports: [FloatLabelModule, SelectModule, ReactiveFormsModule],
  templateUrl: './ledger-select.component.html',
  styleUrl: './ledger-select.component.scss'
})
export class LedgerSelectComponent {
  @Input({ required: true }) ledgerNameControl!: FormControl;
  @Input({ required: true }) ledgerGUIDControl!: FormControl;
  @Input({ required: true }) options: any[] = [];
  @Input({ required: true }) key: string = ''; // ledgerName
  @Input({ required: true }) valueKey: string = ''; // ledgerGUID
  @Input({ required: true }) label!: string;
  @Input({ required: true }) name!: string;
  @Input() styleClass: string = '';
  @Input() floatLabel: boolean = false;
  @Input() virtualScroll: boolean = true;
  @Input() virtualScrollItemSize: number = 38;
  @Input() showFilter: boolean = true;

  @Output() onValueChange: EventEmitter<any> = new EventEmitter<any>();

  onDropDownChange(event: SelectChangeEvent) {
    const value = this.options.filter((value) => value[this.valueKey] === event.value)[0];
    this.ledgerNameControl.patchValue(value?.[this.key] ?? null);
    this.ledgerNameControl.markAsTouched(); // ✅ Mark as touched
    this.ledgerNameControl.markAsDirty(); // ✅ Mark as dirty to trigger validation
    this.ledgerNameControl.updateValueAndValidity(); // ✅ Force validation to run
    this.onValueChange.emit(value);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options']) {
      this.sortOptions();
    }
  }

  // sortDropdown(array: any[], fieldName: string) {
  //   // Make a shallow copy of the array to avoid mutation of the original array
  //   return [...array].sort((a, b) => a[fieldName].localeCompare(b[fieldName]));
  // }
  sortDropdown(array: any[], fieldName: string) {
    return [...array].sort((a, b) => {
      const aValue = a[fieldName] ?? '';
      const bValue = b[fieldName] ?? '';
      return aValue.localeCompare(bValue);
    });
  }

  sortOptions() {
    if (this.options?.length && this.key) {
      // Use a copy of the array before sorting to avoid mutation of the original
      this.options = this.sortDropdown(this.options, this.key);
    }
  }
}

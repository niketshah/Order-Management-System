import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { SelectModule, SelectChangeEvent } from 'primeng/select';
import { EButtonType } from '../../models/button.model';
import { ButtonComponent } from '../button/button.component';
import { AddLedgerComponent } from '../../../accomation/components/common/add-ledger/add-ledger.component';
import { IMasterLedgerItemData } from '../../models/ledger.model';

@Component({
  selector: 'app-ledger-master-select',
  imports: [FloatLabelModule, SelectModule, ReactiveFormsModule, ButtonComponent, AddLedgerComponent],
  templateUrl: './ledger-master-select.component.html',
  styleUrl: './ledger-master-select.component.scss'
})
export class LedgerMasterSelectComponent {
  @Input({ required: true }) ledgerNameControl!: FormControl;
  @Input({ required: true }) ledgerGUIDControl!: FormControl;
  @Input({ required: true }) options: any[] = [];
  @Input({ required: true }) key: string = ''; // ledgerName
  @Input({ required: true }) valueKey: string = ''; // ledgerGUID
  @Input({ required: true }) label!: string;
  @Input({ required: true }) name!: string;
  @Input() itemData!: IMasterLedgerItemData | null;
  @Input() styleClass: string = '';
  @Input() floatLabel: boolean = false;
  @Input() virtualScroll: boolean = true;
  @Input() virtualScrollItemSize: number = 38;
  @Input() showFilter: boolean = true;

  @Output() onValueChange: EventEmitter<any> = new EventEmitter<any>();
  @Output() ledgerCreateEvent: EventEmitter<any> = new EventEmitter<any>();

  buttonType = EButtonType;
  showLedgerMaster: boolean = false;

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

  onClickAddLedger() {
    this.ledgerCreateEvent.emit();
    console.log(this.itemData);
    this.showLedgerMaster = true;
  }

  onCloseLedgerMasterDialog() {
    this.showLedgerMaster = false;
  }
}

import { Component, ElementRef, EventEmitter, forwardRef, inject, Input, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ControlValueAccessor, FormBuilder, FormControl, FormGroup, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { CommonModule, SlicePipe } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IPageChange } from '../../../../shared/models/common.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { FloatLabelModule } from 'primeng/floatlabel';
import { CompanyService } from '../../../services/company.service';
import { ILedger } from '../../../../shared/models/ledger.model';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-input-search',
  imports: [
    CommonModule,
    InputTextModule,
    ButtonModule,
    ReactiveFormsModule,
    FloatLabelModule,
    TableModule,
    DialogModule,
    TooltipModule,
    InputGroupModule,
    ButtonComponent,
    InputGroupAddonModule,
    SlicePipe,
    FormsModule
  ],
  templateUrl: './input-search.component.html',
  styleUrl: './input-search.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputSearchComponent),
      multi: true
    }
  ]
})
export class InputSearchComponent implements ControlValueAccessor, OnDestroy {
  showSearchDialog: boolean = false;
  searchParty!: FormGroup;
  filteredData: any[] = [];
  tableData: any[] = [];
  selectedRow!: null;

  value: string | null = null;
  disabled = false;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};
  private controlSub?: Subscription;

  @Input() labelName!: string;
  @Input() id: string = Date.now().toString();
  @Input() isRequired!: boolean;
  @Input() placeholder: string = 'Type Here';
  @Input() controlName?: FormControl;
  @Input() controlNameKey?: string;

  @Input() type: string = 'text';
  @Input() styleClass!: string;
  @Input() optionData: any[] = [];
  @Input() isShow!: string;
  @Input() isTableField!: boolean;
  @Input() isShowClear: boolean = true;
  @Input() errorMsg!: string;
  @Input() showClear: boolean = true;

  @Output() onOptionSelect: EventEmitter<any> = new EventEmitter();
  @Output() onClearSelect: EventEmitter<void> = new EventEmitter();
  @ViewChild('ledgerNameInput') ledgerNameInput!: ElementRef;

  buttonType = EButtonType;

  defaultLimit: number = 5;
  _fb = inject(FormBuilder);
  _companyService = inject(CompanyService);
  _messageHandlerService = inject(MessageHandlerService);
  appConfig = new AppConfig(this._fb);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['optionData']) {
      this.filteredData = this.optionData ? [...this.optionData] : [];
      this.preparePaginateData();
    }
  }
  getAutoLabel(controlKey?: string): string {
    if (!controlKey) return 'This field';
    const spaced = controlKey.replace(/([a-z])([A-Z])/g, '$1 $2');
    return spaced.charAt(0).toUpperCase() + spaced.slice(1);
  }

  ngOnInit(): void {
    this.searchParty = this._fb.group({
      partyName: [''],
      partyGst: [''],
      itemName: [''],
      tradeNam: ['']
    });
    if (this.controlName) {
      this.value = this.controlName.value;
      this.controlSub = this.controlName.valueChanges?.subscribe((v) => {
        this.value = v;
        this.onChange(v);
      });
    }
  }

  getValidators(field: string) {
    return this.isRequired ? [Validators.required] : [];
  }

  onSearchClick() {
    this.showSearchDialog = true;
  }

  onClearClick() {
    if (this.controlName) {
      this.controlName.setValue(null);
    }
    this.value = null;
    this.onChange(null);
    this.onClearSelect.emit();
    this.resetPagination();
    this.selectedRow = null;
  }

  onKeyup(fieldName: string): void {
    if (this.searchParty.valid) {
      this.onSubmit();
    }
  }
  onDialogShow() {
    this.ledgerNameInput?.nativeElement.focus();
  }

  onSubmit() {
    if (this.searchParty.valid) {
      let { partyName, partyGst, itemName, tradeNam } = this.searchParty.value;

      partyName = partyName?.trim() || '';
      partyGst = partyGst?.trim() || '';
      itemName = itemName?.trim() || '';
      tradeNam = tradeNam?.trim() || '';

      if (!partyName && !partyGst && !itemName && !tradeNam) {
        this.resetPagination();
        return;
      }
      this.appConfig.filterPage.page = 1;
      this.filteredData = this.optionData?.filter((e) => {
        if (this.isShow === 'basicDetails') {
          const partyLedger = e.ledger.toLowerCase() || '';
          const gstin = e.gstin?.toLowerCase() || '';
          return partyName && partyGst
            ? partyLedger.includes(partyName.toLowerCase()) && gstin.includes(partyGst.toLowerCase())
            : partyName
              ? partyLedger.includes(partyName.toLowerCase())
              : gstin.includes(partyGst.toLowerCase());
        } else if (this.isShow === 'itemDetails') {
          return itemName ? e.stockItem?.toLowerCase()?.includes(itemName.toLowerCase()) : false;
        } else if (this.isShow === 'transporterDetails') {
          const tradeNam = e.tradeNam?.toLowerCase() || '';
          const gstin = e.gstin?.toLowerCase() || '';
          return tradeNam && partyGst
            ? tradeNam.includes(tradeNam.toLowerCase()) && gstin.includes(partyGst.toLowerCase())
            : tradeNam
              ? tradeNam.includes(tradeNam.toLowerCase())
              : partyGst
                ? gstin.includes(partyGst.toLowerCase())
                : true;
        } else if (this.isShow === 'ledgerDetails') {
          return partyName ? e.ledger?.toLowerCase()?.includes(partyName.toLowerCase()) || e.mailingName?.toLowerCase()?.includes(partyName.toLowerCase()) : false;
        }

        return false;
      });

      this.preparePaginateData();
    }
  }

  getGSTDetails() {
    if (this.searchParty) {
      const gstNumber = this.searchParty.get('partyGst')?.value;

      if (!gstNumber) {
        this._messageHandlerService.handleError({ error: { message: 'Please select or enter the GST number.' } });
        return;
      }

      this.filteredData = this.findInACMaster(gstNumber);
      if (this.filteredData?.length) {
        this.isShow === 'basicDetails';
        this.preparePaginateData();
        return;
      }

      this._companyService.fetchGstDetails(gstNumber).subscribe({
        next: (response: any) => {
          let data = response.data.result;

          let address = data?.pradr?.addr || {};
          if (data) {
            const selectedData = {
              ledger: data.lgnm,
              mailingName: data.lgnm,
              gstin: data.gstin,
              pan: this.fetchPan(data.gstin),
              addrs1: address.bnm,
              addrs2: address.st,
              addrs3: address.loc,
              pin: address.pncd,
              gststate: this.fetchState(data.gstin),
              tradeNam: data.tradeNam || data.lgnm
            };
            this.filteredData = [selectedData];
            this.preparePaginateData();
          }
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    }
  }
  onSelectionChange(event: any) {
    this.selectedRow = event;
    this.showSearchDialog = false;
    if (this.controlName) {
      this.controlName.setValue(this.selectedRow);
    } else {
      this.value = this.selectedRow;
      this.onChange(this.selectedRow);
    }
    this.onOptionSelect.emit(this.selectedRow);
    this.searchParty.reset();
  }

  fetchPan(data: string) {
    return data.slice(2, 12);
  }

  fetchState(data: string) {
    return data.slice(0, 2);
  }

  findInACMaster(gstNumber: string) {
    return this.optionData?.filter((entry) => entry.gstin === gstNumber);
  }

  onClearSearch() {
    this.searchParty.reset();
    this.resetPagination();
  }

  resetPagination() {
    this.filteredData = Array.isArray(this.optionData) ? [...this.optionData] : [];
    this.appConfig.filterPage.page = 1;
    this.preparePaginateData();
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.preparePaginateData();
  }

  preparePaginateData() {
    this.appConfig.filterPage.totalRecords = this.filteredData?.length;
    const start = this.appConfig.filterPage.limit * (this.appConfig.filterPage.page - 1);
    const end = start + this.appConfig.filterPage.limit > this.filteredData?.length ? this.filteredData?.length : start + this.appConfig.filterPage.limit;
    this.tableData = this.filteredData?.slice(start, end);
  }

  writeValue(obj: any): void {
    this.value = obj;
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this.controlName) {
      if (isDisabled) this.controlName.disable({ emitEvent: false });
      else this.controlName.enable({ emitEvent: false });
    }
  }

  onInternalChange(v: any) {
    this.value = v;
    if (this.controlName && this.controlName.value !== v) {
      this.controlName.setValue(v);
    }
    this.onChange(v);
  }

  ngOnDestroy(): void {
    this.controlSub?.unsubscribe();
  }
}

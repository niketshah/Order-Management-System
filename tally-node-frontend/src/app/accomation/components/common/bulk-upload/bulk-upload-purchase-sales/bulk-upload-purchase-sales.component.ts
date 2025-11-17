import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { StepperModule } from 'primeng/stepper';
import { FileSelectEvent, FileUploadModule } from 'primeng/fileupload';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EInvoiceType, EModuleType, IBulkUploadColumns, IBulkUploadColumnsForm, IBulkUploadForm } from '../../../../../shared/models/bulkUpload.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import * as XLSX from 'xlsx';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { TableModule } from 'primeng/table';
import { BulkUploadService } from '../../../../services/bulk-upload.service';
import { BulkUploadMapperService } from '../../../../services/bulk-upload-mapper.service';
import { Subject, takeUntil } from 'rxjs';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { EInvoiceModuleType } from '../../../../../shared/models/invoice.model';

@Component({
  selector: 'app-bulk-upload-purchase-sales',
  imports: [DialogModule, FileUploadModule, ButtonComponent, StepperModule, CommonModule, InputSelectComponent, TableModule],
  templateUrl: './bulk-upload-purchase-sales.component.html',
  styleUrl: './bulk-upload-purchase-sales.component.scss'
})
export class BulkUploadPurchaseSalesComponent {
  @Input() uploadInvoiceFlag: boolean = false;
  @Input({ required: true }) moduleType!: EModuleType;
  @Output() onCloseEvent: EventEmitter<boolean> = new EventEmitter();
  _fb = inject(FormBuilder);
  _destroy$ = new Subject<void>();
  _messageHandlerService = inject(MessageHandlerService);
  _bulkUploadService = inject(BulkUploadService);
  _loaderService = inject(LoaderService);
  _localStorageService = inject(LocalStorageService);
  isSapOrganization = !!this._localStorageService.isSapOrganization();
  _bulkUploadMapperService = inject(BulkUploadMapperService);
  buttonType = EButtonType;
  invoiceTypes = EInvoiceType;
  activeStep = 1;
  columnHeaders: { columnName: string }[] = [];
  columnKeys: (keyof IBulkUploadColumnsForm)[] = [];
  jsonSample: Record<string, string | number>[] = [];
  preview: Record<string, string | number>[] = [];
  invoiceOptions = [
    {
      id: EInvoiceType.WITHOUT_ITEM,
      name: 'Without Item'
    },
    {
      id: EInvoiceType.WITH_ITEM,
      name: 'With Item'
    },
    {
      id: EInvoiceType.JOURNAL,
      name: 'Journal'
    }
  ];

  //
  ngOnChanges(changes: SimpleChanges) {
    if (changes['moduleType'].firstChange) {
      this.bulkUploadForm.controls.module.setValue(this.moduleType);
    }
  }

  bulkUploadForm: FormGroup<IBulkUploadForm> = this._fb.group<IBulkUploadForm>({
    file: this._fb.control(null, Validators.required),
    invoiceType: this._fb.control({ value: this.isSapOrganization ? EInvoiceType.WITH_ITEM : EInvoiceType.WITHOUT_ITEM, disabled: this.isSapOrganization }, Validators.required),
    module: this._fb.control(this.moduleType, Validators.required),
    headers: this._fb.control([], Validators.required)
  });

  columnMapperForm: FormGroup<IBulkUploadColumnsForm> = this._fb.group<IBulkUploadColumnsForm>({
    id: this._fb.control(null),
    // Invoice fields
    billToName: this._fb.control(null),
    partyGSTIN: this._fb.control(null),
    partyContact: this._fb.control(null),
    partyEmail: this._fb.control(null),
    partyPAN: this._fb.control(null),
    partyAddress1: this._fb.control(null),
    partyCity: this._fb.control(null),
    partyState: this._fb.control(null),
    partyPincode: this._fb.control(null),
    // Invoice fields
    invoiceDate: this._fb.control(null, Validators.required),
    invoiceNumber: this._fb.control(null, Validators.required),
    partyName: this._fb.control(null, Validators.required),
    consigneeName: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    branchName: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    GSTIN: this._fb.control(null),
    itemName: this._fb.control(null),
    hsnCode: this._fb.control(null),
    rate: this._fb.control(null),
    quantity: this._fb.control(null),
    discount: this._fb.control(null),
    freightDiscount: this._fb.control(null),
    launchDiscount: this._fb.control(null),
    amount: this._fb.control(null, Validators.required),
    CGSTRate: this._fb.control(null),
    CGSTAmount: this._fb.control(null),
    SGSTRate: this._fb.control(null),
    SGSTAmount: this._fb.control(null),
    IGSTRate: this._fb.control(null),
    IGSTAmount: this._fb.control(null),
    dispatchDocNo: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    dispatchThru: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    dispatchRH: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    destinationRH: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    transporterName: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    vehicleNumber: this._fb.control(null, this.isSapOrganization ? Validators.required : null),
    total: this._fb.control(null)
  });

  ngOnInit() {
    // Subscribe to invoiceType changes and clean up on destroy
    this.bulkUploadForm.controls.invoiceType.valueChanges.pipe(takeUntil(this._destroy$)).subscribe((value) => {
      if (value === EInvoiceType.WITH_ITEM) {
        this.columnMapperForm.controls.rate.addValidators(Validators.required);
        this.columnMapperForm.controls.quantity.addValidators(Validators.required);
      } else {
        this.columnMapperForm.controls.rate.removeValidators(Validators.required);
        this.columnMapperForm.controls.quantity.removeValidators(Validators.required);
      }
    });
    this.checkInvoiceModule();
  }
  checkInvoiceModule() {
    if (this.moduleType === EModuleType.INVOICE) {
      this.columnMapperForm.controls.invoiceDate.removeValidators(Validators.required);
      this.columnMapperForm.controls.invoiceNumber.removeValidators(Validators.required);
      this.columnMapperForm.controls.partyName.removeValidators(Validators.required);
    }
  }

  choose(callback: () => void) {
    callback();
  }

  onSelectedFiles(event: FileSelectEvent) {
    const files = event.currentFiles;
    if (files.length) {
      this.processFile(files[0]);
    }
  }

  truncateFileName(name: string): string {
    if (name.length > 50) {
      const extension = name.split('.').pop() ?? '';
      const truncatedName = name.slice(0, 50 - extension.length - 1);
      return `${truncatedName}...${extension}`;
    } else {
      return name;
    }
  }

  async processFile(file: File) {
    this.columnMapperForm.reset();
    const isValid = this.validateFile(file);
    if (!isValid) return;
    this.patchFormValue({ file });
    const { headers, jsonSample } = await this.processHeader(file);
    const isHeaderValid = this.validateHeaders(headers);
    this.jsonSample = jsonSample;
    if (!isHeaderValid) return;
    this.patchFormValue({ headers: headers });
    this.columnHeaders = headers.map((item) => ({ columnName: item }));
    let { data: mappedHeaders } = await this._bulkUploadService.getMappedHeaderPromise(headers, this.moduleType);
    if (mappedHeaders == null) {
      mappedHeaders = this._bulkUploadMapperService.getMappedHeaderFields(headers);
    }
    this.moveToNextStep(mappedHeaders);
  }

  moveToNextStep(headers: Partial<Record<keyof IBulkUploadColumns, string>>) {
    if (!this.isSapOrganization) {
      if (headers.rate && headers.quantity) {
        this.patchFormValue({ invoiceType: EInvoiceType.WITH_ITEM });
      } else {
        this.patchFormValue({ invoiceType: EInvoiceType.WITHOUT_ITEM });
      }
    }
    this.columnMapperForm.patchValue(headers);
    this.onStepTwoSubmit();
  }

  validateHeaders(headers: string[]): boolean {
    if (!headers.length) {
      this._messageHandlerService.handleError({ error: { message: 'No headers Found' } });
      return false;
    }
    if (headers.length < 4) {
      this._messageHandlerService.handleError({ error: { message: 'Number of headers are not Sufficient' } });
      return false;
    }

    return true;
  }

  processHeader(file: File): Promise<{ headers: string[]; jsonSample: Record<string, string | number>[] }> {
    return new Promise((resolve) => {
      this._loaderService.show();

      const worker = new Worker(new URL('../file-processing.worker', import.meta.url), { type: 'module' });

      worker.onmessage = ({ data }) => {
        this._loaderService.hide();
        resolve({ headers: data.headers, jsonSample: data.jsonSample });
        worker.terminate();
      };

      worker.onerror = (err) => {
        this._loaderService.hide();
        this._messageHandlerService.handleError({ error: { message: 'Worker failed to process Excel file.' } });
        resolve({ headers: [], jsonSample: [] });
        worker.terminate();
      };

      worker.postMessage({ file });
    });
  }

  patchFormValue(value: Partial<{ file: File; invoiceType: EInvoiceType; headers: string[] }>) {
    this.bulkUploadForm.patchValue(value);
  }

  validateFile(file: File): boolean {
    const allowedExtensions = ['xls', 'xlsx', 'csv'];
    const maxFileSize = 5 * 1024 * 1024; // 5 MB

    if (file.size > maxFileSize) {
      this._messageHandlerService.handleError({ error: { message: 'File size exceeds the maximum limit of 5 MB.' } });
      return false;
    }

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
      this._messageHandlerService.handleError({ error: { message: 'Invalid file type. Only Excel and CSV files are allowed.' } });
      return false;
    }

    return true;
  }

  onClose() {
    this.onCloseEvent.emit();
  }

  onStepOneSubmit() {
    if (this.bulkUploadForm.controls.file.value) {
      this.activeStep = 2;
    } else {
      this._messageHandlerService.handleError({ error: { message: 'Please Select File' } });
    }
  }

  onStepTwoSubmit() {
    if (!this.columnMapperForm.invalid && !this.bulkUploadForm.invalid) {
      this.activeStep = 3;
      this.buildPreviewData();
    } else {
      this.columnMapperForm.markAllAsTouched();
      this.bulkUploadForm.markAllAsTouched();
    }
  }

  getFilteredOptions(key: keyof IBulkUploadColumnsForm) {
    const selected = Object.entries(this.columnMapperForm.value).map(([_, value]) => value);
    return this.columnHeaders.filter(
      (header) => !!header.columnName && header.columnName.trim() !== '' && (!selected.includes(header.columnName) || header.columnName === this.columnMapperForm.value[key])
    );
  }

  buildPreviewData() {
    this.columnKeys = Object.entries(this.columnMapperForm.value)
      .filter(([_, value]) => !!value && _ !== 'id')
      .map(([key]) => key as keyof IBulkUploadColumnsForm);

    const mappings = Object.entries(this.columnMapperForm.value).filter((x) => !!x[1]);
    this.preview = this.jsonSample.map((row) => {
      const mappedRow: Record<string, string | number> = {};
      mappings.forEach(([label, mappedKey]) => {
        mappedRow[label] = mappedKey ? (row[mappedKey] ?? '') : '';
      });
      return mappedRow;
    });
  }

  isCellDateFormatted(cell: XLSX.CellObject): boolean {
    const dateFormats = ['m/d/yy', 'd-mmm-yy', 'yyyy-mm-dd', 'dd/mm/yyyy'];
    return typeof cell.z === 'string' && dateFormats.some((fmt) => typeof cell.z === 'string' && cell.z.toLowerCase().includes(fmt));
  }

  onSave() {
    if (!this.columnMapperForm.invalid && !this.bulkUploadForm.invalid) {
      const payload = this.buildPayload();
      console.log(payload);
      this._bulkUploadService.uploadBulkInvoices(payload).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          this.onClose();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  buildPayload() {
    const { file, invoiceType, module, headers } = this.bulkUploadForm.getRawValue();
    const columnValues = this.columnMapperForm.getRawValue();
    const formData = new FormData();

    formData.append('file', file as File);
    this.appendIfExists(formData, 'invoiceType', invoiceType?.toString());
    this.appendIfExists(formData, 'module', module?.toString());
    this.appendIfExists(formData, 'headers', JSON.stringify(headers));

    Object.entries(columnValues).forEach(([key, value]) => {
      this.appendIfExists(formData, key, value);
    });

    return formData;
  }

  private appendIfExists(formData: FormData, key: string, value: any) {
    if (value) {
      formData.append(key, value);
    }
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }
}

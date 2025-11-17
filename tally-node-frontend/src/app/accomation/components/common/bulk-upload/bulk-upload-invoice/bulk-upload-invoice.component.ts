import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { EModuleType } from '../../../../../shared/models/bulkUpload.model';
import { DialogModule } from 'primeng/dialog';
import { StepperModule } from 'primeng/stepper';
import { FileSelectEvent, FileUploadModule } from 'primeng/fileupload';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { IBulkUploadInvoiceColumns, IBulkUploadInvoiceColumnsForm, IBulkUploadInvoiceForm } from '../../../../../shared/models/bulkUploadInvoice.model';
import { EInvoiceModuleType } from '../../../../../shared/models/invoice.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { LoaderService } from '../../../../../shared/services/loader.service';
import { BulkUploadService } from '../../../../services/bulk-upload.service';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { TableModule } from 'primeng/table';
import { BulkUploadInvoiceMapperService } from '../../../../services/bulk-upload-Invoice-mapper.service';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-bulk-upload-invoice',
  imports: [DialogModule, FileUploadModule, ButtonComponent, StepperModule, CommonModule, InputSelectComponent, TableModule],
  templateUrl: './bulk-upload-invoice.component.html',
  styleUrl: './bulk-upload-invoice.component.scss'
})
export class BulkUploadInvoiceComponent {
  @Input() uploadInvoiceFlag: boolean = false;
  @Input({ required: true }) moduleType!: EModuleType;
  @Output() onCloseEvent: EventEmitter<boolean> = new EventEmitter();
  _fb = inject(FormBuilder);
  _destroy$ = new Subject<void>();
  _loaderService = inject(LoaderService);
  _bulkUploadService = inject(BulkUploadService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _bulkUploadInvoiceMapperService = inject(BulkUploadInvoiceMapperService);
  isSapOrganization = !!this._localStorageService.isSapOrganization();

  activeStep = 1;
  buttonType = EButtonType;
  invoiceTypes = EInvoiceModuleType;
  columnHeaders: { columnName: string }[] = [];
  preview: Record<string, string | number>[] = [];
  jsonSample: Record<string, string | number>[] = [];
  columnKeys: (keyof IBulkUploadInvoiceColumnsForm)[] = [];

  invoiceModuleOptions = [
    { id: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM, name: 'Without and Journal' },
    { id: EInvoiceModuleType.WITH_ITEM, name: 'With Item' }
  ];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['moduleType'].firstChange) {
      this.bulkUploadInvoiceForm.controls.module.setValue(this.moduleType);
    }
  }

  bulkUploadInvoiceForm: FormGroup<IBulkUploadInvoiceForm> = this._fb.group<IBulkUploadInvoiceForm>({
    file: this._fb.control(null, Validators.required),
    invoiceType: this._fb.control(
      { value: this.isSapOrganization ? EInvoiceModuleType.WITH_ITEM : EInvoiceModuleType.WITHOUT_JOURNAL_ITEM, disabled: this.isSapOrganization },
      Validators.required
    ),
    module: this._fb.control(this.moduleType, Validators.required),
    headers: this._fb.control([], Validators.required)
  });

  columnMapperForm: FormGroup<IBulkUploadInvoiceColumnsForm> = this._fb.group<IBulkUploadInvoiceColumnsForm>({
    id: this._fb.control(null),
    srNo: this._fb.control(null, Validators.required),
    invoiceDate: this._fb.control(null, Validators.required),
    partyName: this._fb.control(null, Validators.required),
    GSTIN: this._fb.control(null),
    contact: this._fb.control(null, Validators.required),
    email: this._fb.control(null, Validators.required),
    pan: this._fb.control(null),
    address1: this._fb.control(null, Validators.required),
    address2: this._fb.control(null, Validators.required),
    city: this._fb.control(null, Validators.required),
    state: this._fb.control(null, Validators.required),
    pinCode: this._fb.control(null, Validators.required),
    consigneeName: this._fb.control(null),
    consigneeGSTIN: this._fb.control(null),
    consigneeContact: this._fb.control(null),
    consigneeEmail: this._fb.control(null),
    consigneePan: this._fb.control(null),
    consigneeAddress1: this._fb.control(null),
    consigneeAddress2: this._fb.control(null),
    consigneeCity: this._fb.control(null),
    consigneeState: this._fb.control(null),
    consigneePinCode: this._fb.control(null),
    itemName: this._fb.control(null, Validators.required),
    itemDescription: this._fb.control(null),
    hsnCode: this._fb.control(null),
    unit: this._fb.control(null),
    amount: this._fb.control(null, Validators.required),
    GSTRate: this._fb.control(null),
    CGSTRate: this._fb.control(null),
    CGSTAmount: this._fb.control(null),
    SGSTRate: this._fb.control(null),
    SGSTAmount: this._fb.control(null),
    IGSTRate: this._fb.control(null),
    IGSTAmount: this._fb.control(null),
    total: this._fb.control(null),
    quantity: this._fb.control(null),
    rate: this._fb.control(null),
    discount: this._fb.control(null),
    TCSRate: this._fb.control(null),
    TCSAmount: this._fb.control(null),
    remarks: this._fb.control(null),
    grandTotal: this._fb.control(null)
  });

  ngOnInit() {
    this.bulkUploadInvoiceForm.controls.invoiceType.valueChanges.pipe(takeUntil(this._destroy$)).subscribe((value) => {
      if (value === EInvoiceModuleType.WITH_ITEM) {
        this.columnMapperForm.controls.rate.addValidators(Validators.required);
        this.columnMapperForm.controls.quantity.addValidators(Validators.required);
        this.columnMapperForm.controls.unit.addValidators(Validators.required);
      } else {
        this.columnMapperForm.controls.rate.removeValidators(Validators.required);
        this.columnMapperForm.controls.quantity.removeValidators(Validators.required);
        this.columnMapperForm.controls.unit.removeValidators(Validators.required);
      }
    });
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

  choose(callback: () => void) {
    callback();
  }
  onSelectedFiles(event: FileSelectEvent) {
    const files = event.currentFiles;
    if (files.length) {
      this.processFile(files[0]);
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
      mappedHeaders = this._bulkUploadInvoiceMapperService.getMappedHeaderFields(headers);
    }
    this.moveToNextStep(mappedHeaders);
  }

  patchFormValue(value: Partial<{ file: File; invoiceType: EInvoiceModuleType; headers: string[] }>) {
    this.bulkUploadInvoiceForm.patchValue(value);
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
  onStepOneSubmit() {
    if (this.bulkUploadInvoiceForm.controls.file.value) {
      this.activeStep = 2;
    } else {
      this._messageHandlerService.handleError({ error: { message: 'Please Select File' } });
    }
  }

  moveToNextStep(headers: Partial<Record<keyof IBulkUploadInvoiceColumns, string>>) {
    if (!this.isSapOrganization) {
      if (headers.rate && headers.quantity) {
        this.patchFormValue({ invoiceType: EInvoiceModuleType.WITH_ITEM });
      } else {
        this.patchFormValue({ invoiceType: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM });
      }
    }
    this.columnMapperForm.patchValue(headers);
    this.onStepTwoSubmit();
  }

  onStepTwoSubmit() {
    console.log('hiiii', this.columnMapperForm);
    if (!this.columnMapperForm.invalid && !this.bulkUploadInvoiceForm.invalid) {
      this.activeStep = 3;
      this.buildPreviewData();
    } else {
      this.columnMapperForm.markAllAsTouched();
      this.bulkUploadInvoiceForm.markAllAsTouched();
    }
  }
  buildPreviewData() {
    this.columnKeys = Object.entries(this.columnMapperForm.value)
      .filter(([_, value]) => !!value && _ !== 'id')
      .map(([key]) => key as keyof IBulkUploadInvoiceColumnsForm);

    const mappings = Object.entries(this.columnMapperForm.value).filter((x) => !!x[1]);
    this.preview = this.jsonSample.map((row) => {
      const mappedRow: Record<string, string | number> = {};
      mappings.forEach(([label, mappedKey]) => {
        mappedRow[label] = mappedKey ? (row[mappedKey] ?? '') : '';
      });
      return mappedRow;
    });
  }

  getFilteredOptions(key: keyof IBulkUploadInvoiceColumnsForm) {
    const selected = Object.entries(this.columnMapperForm.value).map(([_, value]) => value);
    return this.columnHeaders.filter(
      (header) => !!header.columnName && header.columnName.trim() !== '' && (!selected.includes(header.columnName) || header.columnName === this.columnMapperForm.value[key])
    );
  }
  onSave() {
    console.log('hit');
    if (!this.columnMapperForm.invalid && !this.bulkUploadInvoiceForm.invalid) {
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
    const { file, invoiceType, module, headers } = this.bulkUploadInvoiceForm.getRawValue();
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

  onClose() {
    this.onCloseEvent.emit();
  }
  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }
}

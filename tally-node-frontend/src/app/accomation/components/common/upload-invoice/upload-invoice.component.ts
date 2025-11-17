import { Component, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { ExpenseService, FileDetail, fileType, invoiceType, pageType } from '../../../services/expense.service';
import { GlobalWorkerOptions, PDFDocumentProxy, getDocument } from 'pdfjs-dist';
import { TooltipModule } from 'primeng/tooltip';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormControl, FormsModule } from '@angular/forms';
import { FileSelectEvent, FileUpload, FileUploadModule } from 'primeng/fileupload';
import { CommonModule } from '@angular/common';
import { InputNumberModule } from 'primeng/inputnumber';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SalesService } from '../../../services/sales.service';
import { Store } from '@ngrx/store';
import { selectCredits } from '../../../../state/common-storage/common.selector';
import { loadCredits } from '../../../../state/common-storage/common.action';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { FirebaseUtilityService } from '../../../../shared/utilities/firebase.utility.service';
import { EFirebaseAnalyticEvent } from '../../../../shared/models/firebase.model';
import { OrganizationInvoiceUploadService } from '../../../services/organization-invoice-upload.service';
import { ExpenseApprovalService } from '../../../services/expense-approval.service';
import { CategoryService } from '../../../services/category.service';
import { ICategory } from '../../../../shared/models/category.model';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';

@Component({
  selector: 'app-upload-invoice',
  imports: [DialogModule, TooltipModule, FormsModule, FileUploadModule, CommonModule, InputNumberModule, RadioButtonModule, ButtonComponent, InputSelectComponent],
  templateUrl: './upload-invoice.component.html',
  styleUrl: './upload-invoice.component.scss'
})
export class UploadInvoiceComponent {
  @Output() submit: EventEmitter<boolean> = new EventEmitter();
  @Input() uploadInvoiceFlag: boolean = false;
  @Input({ required: true }) invoice!: 'expense' | 'sale' | 'dashboard' | 'expense-approval';
  @ViewChild('fileUpload') public fileUploadControl!: FileUpload;
  previewType: 'pdf' | 'image' | null = null;
  filetype = fileType;
  pageType = pageType;
  invoiceType = invoiceType;
  files: FileDetail[] = [];
  previewDisplay: boolean = false;
  companyCreditBalance: number = 0;
  _messageService = inject(MessageService);
  _expenseService = inject(ExpenseService);
  _salesService = inject(SalesService);
  _organizationInvoiceUploadService = inject(OrganizationInvoiceUploadService);
  _expenseApprovalService = inject(ExpenseApprovalService);
  _sanitizer = inject(DomSanitizer);
  _store = inject(Store);
  _firebaseUtilityService = inject(FirebaseUtilityService);
  _categoryServices = inject(CategoryService);
  pdfUrl: SafeResourceUrl = '';
  imageUrl: string = '';
  previewImage: string | null = null;
  buttonType = EButtonType;
  categories: ICategory[] = [];
  selectedCategory: FormControl = new FormControl<number | null>(null);
  ngOnInit() {
    this.getBalanceData();
    this.loadMaster();
  }

  choose(event: Event, callback: any) {
    callback();
  }

  loadMaster() {
    if (this.invoice === 'expense-approval') {
      this._categoryServices.getMasterCategories().subscribe({
        next: ({ data }) => {
          this.categories = data;
        }
      });
    }
  }

  getBalanceData() {
    this._store.select(selectCredits).subscribe((res) => {
      this.companyCreditBalance = res;
    });
  }
  private handleError(error: any, defaultMessage: string) {
    const errorMessage = error.error?.message || defaultMessage;
    this._messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }

  onClose() {
    const isFileUploaded = !!this.files.length;
    this.files = [];
    this.previewImage = null;
    this.uploadInvoiceFlag = false;

    this.submit.emit(isFileUploaded);
  }

  onPreview(file: any) {
    if (file.type.startsWith('application/pdf')) {
      this.previewType = 'pdf';
      this.pdfUrl = this._sanitizer.bypassSecurityTrustResourceUrl(URL.createObjectURL(file.file));
    } else if (file.thumbnail) {
      this.previewType = 'image';
      this.imageUrl = file.thumbnail;
    }

    this.previewDisplay = true;
  }

  onFileSelect(event: FileSelectEvent) {
    const files = event.files;
    if (files) {
      const selectedFiles = files;
      this.processFiles(selectedFiles);
    }
  }

  async processFiles(files: File[]) {
    const fileArray = Array.from(files); // Convert FileList to Array
    for (const file of fileArray) {
      if (fileArray.length > 10) {
        this.handleError('More than 10 files', `You cannot add more than 10 files.`);
        break;
      }
      if (file.size > 10 * 1024 * 1024) {
        // 10 MB limit
        this.handleError('File size exceeds', `File size exceeds 10 MB: ${file.name}. Please upload a smaller file. `);
        if (this.files.length <= 1) {
          this.fileUploadControl.clear();
        }
        continue; // Skip this file
      }
      if (this.isValidFileType(file)) {
        await this.processFile(file);
      } else {
        this.handleError('Invalid file type', `Invalid file type: ${file.name}. Only images and PDFs are allowed.`);
      }
    }
  }

  isValidFileType(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    return validTypes.includes(file.type);
  }

  async processFile(file: File) {
    const formData = new FormData();
    if (this.invoice === 'expense-approval') {
      formData.append('categoryId', this.selectedCategory.value?.toString() ?? '');
    }
    if (file.type.startsWith('application/pdf')) {
      const pageCount = await this.getPdfPageCount(file);
      this.files.push({
        name: file.name,
        size: file.size,
        type: file.type,
        pageCount: pageCount,
        showRadioButtons: pageCount > 1,
        invoiceType: invoiceType.MULTIPLE_INVOICE,
        fromPage: 1,
        toPage: pageCount,
        file: file,
        uploaded: false
      });

      if (pageCount <= 1) {
        formData.append('file', file);
        formData.append('fileType', this.filetype.PDF);
        formData.append('pageType', this.pageType.SINGLE_PAGE);
        formData.append('invoiceType', this.invoiceType.SINGLE_INVOICE);
        formData.append('pageCount', pageCount.toString());
        formData.append('fromPage', '1');
        formData.append('toPage', pageCount.toString());

        this.onUpload(formData, file.name);
      }
    } else {
      // For images, generate thumbnail
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          this.files.push({
            name: file.name,
            size: file.size,
            type: file.type,
            thumbnail: reader.result as string,
            file: file,
            pageCount: 1,
            uploaded: false
          });
        };
        reader.readAsDataURL(file);
      }

      formData.append('file', file);
      formData.append('fileType', this.filetype.IMAGE);
      formData.append('pageType', this.pageType.SINGLE_PAGE);
      formData.append('invoiceType', this.invoiceType.SINGLE_INVOICE);
      formData.append('pageCount', '1');
      formData.append('fromPage', '1');
      formData.append('toPage', '1');

      this.onUpload(formData, file.name);
    }

    this.sortFiles();

    if (this.companyCreditBalance === 0) {
      this.handleError('Error', `You do not have sufficient credit balance to upload invoice.`);
    }
  }

  sortFiles() {
    this.files.sort((a, b) => {
      if (a.uploaded === b.uploaded) {
        return 0;
      }
      return a.uploaded ? 1 : -1;
    });
  }

  onUpload(file: FormData, filename: string) {
    if (this.invoice === 'expense') {
      this._expenseService.uploadInvoice(file).subscribe({
        next: (response: any) => {
          const fileToUpdate = this.files.find((element) => element.name === filename);
          if (fileToUpdate) {
            fileToUpdate.uploaded = true;
          }
          this.sortFiles();
          this._store.dispatch(loadCredits());
          if (this.files.every((file) => file.uploaded)) {
            this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.EXPENSE_FILE_UPLOAD, { noOfFile: this.files.length });
            this.uploadInvoiceFlag = false;
          }
        },
        error: (error: any) => this.handleError(error, 'Something Went Wrong. Please contact your administrator')
      });
    } else if (this.invoice === 'sale') {
      this._salesService.uploadInvoice(file).subscribe({
        next: (response: any) => {
          const fileToUpdate = this.files.find((element) => element.name === filename);
          if (fileToUpdate) {
            fileToUpdate.uploaded = true;
          }
          this.sortFiles();
          this._store.dispatch(loadCredits());
          if (this.files.every((file) => file.uploaded)) {
            this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.SALE_FILE_UPLOAD, { noOfFile: this.files.length });
            this.uploadInvoiceFlag = false;
          }
        },
        error: (error: any) => this.handleError(error, 'Something Went Wrong. Please contact your administrator')
      });
    } else if (this.invoice === 'dashboard') {
      this._organizationInvoiceUploadService.uploadInvoice(file).subscribe({
        next: (response: any) => {
          const fileToUpdate = this.files.find((element) => element.name === filename);
          if (fileToUpdate) {
            fileToUpdate.uploaded = true;
          }
          this.sortFiles();
          this._store.dispatch(loadCredits());
          if (this.files.every((file) => file.uploaded)) {
            this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.DASHBOARD_INVOICE_UPLOAD, { noOfFile: this.files.length });
            this.uploadInvoiceFlag = false;
          }
        },
        error: (error: any) => this.handleError(error, 'Something Went Wrong. Please contact your administrator')
      });
    } else if (this.invoice === 'expense-approval') {
      this._expenseApprovalService.uploadInvoice(file).subscribe({
        next: (response: any) => {
          const fileToUpdate = this.files.find((element) => element.name === filename);
          if (fileToUpdate) {
            fileToUpdate.uploaded = true;
          }
          this.sortFiles();
          this._store.dispatch(loadCredits());
          if (this.files.every((file) => file.uploaded)) {
            this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.DASHBOARD_INVOICE_UPLOAD, { noOfFile: this.files.length });
            this.uploadInvoiceFlag = false;
          }
        },
        error: (error: any) => this.handleError(error, 'Something Went Wrong. Please contact your administrator')
      });
    }
  }

  async getPdfPageCount(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e: any) => {
        try {
          // Ensure the worker is set
          GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';
          const loadingTask = getDocument({
            data: new Uint8Array(e.target.result)
          });
          const pdf: PDFDocumentProxy = await loadingTask.promise;
          resolve(pdf.numPages);
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }

  async onPdfUpload(file: FileDetail) {
    if (!file.invoiceType) {
      alert(`Please select an option for ${file.name} before uploading.`);
      return;
    }

    this.files.forEach((element) => {
      if (element.name === file.name) {
        const formData = new FormData();
        formData.append('file', file.file);
        formData.append('fileType', this.filetype.PDF);
        formData.append('pageType', this.pageType.MULTI_PAGE);
        formData.append('invoiceType', file.invoiceType ?? this.invoiceType.MULTIPLE_INVOICE);
        formData.append('pageCount', element?.pageCount?.toString() ?? '');
        formData.append('fromPage', element?.fromPage?.toString() ?? '');
        formData.append('toPage', element?.toPage?.toString() ?? '');
        if (this.invoice === 'expense-approval') {
          formData.append('categoryId', this.selectedCategory.value?.toString() ?? '');
        }

        const multiPageCount = element?.toPage && element?.fromPage ? element.toPage - element.fromPage + 1 : 0;
        if (!multiPageCount || this.companyCreditBalance < multiPageCount) {
          this.handleError('Error', `You do not have sufficient credit balance to upload invoice.`);
        } else {
          this.onUpload(formData, file.name);
        }
      }
    });
  }

  onCancel(file: FileDetail, clear: () => void) {
    const index = this.files.findIndex((f) => f.name === file.name);

    if (index !== -1) {
      this.files.splice(index, 1);
    }

    if (this.files.length === 0) {
      clear();
    }
  }

  calculateTotalPageCount(): number {
    return this.files.reduce((total, file) => {
      let count: number = 0;
      if (file.fromPage && file.toPage && file.fromPage > file.toPage) {
        return total;
      } else if (file?.fromPage && file.toPage) {
        count = file.toPage - file.fromPage + 1;
      } else {
        count = file?.pageCount ?? 0;
      }
      return total + count;
    }, 0);
  }

  getUploadedFileCount(): number {
    return this.files.filter((file) => file.uploaded).length;
  }

  getRemainingFileCount(): number {
    return this.files.filter((file) => !file.uploaded).length;
  }

  truncateFileName(fileName: string, maxLength: number): string {
    if (fileName.length <= maxLength) {
      return fileName;
    }

    const extension = fileName.split('.').pop() ?? '';
    const truncatedName = fileName.slice(0, maxLength - extension.length - 1);
    return `${truncatedName}...${extension}`;
  }
}

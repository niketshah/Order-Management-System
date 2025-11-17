import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { BankService } from '../../../../services/bank.service';
import { FormBuilder, Validators, ReactiveFormsModule, FormControl, FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { CommonModule } from '@angular/common';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectChangeEvent, SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { FileSelectEvent, FileUploadModule } from 'primeng/fileupload';
import { FloatLabelModule } from 'primeng/floatlabel';
import { TooltipModule } from 'primeng/tooltip';
import { IBankStatementData, IListBankMain, IStatementUploadForm } from '../../../../../shared/models/bank.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { InputNumberModule } from 'primeng/inputnumber';
import { getDocument, GlobalWorkerOptions, PDFDocumentProxy } from 'pdfjs-dist';
import moment from 'moment';
import { EBankStatus, EPageType } from '../../../../../shared/models/common.model';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { FirebaseUtilityService } from '../../../../../shared/utilities/firebase.utility.service';
import { EFirebaseAnalyticEvent } from '../../../../../shared/models/firebase.model';

@Component({
  selector: 'app-upload-statement',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DatePickerModule,
    DialogModule,
    SelectModule,
    InputComponent,
    InputNumberModule,
    FileUploadModule,
    FloatLabelModule,
    TooltipModule,
    ButtonComponent
  ],
  templateUrl: './upload-statement.component.html',
  styleUrl: './upload-statement.component.scss'
})
export class UploadStatementComponent {
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();
  @Input() uploadStatementDialog!: boolean;
  @Input() uploadStatementBankId!: number | null;

  _fb = inject(FormBuilder);
  _bankService = inject(BankService);
  _messageService = inject(MessageService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _firebaseUtilityService = inject(FirebaseUtilityService);

  file: File | null = null;
  bankList: IListBankMain[] = [];
  bankStatementData: IBankStatementData[] = [];

  orgCredit: number | null = null;
  buttonType = EButtonType;
  showPasswordDialog: boolean = false;
  passwordIncorrect: boolean = false;
  existBankStatement: boolean = false;

  uploadBankStatementForm = this._fb.group<IStatementUploadForm>({
    bank: this._fb.control(null, Validators.required),
    dateRange: this._fb.control(null, Validators.required),
    name: this._fb.control(null, Validators.required),
    size: this._fb.control(0, Validators.required),
    type: this._fb.control(null, Validators.required),
    pageCount: this._fb.control(0, Validators.required),
    fromPage: this._fb.control(0, Validators.required),
    toPage: this._fb.control(0, Validators.required),
    file: this._fb.control(null, Validators.required),
    headerPageNo: this._fb.control(0, Validators.required),
    pageType: this._fb.control(null, Validators.required),
    password: this._fb.control(null)
  });

  ngOnInit() {
    this.getBankData();
  }

  getBankData() {
    this._bankService.getBank('').subscribe({
      next: (response: any) => {
        this.bankList = response.data;
        const bankId = this.uploadStatementBankId;
        const bank = this.bankList.find((x) => x.id === bankId);
        this.uploadBankStatementForm.controls.bank.setValue(Number(bank?.id));
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onChangeBank(event: SelectChangeEvent) {
    if (event?.value) {
      this.selectedBankStatementData(event?.value);
    }
  }

  selectedBankStatementData(bankId: number) {
    let body = {
      bankId: bankId ?? null,
      type: EBankStatus.COMPLETED
    };
    this._bankService.getBankUploadHistory(body).subscribe({
      next: (response) => {
        this.bankStatementData = response.data;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onDateSelect(event: SelectChangeEvent) {
    const dateRange = this.uploadBankStatementForm?.controls?.dateRange?.value;

    const fromDate = moment(new Date(dateRange?.[0] ?? ''));
    const toDate = moment(new Date(dateRange?.[1] ?? ''));

    this.bankStatementData.forEach((x) => {
      const bankFromDate = moment(x.fromDate);
      const bankToDate = moment(x.toDate);

      if (
        fromDate.isBetween(bankFromDate, bankToDate, null, '[]') ||
        toDate.isBetween(bankFromDate, bankToDate, null, '[]') ||
        bankFromDate.isBetween(fromDate, toDate, null, '[]') ||
        bankToDate.isBetween(fromDate, toDate, null, '[]') ||
        (fromDate.isSameOrBefore(bankFromDate) && toDate.isSameOrAfter(bankToDate))
      ) {
        this.existBankStatement = true;
      } else {
        this.existBankStatement = false;
      }
    });
  }

  onClose() {
    this.submit.emit(-1);
  }

  onSubmit() {
    const formValue = this.uploadBankStatementForm.getRawValue();
    if (!formValue.file) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly Select File' } });
    }
    const fromPage = Number(formValue.fromPage) || 1;
    const toPage = Number(formValue.toPage) || 1;
    if (toPage - fromPage + 1 > 30) {
      return this._messageHandlerService.handleError({
        error: { message: 'Selected page range should not be more than 30 pages.' }
      });
    }
    if (this.uploadBankStatementForm.valid) {
      const fromDate = new Date(formValue?.dateRange?.[0] ?? '').toISOString();
      const toDate = new Date(formValue?.dateRange?.[1] ?? '').toISOString();
      const formData: FormData = new FormData();
      formData.append('bankId', String(formValue.bank) ?? '0');
      formData.append('companyId', this._localStorageService.getCompanyId()?.toString() ?? '0');
      formData.append('fromDate', moment(fromDate).format('YYYY-MM-DD HH:mm:ss'));
      formData.append('toDate', moment(toDate).format('YYYY-MM-DD HH:mm:ss'));
      formData.append('file', formValue.file);
      formData.append('pageCount', formValue.pageCount?.toString() ?? '0');
      formData.append('fromPage', formValue.fromPage?.toString() ?? '0');
      formData.append('toPage', formValue.toPage?.toString() ?? '0');
      formData.append('headerPageNo', formValue.headerPageNo?.toString() ?? '0');
      formData.append('pageType', formValue.pageType?.toString() ?? '');
      formData.append('filePassword', formValue.password?.toString() ?? '');

      this._bankService.uploadStatement(formData).subscribe({
        next: (response: any) => {
          this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.BANK_FILE_UPLOAD);
          this._messageHandlerService.handleSuccess(response.message);
          setTimeout(() => {
            this.resetForm();
          }, 1000);
          this.submit.emit(-1);
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    } else {
      this.uploadBankStatementForm.markAllAsTouched();
    }
  }

  private resetForm() {
    this.uploadBankStatementForm.reset();
    this.uploadBankStatementForm.markAsPristine();
    this.uploadBankStatementForm.markAsUntouched();
  }

  getUploadStatementForm(controlName: keyof IStatementUploadForm): FormControl {
    return this.uploadBankStatementForm.get(controlName) as FormControl;
  }

  choose(event: any, callback: any) {
    callback();
  }

  onSelectedFiles(event: FileSelectEvent) {
    const files = event.currentFiles;
    this.file = files[0];
    this.processFile();
  }

  uploadEvent(callback: any) {
    callback();
  }

  truncateFileName(name: string): string {
    if (name.length > 20) {
      const extension = name.split('.').pop() ?? '';
      const truncatedName = name.slice(0, 20 - extension.length - 1);
      return `${truncatedName}...${extension}`;
    } else {
      return name;
    }
  }

  async onPasswordSave() {
    this.showPasswordDialog = false;
    await this.processFile();
  }

  async getPdfPageCount(file: File, password: string | undefined = undefined): Promise<{ pageCount: number; file: File }> {
    GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e: any) => {
        try {
          const loadingTask = getDocument({
            data: new Uint8Array(e.target.result),
            password
          });
          const pdf: PDFDocumentProxy = await loadingTask.promise;
          this.passwordIncorrect = false;

          let finalFile = file;
          if (password) {
            const pdfData = await pdf.getData();
            finalFile = new File([pdfData], file.name, { type: file.type });
          }

          resolve({ pageCount: pdf.numPages, file: finalFile });
        } catch (error: any) {
          if (error?.name === 'PasswordException') {
            this.passwordIncorrect = !!password;
            this.showPasswordDialog = true;
            setTimeout(() => reject('Password required'), 200);
          } else {
            reject(error);
          }
        }
      };
      reader.readAsArrayBuffer(file);
    });
  }
  async processFile() {
    if (!this.file) return;
    if (this.file.type.startsWith('application/pdf')) {
      const { pageCount, file } = await this.getPdfPageCount(this.file, this.uploadBankStatementForm.controls.password.value ?? undefined);
      this.uploadBankStatementForm.patchValue({
        name: file.name,
        size: file.size,
        type: file.type,
        pageCount: pageCount,
        fromPage: 1,
        toPage: pageCount,
        headerPageNo: 1,
        file: file,
        pageType: EPageType.MULTI_PAGE
      });
    } else {
      this.uploadBankStatementForm.patchValue({
        name: this.file.name,
        size: this.file.size,
        type: this.file.type,
        file: this.file,
        pageType: EPageType.SINGLE_PAGE
      });
    }
  }
}

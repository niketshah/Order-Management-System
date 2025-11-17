import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ModalData } from '../../../../shared/models/common.model';
import { ICreateExpenseApproval, ICreateExpenseApprovalForm, IExpenseApprovals } from '../../../../shared/models/expenseApproval.model';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { CategoryService } from '../../../services/category.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { ICategory } from '../../../../shared/models/category.model';
import { ExpenseApprovalService } from '../../../services/expense-approval.service';
import { FileSelectEvent, FileUpload } from 'primeng/fileupload';
import { SafeResourceUrl } from '@angular/platform-browser';
import { Dialog } from 'primeng/dialog';
import moment from 'moment';

@Component({
  selector: 'app-expense-approval-transaction',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent, InputSelectComponent, FileUpload, Dialog],
  templateUrl: './expense-approval-transaction.component.html',
  styleUrl: './expense-approval-transaction.component.scss'
})
export class ExpenseApprovalTransactionComponent {
  @Input({ required: true }) modalData!: ModalData<IExpenseApprovals>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();

  _fb = inject(FormBuilder);
  _messageHandlerService = inject(MessageHandlerService);
  _categoryServices = inject(CategoryService);
  _expenseApprovalService = inject(ExpenseApprovalService);

  categories: ICategory[] = [];

  buttonType = EButtonType;

  uploadRefImageDialog: boolean = false;

  file!: File;
  fileUrl!: SafeResourceUrl;

  expenseApprovalForm = this._fb.group<ICreateExpenseApprovalForm>({
    id: this._fb.control(null),
    categoryId: this._fb.control(null, Validators.required),
    invoiceDate: this._fb.control(null, Validators.required),
    partyName: this._fb.control(null, Validators.required),
    invoiceAmount: this._fb.control(0, Validators.required),
    file: this._fb.control(null)
  });

  uploadModalData: ModalData<undefined> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Company'
  };

  ngOnInit() {
    this.loadMaster();
  }

  getControlName(name: keyof ICreateExpenseApprovalForm): FormControl {
    return this.expenseApprovalForm.get(name) as FormControl;
  }

  loadMaster() {
    this._categoryServices.getMasterCategories().subscribe({
      next: ({ data }) => {
        this.categories = data;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onSubmit() {
    const payload = this.expenseApprovalForm.getRawValue();

    const formData: FormData = new FormData();

    formData.append('categoryId', String(payload.categoryId));
    formData.append('invoiceAmount', String(payload.invoiceAmount));
    formData.append('invoiceDate', moment(payload.invoiceDate).format('YYYY-MM-DD HH:mm:ss'));
    formData.append('partyName', payload.partyName as string);

    if (payload.id) {
      formData.append('companyId', String(payload.id));
    }

    if (this.file) {
      formData.append('file', this.file);
    }
    if (!this.expenseApprovalForm.invalid) {
      this._expenseApprovalService.addManuallyInvoice(formData).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          this.onClose.emit();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this.expenseApprovalForm.markAllAsTouched();
    }
  }

  patchForm(value: ICreateExpenseApproval, readOnly: boolean) {
    this.expenseApprovalForm.patchValue(value);
    if (readOnly) {
      this.expenseApprovalForm.disable();
    }
  }

  onCloseDialog() {
    this.uploadRefImageDialog = false;
  }

  choose(event: any, callback: any) {
    callback();
  }

  async onSelectedFiles(event: FileSelectEvent) {
    const files = event.currentFiles;
    if (this.isValidFileType(files[0])) {
      this.file = files[0];
    } else {
      this._messageHandlerService.handleError({ error: { message: `Invalid file type: ${this.file.name}. Only Pdf and Image File are allowed.` } });
    }
  }

  uploadEvent(callback: any) {
    callback();
  }

  isValidFileType(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    return validTypes.includes(file.type);
  }

  onAdd() {
    this.uploadModalData = { showModal: true, mode: 'add', editInfo: undefined, modalHeader: 'Add Reference File' };
  }

  onSaveImage() {
    if (this.file) {
      this.expenseApprovalForm.controls.file.setValue(this.file);
      this.uploadModalData = { showModal: false, mode: 'add', editInfo: undefined, modalHeader: 'Add Reference File' };
    } else {
      this._messageHandlerService.handleWarning('please attach image');
    }
  }
}

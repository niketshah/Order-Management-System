import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { SharedService } from '../../../../shared/services/shared.service';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { EFileUploadModule } from '../../../../shared/models/common.model';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-upload-company-assets',
  templateUrl: './upload-company-assets.component.html',
  styleUrls: ['./upload-company-assets.component.scss'],
  imports: [ReactiveFormsModule, RadioButtonModule, ButtonComponent]
})
export class UploadCompanyAssetsComponent implements OnInit {
  @Output() onClose: EventEmitter<number> = new EventEmitter<number>();
  @Input() companyID: any;
  buttonType = EButtonType;
  manageUploadsForm!: FormGroup;
  selectedFile: any = '';
  isSubmitted = false;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
    private _sharedService: SharedService
  ) {}

  ngOnInit() {
    this.initForms();
  }

  private initForms() {
    this.manageUploadsForm = this.fb.group({
      fileType: ['companyLogo', Validators.required],
      fileInput: ['', Validators.required]
    });
  }

  onCheckboxChange(event: any) {
    // Ensure only one checkbox is selected
    const selectedType = event.value;
    this.manageUploadsForm.patchValue({ fileType: selectedType });
  }

  onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length === 1) {
      const selectedFile = input.files[0];
      this.processFile(selectedFile);
    } else if (input.files && input.files.length > 1) {
      this.handleError('Single file upload only', 'Please select only one file.');
    }
  }

  onSubmit() {
    if (this.manageUploadsForm.valid) {
      const formData: FormData = new FormData();
      formData.append('file', this.selectedFile);
      formData.append('refId', this.companyID);
      formData.append('moduleName', EFileUploadModule.COMPANY);
      formData.append('fieldName', 'companyLogoId');

      this._sharedService.uploadFile(formData).subscribe({
        next: (response: any) => {
          this.handleSuccess(response.message);
          setTimeout(() => {
            this.resetForm();
          }, 1000);
          this.onClose.emit();
        },
        error: (error) => this.handleError(error, 'Something Went Wrong. Please contact your administrator')
      });
    } else {
      markFormGroupTouched(this.manageUploadsForm);
    }
  }

  processFile(file: any) {
    if (file.size > 10 * 1024 * 1024) {
      this.handleError('File size exceeds', `File size exceeds 10 MB: ${file.name}.`);
      return;
    }

    if (this.isValidFileType(file)) {
      this.selectedFile = file;
      this.manageUploadsForm.patchValue({
        fileInput: file
      });
    } else {
      this.handleError('Invalid file type', `Invalid file type: ${file.name}. Only JPG, JPEG, and PNG files are allowed.`);
    }
  }

  private resetForm() {
    this.manageUploadsForm.reset();
    this.selectedFile = null;
  }

  isValidFileType(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    return validTypes.includes(file.type);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const dropzone = event.currentTarget as HTMLElement;
    dropzone.classList.add('dragover');
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const dropzone = event.currentTarget as HTMLElement;
    dropzone.classList.remove('dragover');
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    const files = event.dataTransfer?.files;
    if (files && files.length === 1) {
      this.processFile(files[0]);
    } else if (files && files.length > 1) {
      this.handleError('Single file upload only', 'Please drop only one file.');
    }
  }

  removeFile(): void {
    this.selectedFile = null;
    this.manageUploadsForm.patchValue({
      fileInput: ''
    });
  }
  private handleError(error: any, defaultMessage: string) {
    const errorMessage = error.error?.message || defaultMessage;
    this.messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }

  private handleSuccess(response: string) {
    this.messageService.add({
      severity: 'info',
      summary: 'Successful',
      detail: response,
      life: 3000
    });
  }
}

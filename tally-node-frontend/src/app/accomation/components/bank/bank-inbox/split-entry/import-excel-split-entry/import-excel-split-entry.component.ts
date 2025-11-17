import { Component, EventEmitter, inject, Input, input, Output } from '@angular/core';
import { FileSelectEvent, FileUploadModule } from 'primeng/fileupload';
import { MessageHandlerService } from '../../../../../../shared/services/message-handler.service';
import { DialogModule } from 'primeng/dialog';
import { EButtonType } from '../../../../../../shared/models/button.model';
import { ButtonComponent } from '../../../../../../shared/components/button/button.component';
import { BankService } from '../../../../../services/bank.service';

@Component({
  selector: 'app-import-excel-split-entry',
  imports: [FileUploadModule, DialogModule, ButtonComponent],
  templateUrl: './import-excel-split-entry.component.html',
  styleUrl: './import-excel-split-entry.component.scss'
})
export class ImportExcelSplitEntryComponent {
  @Input() splitEntryExcelDialog: boolean = false;
  @Output() onCloseExcelDialog: EventEmitter<any> = new EventEmitter<any>();

  _bankService = inject(BankService);
  _messageHandlerService = inject(MessageHandlerService);

  file!: File;

  buttonType = EButtonType;

  choose(event: any, callback: any) {
    callback();
  }

  async onSelectedFiles(event: FileSelectEvent) {
    const files = event.currentFiles;
    if (this.isValidFileType(files[0])) {
      this.file = files[0];
    }
  }

  uploadEvent(callback: any) {
    callback();
  }

  isValidFileType(file: File): boolean {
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

  onSubmit() {
    if (!this.file) {
      this._messageHandlerService.handleWarning('Please select excel file');
      return;
    }

    const formData: FormData = new FormData();
    formData.append('file', this.file);

    this._bankService.processSplitEntryExcel(formData).subscribe({
      next: (res) => {
        this.onCloseExcelDialog.emit(res.data);
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  onHideDialog() {
    this.onCloseExcelDialog.emit();
  }
}

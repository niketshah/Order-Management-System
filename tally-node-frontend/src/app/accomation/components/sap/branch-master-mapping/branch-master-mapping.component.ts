import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { FileSelectEvent, FileUpload } from 'primeng/fileupload';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SapMasterDataService } from '../../../../shared/services/sapMasterData.service';
import { ESapMasterDataType } from '../../../../shared/models/sapMasterData.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';

@Component({
  selector: 'app-branch-master-mapping',
  imports: [ButtonComponent, FileUpload],
  templateUrl: './branch-master-mapping.component.html',
  styleUrl: './branch-master-mapping.component.scss'
})
export class BranchMasterMappingComponent implements OnInit {
  @Output() onCloseDialog: EventEmitter<boolean> = new EventEmitter<boolean>();

  _fb = inject(FormBuilder);

  _localStorageService = inject(LocalStorageService);
  _sapMasterDataService = inject(SapMasterDataService);
  _messageHandlerService = inject(MessageHandlerService);

  buttonType = EButtonType;
  file!: File;

  ngOnInit(): void {}

  onExcelSubmit() {
    if (!this.file) return this._messageHandlerService.handleError({ error: { message: 'Please Select File' } });

    const companyId = this._localStorageService.getCompanyId();
    const formData = new FormData();
    if (this.file) {
      formData.append('file', this.file);
    }
    formData.append('companyId', companyId?.toString() ?? '');
    formData.append('type', ESapMasterDataType.BRANCH);

    this._sapMasterDataService.uploadExcelMapping(formData).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.onCloseDialog.emit(false);
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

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
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    return validTypes.includes(file.type);
  }
}

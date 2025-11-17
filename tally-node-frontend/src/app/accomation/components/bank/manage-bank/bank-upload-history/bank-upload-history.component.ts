import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { BankService } from '../../../../services/bank.service';
import { FormBuilder } from '@angular/forms';
import { CommonModule, SlicePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { IPageChange } from '../../../../../shared/models/common.model';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { IBankStatementData } from '../../../../../shared/models/bank.model';
import { TooltipModule } from 'primeng/tooltip';
import moment from 'moment';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { AccomationOcrService } from '../../../../services/accomation-ocr.service';
import { EncryptionService } from '../../../../../shared/services/encryption.service';
import { SessionStorageKey } from '../../../../../shared/constant/sessionStorageKey.constant';
import { SessionStorageService } from '../../../../../shared/services/session-storage.service';
import { Router } from '@angular/router';
import { ShowAfterPipe } from '../../../../../shared/pipes/show-after.pipe';
import { SocketService } from '../../../../../shared/services/socket.service';
import { Subject, takeUntil } from 'rxjs';
import { SocketConstants } from '../../../../../shared/constant/socket.constant';
import { EAccomationOcrFileUploadModule } from '../../../../../shared/models/accomationOcr.model';
import { ExportService } from '../../../../../shared/services/export.service';

@Component({
  selector: 'app-bank-upload-history',
  imports: [DialogModule, TableModule, CommonModule, TooltipModule, ButtonComponent, SlicePipe, ShowAfterPipe],
  templateUrl: './bank-upload-history.component.html',
  styleUrl: './bank-upload-history.component.scss'
})
export class BankUploadHistoryComponent {
  private readonly destroy$ = new Subject<void>();

  @Input() uploadHistory!: boolean;
  @Input({ required: true }) BankId!: number;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();

  _router = inject(Router);
  _fb = inject(FormBuilder);
  _bankService = inject(BankService);
  _accomationOcrService = inject(AccomationOcrService);
  _messageHandlerService = inject(MessageHandlerService);
  _sessionStorageService = inject(SessionStorageService);
  _socketService = inject(SocketService);
  _exportService = inject(ExportService);

  appConfig = new AppConfig(this._fb);

  buttonType = EButtonType;

  deleteBankDialog: boolean = false;

  tableData: IBankStatementData[] = [];
  selected: IBankStatementData | null = null;

  ngOnInit() {
    this.handleSocketResponse();
    this.getHistoryData();
  }

  onClose() {
    this.submit.emit(-1);
  }

  getHistoryData() {
    let body = {
      page: this.appConfig.filterPage.page,
      limit: this.appConfig.filterPage.limit,
      bankId: this.BankId
    };
    this._bankService.getBankUploadHistory(body).subscribe({
      next: (response: any) => {
        this.tableData = response.data;
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error: any) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  open(item: { S3BucketFileLocation: string | URL | undefined }) {
    window.open(item.S3BucketFileLocation, '_blank');
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getHistoryData();
  }

  onClickDelete(item: IBankStatementData) {
    this.deleteBankDialog = true;
    this.selected = item;
  }

  confirmDelete() {
    if (!this.selected?.id) return this._messageHandlerService.handleError('Something went wrong. Please contact your administrator');
    this._bankService.deleteBankUploadHistory(this.selected.id).subscribe({
      next: (response: any) => {
        this._messageHandlerService.handleSuccess(response.message);
      },
      error: (error) => {
        this._messageHandlerService.handleError('Something went wrong. Please contact your administrator');
      },
      complete: () => {
        this.getHistoryData();
        this.deleteBankDialog = false;
        this.selected = null;
      }
    });
  }

  getActualDate(date: string) {
    return moment(date).format('YYYY-MM-DD HH:mm:ss');
  }

  onJobSync(jobId: number) {
    if (jobId) {
      this._accomationOcrService.accomationOcrJobProcessManually({ jobId }).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.getHistoryData();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
          this.getHistoryData();
        }
      });
    }
  }

  navigateToBankInbox(event: IBankStatementData) {
    const bankId = EncryptionService.encryptData(String(this.BankId));
    this._sessionStorageService.setItem(SessionStorageKey.BANK_ID, bankId);
    const bankStatementId = EncryptionService.encryptData(String(event.id));
    this._sessionStorageService.setItem(SessionStorageKey.BANK_STATEMENT_ID, bankStatementId);

    this._router.navigate(['bank/inbox']);
  }

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (200 === res.status) {
        switch (res.event) {
          case SocketConstants.EVENT_TYPE.ACCOMATION_OCR_COMPLETE:
            const { moduleName, id } = res.data;
            if (EAccomationOcrFileUploadModule.BANK === moduleName && this.tableData?.length) {
              const isBankFileInList = this.tableData.find((e) => e.id === id);
              if (isBankFileInList) {
                this.getHistoryData();
              }
            }
            break;
          default:
            break;
        }
      }
    });
  }

  downloadFileResponse(processData: any, fileName: string) {
    if (Array.isArray(processData)) {
      this._exportService.exportToXlsx(processData, fileName?.split('.')?.[0] || 'file-response');
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

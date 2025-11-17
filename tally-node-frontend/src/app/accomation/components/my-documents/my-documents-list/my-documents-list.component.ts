import { Component, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { EMyDocumentType, IDocumentGroupingType, IDocumentGroupListModel, IDocumentListFilterFormModel, IDocumentListModel } from '../../../../shared/models/myDocuments.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MyDocumentService } from '../../../services/my-document.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { downloadFile } from '../../../../shared/utilities/general';
import { ZipService } from '../../../../shared/services/zip.service';
import { InputComponent } from '../../../../shared/components/input/input.component';
import moment from 'moment';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-my-documents-list',
  imports: [ToolbarModule, ButtonComponent, TableModule, CommonModule, DialogModule, InputComponent, ReactiveFormsModule, FormatDecimalPipe],
  templateUrl: './my-documents-list.component.html',
  styleUrl: './my-documents-list.component.scss'
})
export class MyDocumentsListComponent implements OnInit {
  @Input({ required: true }) type!: EMyDocumentType;
  @Input({ required: true }) selectedGroup!: IDocumentGroupListModel;
  @Input({ required: true }) groupBy!: IDocumentGroupingType;
  @Output() onBackGroupView: EventEmitter<void> = new EventEmitter();

  private readonly sanitizer = inject(DomSanitizer);
  _fb = inject(FormBuilder);
  _myDocumentService = inject(MyDocumentService);
  _messageHandlerService = inject(MessageHandlerService);
  _zipService = inject(ZipService);
  myDocumentType = EMyDocumentType;
  buttonType = EButtonType;
  documentList: IDocumentListModel[] = [];
  selectedDocuments: Array<IDocumentListModel> = [];
  appConfig = new AppConfig(this._fb);
  previewType: 'image' | 'pdf' | '' = '';
  pdfUrl: SafeResourceUrl = '';
  imageUrl: string = '';

  previewDisplay: boolean = false;
  filterDialog: boolean = false;

  @ViewChild('dt') dt!: Table;

  ngOnInit(): void {
    this.getDocumentList();
  }

  getDocumentList() {
    const tPayload: IDocumentListFilterFormModel = {
      type: this.type,
      groupBy: this.groupBy,
      groupKey: this.selectedGroup.groupKey,
      page: this.appConfig.filterPage.page,
      limit: this.appConfig.filterPage.limit,
      fromDate: this.appConfig.filterForm.value.fromDate ? moment(this.appConfig.filterForm.value.fromDate).format('YYYY-MM-DD HH:mm:ss') : null,
      toDate: this.appConfig.filterForm.value.toDate ? moment(this.appConfig.filterForm.value.toDate).format('YYYY-MM-DD HH:mm:ss') : null,
      originalFileName: this.appConfig.filterForm.value.originalFileName || null,
      bankLedger: this.appConfig.filterForm.value.bankLedger || null,
      invoiceNo: this.appConfig.filterForm.value.invoiceNo || null,
      searchFromBaseTotal: this.appConfig.filterForm.value.searchFromBaseTotal || null,
      searchToBaseTotal: this.appConfig.filterForm.value.searchToBaseTotal || null,
      searchFromSubTotal: this.appConfig.filterForm.value.searchFromSubTotal || null,
      searchToSubTotal: this.appConfig.filterForm.value.searchToSubTotal || null,
      searchFromGrandTotal: this.appConfig.filterForm.value.searchFromGrandTotal || null,
      searchInvoiceFromDate: this.appConfig.filterForm.value.searchInvoiceFromDate
        ? moment(this.appConfig.filterForm.value.searchInvoiceFromDate).format('YYYY-MM-DD HH:mm:ss')
        : null,
      searchInvoiceToDate: this.appConfig.filterForm.value.searchInvoiceToDate ? moment(this.appConfig.filterForm.value.searchInvoiceToDate).format('YYYY-MM-DD HH:mm:ss') : null,

      searchFromGST: this.appConfig.filterForm.value.searchFromGST || null,
      searchToGST: this.appConfig.filterForm.value.searchToGST || null
    };

    this._myDocumentService.getDocumentList(tPayload).subscribe({
      next: (res) => {
        this.documentList = res.data || [];
        this.appConfig.filterPage.totalRecords = res.totalCount;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getDocumentList();
  }

  downloadDocumentZip() {
    if (this.selectedDocuments.length === 0) {
      this._messageHandlerService.handleError({ error: { message: `Kindly, select at least one record` } });
      return;
    }
    let zipName = 'Documents.zip';
    if (this.type === EMyDocumentType.EXPENSE) {
      zipName = 'Purchase_Expense-Documents.zip';
    } else if (this.type === EMyDocumentType.SALES) {
      zipName = 'Sales-Documents.zip';
    } else if (this.type === EMyDocumentType.BANK) {
      zipName = 'Bank-Documents.zip';
    }
    const files = this.selectedDocuments.map((x) => ({ url: x.S3BucketFileLocation, name: x.originalFileName, id: x.id, invoiceNumber: x.invoiceNo ?? x.bankLedger }));
    this._zipService.downloadZipFromUrls(files, zipName);
    this.selectedDocuments = [];
  }

  onPreview(fileLink: string, fileType: string) {
    if (fileType == 'pdf') {
      this.previewType = 'pdf';
      this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fileLink);
    } else {
      this.previewType = 'image';
      this.imageUrl = fileLink;
    }

    this.previewDisplay = true;
  }

  onExcelDownload(signedUrl: string, fileName: string) {
    downloadFile(signedUrl, fileName || 'transaction.xlsx');
  }

  filter(type: EMyDocumentType) {
    this.filterDialog = true;

    const formValue = this.appConfig.filterForm?.value || {};

    if (this.type === EMyDocumentType.BANK) {
      this.appConfig.filterForm = this._fb.group({
        originalFileName: [formValue.originalFileName || ''],
        bankLedger: [formValue.bankLedger || ''],
        fromDate: [formValue.fromDate || ''],
        toDate: [formValue.toDate || '']
      });
    } else {
      this.appConfig.filterForm = this._fb.group({
        originalFileName: [formValue.originalFileName || ''],
        invoiceNo: [formValue.invoiceNo || ''],
        searchFromBaseTotal: [formValue.searchFromBaseTotal ?? null],
        searchFromSubTotal: [formValue.searchFromSubTotal ?? null],
        searchToBaseTotal: [formValue.searchToBaseTotal ?? null],
        searchToSubTotal: [formValue.searchToSubTotal ?? null],
        searchInvoiceFromDate: [formValue.searchInvoiceFromDate ?? null],
        searchInvoiceToDate: [formValue.searchInvoiceToDate ?? null],
        searchFromGrandTotal: [formValue.searchFromGrandTotal ?? null],
        searchToGrandTotal: [formValue.searchToGrandTotal ?? null],
        searchFromGST: [formValue.searchFromGST ?? null],
        searchToGST: [formValue.searchToGST ?? null]
      });
    }
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
  onFilterFormSubmit() {
    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getDocumentList();
  }
}

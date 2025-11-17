import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { InvoiceFormService } from '../../../services/invoice-form.service';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { InvoiceFormWrapperComponent } from '../invoice-sub-components/invoice-form-wrapper/invoice-form-wrapper.component';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { MessageService } from 'primeng/api';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { LayoutService } from '../../../../layout/service/layout.service';
import { InvoiceService } from '../../../../shared/services/invoice.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { Subject } from 'rxjs';
import { EButtonType } from '../../../../shared/models/button.model';
import { IInvoice } from '../../../../shared/models/invoice.model';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { ECommentType } from '../../../../shared/models/common.model';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { RadioButtonModule } from 'primeng/radiobutton';
import { EwayBillComponent } from '../invoice-sub-components/eway-bill/eway-bill.component';

@Component({
  selector: 'app-edit-invoice',
  imports: [
    ToolbarModule,
    TooltipModule,
    InvoiceFormWrapperComponent,
    ChatDialogComponent,
    AddLedgerComponent,
    AddStockLedgerComponent,
    ButtonComponent,
    DialogModule,
    RadioButtonModule,
    FormsModule,
    ReactiveFormsModule,
    EwayBillComponent
  ],
  templateUrl: './edit-invoice.component.html',
  styleUrl: './edit-invoice.component.scss',
  providers: [InvoiceFormService, LedgerMapperService]
})
export class EditInvoiceComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  _layoutService = inject(LayoutService);
  _invoiceService = inject(InvoiceService);
  _route = inject(ActivatedRoute);
  _router = inject(Router);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  _formService = inject(InvoiceFormService);
  _localStorageService = inject(LocalStorageService);
  sanitizer = inject(DomSanitizer);

  buttonType = EButtonType;
  invoiceId: number | null = null;
  responseData!: IInvoice;
  permissions = {
    canEdit: false
  };
  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };
  previewInvoiceType: UntypedFormControl = new UntypedFormControl(null);

  showAddLedgerDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;
  previewDisplay: boolean = false;
  previewDisplayEInvoice: boolean = false;
  previewEWayBillDialog: boolean = false;
  isInEInvoice: boolean = false;
  fileURL!: SafeResourceUrl | null;

  ngOnInit() {
    this.invoiceId = this._route.snapshot.params['id'];
    this._layoutService.onHideMenu();
    if (!this.invoiceId) {
      this._router.navigate(['/invoice/list']);
      this._messageService.add({ severity: 'error', summary: 'invoiceId is not valid', life: 3000 });
    } else {
      this._store.select(selectPermissions).subscribe((permissions) => {
        this.permissions.canEdit = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Invoice Inbox', 'Sales Review']), 'Edit');
      });
      this._invoiceService.getInvoiceById(this.invoiceId).subscribe({
        next: (res) => {
          this.responseData = res.data;
          this._formService.patchFormValue(this.responseData, !this.isInvoiceEditable());
        },
        error: (err) => {
          this._router.navigate(['/invoice/list']);
          this._messageService.add({ severity: 'error', summary: err.error.message, life: 3000 });
        }
      });
    }
  }

  onSaveClick(isSaveAndGenerate: boolean, isInEInvoice: boolean) {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this._invoiceService.updateInvoice(value).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            if (isSaveAndGenerate) {
              this.previewEWayBillDialog = true;
              this.isInEInvoice = isInEInvoice;
            } else {
              this._router.navigate(['/invoice/list']);
              this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
            }
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Invoice update unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this._formService.invoiceForm);
    }
  }

  chat() {
    this.chatConfig = {
      display: true,
      entityName: 'invoiceId',
      id: this.responseData.id,
      type: ECommentType.INVOICE
    };
  }

  onDialogClosed(flag: boolean) {
    this.chatConfig.display = flag;
  }

  onCloseDialog() {
    this.showAddLedgerDialog = false;
  }

  onCloseStockDialog() {
    this.showAddStockLedgerDialog = false;
  }

  isInvoiceEditable(): boolean {
    return this.permissions.canEdit && !this.isSaveDisabled;
  }

  get isSaveDisabled(): boolean {
    return !!this.responseData?.saleId;
  }

  get isGenerateEWayDisabled(): boolean {
    return !!this.responseData?.saleId || (!!this.responseData?.eInvoiceId && (!this.responseData?.eWayBillId || this.responseData?.isEWayCreatedFromEInvoice));
  }

  get isGenerateEInvoiceDisabled(): boolean {
    return !!this.responseData?.saleId || (!this.responseData?.eInvoiceId && !!this.responseData?.eWayBillId);
  }

  onPreviewInvoice() {
    if (!this._formService.isFormValid(this._messageService)) {
      markFormGroupTouched(this._formService.invoiceForm);
      return;
    }
    this._invoiceService.updateInvoice(this._formService.buildPayload()).subscribe({
      next: ({ statusCode, data }) => {
        if (statusCode !== 200) return;
        this.responseData = data;
        this.previewInvoiceType.reset();
        this.responseData?.eInvoiceId ? (this.onPreview(''), (this.previewDisplayEInvoice = true)) : (this.previewDisplay = true);
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  onPreview(fileType: string) {
    if (this.invoiceId) {
      this._invoiceService.downloadInvoiceById(this.invoiceId, fileType).subscribe({
        next: (response: any) => {
          this.showFileInIframe(response);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  onCheckboxChange() {
    this.previewDisplayEInvoice = true;
    this.onPreview(this.previewInvoiceType.value);
    this.previewDisplay = false;
  }

  private showFileInIframe(response: any) {
    const file = new Blob([response], { type: 'application/pdf' });
    this.fileURL = this.sanitizer.bypassSecurityTrustResourceUrl(URL.createObjectURL(file));
  }

  onHideEWayBillDialog() {
    this.previewEWayBillDialog = false;
    this._formService.changeEWayOrEInvoiceValidators(false);
  }

  onCloseInvoicePreview() {
    this.previewInvoiceType.reset();
    this.fileURL = null;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

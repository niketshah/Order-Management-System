import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { SalesFormService } from '../../../services/sales-form.service';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { SalesService } from '../../../services/sales.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { interval, Subject, takeUntil } from 'rxjs';
import { LayoutService } from '../../../../layout/service/layout.service';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { EInvoiceStatus, ECommentType } from '../../../../shared/models/common.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { ESalesListType, ESaleType, ISale } from '../../../../shared/models/sales.model';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { SplitterModule } from 'primeng/splitter';
import { FileRenderComponent } from '../../common/file-render/file-render.component';
import { SalesHeaderComponent } from '../sales-sub-components/sales-header/sales-header.component';
import { SalesFormWrapperComponent } from '../sales-sub-components/sales-form-wrapper/sales-form-wrapper.component';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { environment } from '../../../../../environments/environment';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { FormControl, FormControlName } from '@angular/forms';
import { getMissingRequiredFields } from '../../../../shared/utilities/general';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';

@Component({
  selector: 'app-edit-sale',
  imports: [
    ToolbarModule,
    TooltipModule,
    SplitterModule,
    FileRenderComponent,
    SalesHeaderComponent,
    SalesFormWrapperComponent,
    ChatDialogComponent,
    AddLedgerComponent,
    AddStockLedgerComponent,
    ButtonComponent,
    SyncLedgersComponent
  ],
  templateUrl: './edit-sale.component.html',
  styleUrl: './edit-sale.component.scss',
  providers: [SalesFormService, LedgerMapperService]
})
export class EditSaleComponent implements OnInit, OnDestroy {
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  _layoutService = inject(LayoutService);
  _salesService = inject(SalesService);
  _route = inject(ActivatedRoute);
  _router = inject(Router);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  _formService = inject(SalesFormService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _socketService = inject(SocketService);
  isSocketLoading: boolean = false;
  private readonly destroy$ = new Subject<void>();
  permissions = {
    canEdit: false,
    canApprove: false,
    canPushToReview: false,
    canPushToInbox: false
  };
  buttonType = EButtonType;
  showAddLedgerDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;
  tallyConnected: boolean = false;
  layout: 'vertical' | 'horizontal' = 'horizontal';
  salesId: number | null = null;
  responseData!: ISale;
  filePath: string = '';
  fileExtension: string = '';
  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  ngOnInit() {
    this.salesId = this._route.snapshot.params['salesId'];
    this._layoutService.onHideMenu();
    this.handleSocketResponse();
    if (!this.salesId) {
      this._router.navigate(['/sales/list/' + ESalesListType.INBOX]);
      this._messageService.add({ severity: 'error', summary: 'SalesId is not valid', life: 3000 });
    } else {
      this._store.select(selectPermissions).subscribe((permissions) => {
        this.permissions.canEdit = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Edit');
        this.permissions.canApprove = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Approve');
        this.permissions.canPushToReview = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Push to Review');
        this.permissions.canPushToInbox = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Push Back to Inbox');
      });
      this._salesService.getSalesById(this.salesId).subscribe({
        next: (res) => {
          this.responseData = res.data;
          const isReadonly =
            this.responseData.processStatus === EInvoiceStatus.APPROVED ||
            this.responseData.processStatus === EInvoiceStatus.UNDER_REVIEW ||
            this.responseData.processStatus === EInvoiceStatus.ARCHIVED ||
            !this.permissions.canEdit;
          this._formService.patchFormValue(this.responseData, isReadonly);
          this.filePath = this.responseData.path;
          this.fileExtension = this.responseData.fileExtension;
          if (!this.fileExtension && !this.filePath) {
            this.layout = 'vertical';
          }
          interval(environment.DEFAULT_TIMEOUT)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
              this.checkFormTallyConnection();
            });
        },
        error: (err) => {
          this._router.navigate(['/sales/list/inbox']);
          this._messageService.add({ severity: 'error', summary: err.error.message, life: 3000 });
        }
      });
    }
  }
  onSaveClick() {
    const value = this._formService.buildPayload();
    this._salesService.updateSalesWithStatus(value, EInvoiceStatus.SAVED).subscribe({
      next: (res) => {
        if (res.statusCode == 200) {
          this._router.navigate(['/sales/list/' + ESalesListType.INBOX]);
          this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
        } else {
          this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Sales update unsuccessful', life: 3000 });
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onToggle() {
    this.layout = this.layout === 'horizontal' ? 'vertical' : 'horizontal';
  }

  onReviewClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this._salesService.updateSalesWithStatus(value, EInvoiceStatus.UNDER_REVIEW).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/sales/list/' + ESalesListType.REVIEW]);
            this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Sales update unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.salesForm.markAsDirty();
      this._formService.salesForm.markAllAsTouched();
      const missingFields = getMissingRequiredFields(this._formService.salesForm); // <-- call it here

      if (missingFields.length) {
        this._messageHandlerService.handleError({
          error: { message: `Please fill: ${missingFields.join(', ')}` }
        });
      }
    }
  }

  onApproveAndPushToTallyClick() {
    if (this._formService.isFormValid(this._messageService)) {
      this.isSocketLoading = true;
      const value = this._formService.buildPayload();
      this._salesService.updateSalesWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
            if (mappedTallyCompanyGuid) {
              const companyId = this._localStorageService.getCompanyId();
              let xmlType;
              switch (value.saleType) {
                case ESaleType.WITHOUT_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITHOUT_ITEM;
                  break;
                case ESaleType.WITH_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITH_ITEM;
                  break;

                case ESaleType.JOURNAL:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_JOURNAL;
                  break;
                default:
                  break;
              }
              this._socketService.sendMessage({
                event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
                data: {
                  jsonData: {
                    salesId: value.id
                  },
                  mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
                  xmlType,
                  companyId: companyId
                }
              });
            } else {
              this._router.navigate(['/sales/list/' + ESalesListType.REVIEW]);
            }
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Sales update unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this.isSocketLoading = false;
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.salesForm.markAsDirty();
      this._formService.salesForm.markAllAsTouched();
    }
  }

  onPushToTallyClick() {
    const value = this._formService.buildPayload();
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid) {
      const companyId = this._localStorageService.getCompanyId();
      let xmlType;
      switch (value.saleType) {
        case ESaleType.WITHOUT_ITEM:
          xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITHOUT_ITEM;
          break;
        case ESaleType.WITH_ITEM:
          xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITH_ITEM;
          break;

        case ESaleType.JOURNAL:
          xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_JOURNAL;
          break;
        default:
          break;
      }
      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
        data: {
          jsonData: {
            salesId: value.id
          },
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
          xmlType,
          companyId: companyId
        }
      });
    }
  }

  onApproveClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this._salesService.updateSalesWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/sales/list/' + ESalesListType.REVIEW]);
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Sales update unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.salesForm.markAsDirty();
      this._formService.salesForm.markAllAsTouched();
      const missingFields = getMissingRequiredFields(this._formService.salesForm); // <-- call it here

      if (missingFields.length) {
        this._messageHandlerService.handleError({
          error: { message: `Please fill: ${missingFields.join(', ')}` }
        });
      }
    }
  }

  isInvoiceUnderReview() {
    return this.responseData?.processStatus === EInvoiceStatus.UNDER_REVIEW;
  }
  isInvoiceApproved() {
    return this.responseData?.processStatus === EInvoiceStatus.APPROVED;
  }

  isInvoiceEditable() {
    return (
      this.responseData?.processStatus == EInvoiceStatus.COMPLETED ||
      this.responseData?.processStatus == EInvoiceStatus.UPLOADED ||
      this.responseData?.processStatus === EInvoiceStatus.PROCESSING ||
      this.responseData?.processStatus == EInvoiceStatus.SAVED ||
      this.responseData?.processStatus == EInvoiceStatus.DUPLICATE ||
      this.responseData?.processStatus == EInvoiceStatus.ERROR_FROM_TALLY ||
      this.responseData?.processStatus == EInvoiceStatus.CONVERTED_FROM_INVOICE
    );
  }
  chat() {
    this.chatConfig = {
      display: true,
      entityName: 'saleId',
      id: this.responseData.id,
      type: ECommentType.SALE
    };
  }
  onDialogClosed(flag: boolean) {
    this.chatConfig.display = flag;
  }

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (200 === res.status) {
        switch (res.event) {
          case SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE:
            const { isCreated, errorMsg, xmlType } = res.data;
            if (
              [SocketConstants.XML_FILE_TYPE.POST_SALE_WITH_ITEM, SocketConstants.XML_FILE_TYPE.POST_SALE_WITHOUT_ITEM, SocketConstants.XML_FILE_TYPE.POST_SALE_JOURNAL].includes(
                xmlType
              )
            ) {
              this.isSocketLoading = false;
              if (isCreated) {
                this._messageService.add({
                  severity: 'info',
                  summary: 'Successful',
                  detail: 'Sales approved successfully!',
                  life: 3000
                });
                this._router.navigate(['/sales/list/', ESalesListType.ARCHIVE]);
              } else {
                this._messageService.add({
                  severity: 'error',
                  summary: 'Rejected',
                  detail: errorMsg,
                  life: 3000
                });
                this._router.navigate(['/sales/list/', ESalesListType.REVIEW]);
              }
            }
            break;
          default:
            break;
        }
      }
    });
  }

  onCloseDialog() {
    this.showAddLedgerDialog = false;
  }
  onCloseStockDialog() {
    this.showAddStockLedgerDialog = false;
  }

  checkFormTallyConnection() {
    this.tallyConnected = this._tallyCompanyService.isTallyConnected();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { Component, inject, OnDestroy } from '@angular/core';
import { SplitterModule } from 'primeng/splitter';
import { ToolbarModule } from 'primeng/toolbar';
import { FileRenderComponent } from '../../common/file-render/file-render.component';
import { LayoutService } from '../../../../layout/service/layout.service';
import { TooltipModule } from 'primeng/tooltip';
import { ExpenseService } from '../../../services/expense.service';
import { ExpenseFormService } from '../../../services/expense-form.service';
import { ExpenseHeaderComponent } from '../expense-sub-components/expense-header/expense-header.component';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { EExpenseListType, IExpense } from '../../../../shared/models/expense.model';
import { ECommentType, EExpenseType, EInvoiceStatus } from '../../../../shared/models/common.model';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { SocketService } from '../../../../shared/services/socket.service';
import { interval, Subject, takeUntil } from 'rxjs';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { ExpenseFormWrapperComponent } from '../expense-sub-components/expense-form-wrapper/expense-form-wrapper.component';
import { environment } from '../../../../../environments/environment';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { getMissingRequiredFields } from '../../../../shared/utilities/general';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';

@Component({
  selector: 'app-edit-expense',
  imports: [
    SplitterModule,
    ToolbarModule,
    TooltipModule,
    FileRenderComponent,
    ExpenseHeaderComponent,
    ChatDialogComponent,
    AddLedgerComponent,
    AddStockLedgerComponent,
    ExpenseFormWrapperComponent,
    ButtonComponent,
    SyncLedgersComponent
  ],
  templateUrl: './edit-expense.component.html',
  styleUrl: './edit-expense.component.scss',
  providers: [ExpenseFormService, LedgerMapperService]
})
export class EditExpenseComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  _router = inject(Router);
  _route = inject(ActivatedRoute);
  _socketService = inject(SocketService);
  _layoutService = inject(LayoutService);
  _expenseService = inject(ExpenseService);
  _messageService = inject(MessageService);
  _formService = inject(ExpenseFormService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  responseData!: IExpense;
  buttonType = EButtonType;
  isSocketLoading: boolean = false;

  filePath!: string;
  fileExtension!: string;
  layout: 'vertical' | 'horizontal' = 'horizontal';
  permissions = {
    canEdit: false,
    canApprove: false,
    canPushToReview: false,
    canPushToInbox: false
  };
  expenseId: number | null = null;

  tallyConnected: boolean = false;
  showAddLedgerDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;

  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  ngOnInit() {
    this.expenseId = this._route.snapshot.params['expenseId'];
    this._layoutService.onHideMenu();
    this.handleSocketResponse();
    if (!this.expenseId) {
      this._router.navigate(['/expense/list/' + EExpenseListType.INBOX]);
      this._messageHandlerService.handleError({ error: { message: 'ExpenseId is not valid' } });
    } else {
      this._store.select(selectPermissions).subscribe((permissions) => {
        this.permissions.canEdit = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Edit');
        this.permissions.canApprove = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Approve');
        this.permissions.canPushToReview = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Push to Review');
        this.permissions.canPushToInbox = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Push Back to Inbox');
      });
      this._expenseService.getExpenseById(this.expenseId).subscribe({
        next: (res) => {
          this.responseData = res.data;
          const isReadonly =
            this.responseData.processStatus === EInvoiceStatus.APPROVED ||
            this.responseData.processStatus === EInvoiceStatus.UNDER_REVIEW ||
            this.responseData.processStatus === EInvoiceStatus.ARCHIVED;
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
          this._router.navigate(['/expense/list/inbox']);
          this._messageHandlerService.handleError(err);
        }
      });
    }
  }
  onSaveClick() {
    const value = this._formService.buildExpensePayload();
    this._expenseService.updateExpenseWithStatus(value, EInvoiceStatus.SAVED).subscribe({
      next: (res) => {
        if (res.statusCode == 200) {
          this._router.navigate(['/expense/list/' + EExpenseListType.INBOX]);
          this._messageHandlerService.handleSuccess(res.message);
        } else {
          this._messageHandlerService.handleError({ error: { message: 'Purchase/Expense update unsuccessful' } });
        }
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  onToggle() {
    this.layout = this.layout === 'horizontal' ? 'vertical' : 'horizontal';
  }

  onReviewClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildExpensePayload();
      this._expenseService.updateExpenseWithStatus(value, EInvoiceStatus.UNDER_REVIEW).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/expense/list/' + EExpenseListType.REVIEW]);
            this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense update unsuccessful', life: 3000 });
          }
        },
        error: (err) => {
          this._messageHandlerService.handleError(err);
        }
      });
    } else {
      this._formService.expenseForm.markAsDirty();
      this._formService.expenseForm.markAllAsTouched();
      const missingFields = getMissingRequiredFields(this._formService.expenseForm); // <-- call it here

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
      const value = this._formService.buildExpensePayload();
      this._expenseService.updateExpenseWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
            if (mappedTallyCompanyGuid) {
              const companyId = this._localStorageService.getCompanyId();
              let xmlType;
              switch (value.expenseType) {
                case EExpenseType.WITHOUT_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM;
                  break;
                case EExpenseType.WITH_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM;
                  break;

                case EExpenseType.JOURNAL:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL;
                  break;
                default:
                  break;
              }
              this._socketService.sendMessage({
                event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
                data: {
                  jsonData: {
                    expenseId: value.id
                  },
                  mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
                  xmlType,
                  companyId: companyId
                }
              });
            } else {
              this._router.navigate(['/expense/list/' + EExpenseListType.REVIEW]);
            }
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense update unsuccessful', life: 3000 });
          }
        },
        error: (err) => {
          this.isSocketLoading = false;
          this._messageHandlerService.handleError(err);
        }
      });
    } else {
      this._formService.expenseForm.markAsDirty();
      this._formService.expenseForm.markAllAsTouched();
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
      this.responseData?.processStatus == EInvoiceStatus.DUPLICATE ||
      this.responseData?.processStatus == EInvoiceStatus.SAVED ||
      this.responseData?.processStatus == EInvoiceStatus.ERROR_FROM_TALLY
    );
  }
  chat() {
    this.chatConfig = {
      display: true,
      entityName: 'expenseId',
      id: this.responseData.id,
      type: ECommentType.EXPENSE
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
              [
                SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM,
                SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM,
                SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL
              ].includes(xmlType)
            ) {
              this.isSocketLoading = false;
              if (isCreated) {
                this._messageService.add({
                  severity: 'info',
                  summary: 'Successful',
                  detail: 'Purchase/Expense approved successfully!',
                  life: 3000
                });
                this._router.navigate(['/expense/list/', EExpenseListType.ARCHIVE]);
              } else {
                this._messageService.add({
                  severity: 'error',
                  summary: 'Rejected',
                  detail: errorMsg,
                  life: 3000
                });
                this._router.navigate(['/expense/list/', EExpenseListType.REVIEW]);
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

  onApproveClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildExpensePayload();
      this._expenseService.updateExpenseWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/expense/list/' + EExpenseListType.REVIEW]);
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense update unsuccessful', life: 3000 });
          }
        },
        error: (err) => {
          this._messageHandlerService.handleError(err);
        }
      });
    } else {
      this._formService.expenseForm.markAsDirty();
      this._formService.expenseForm.markAllAsTouched();
      const missingFields = getMissingRequiredFields(this._formService.expenseForm); // <-- call it here

      if (missingFields.length) {
        this._messageHandlerService.handleError({
          error: { message: `Please fill: ${missingFields.join(', ')}` }
        });
      }
    }
  }

  checkFormTallyConnection() {
    this.tallyConnected = this._tallyCompanyService.isTallyConnected();
  }
  onPushToTallyClick() {
    const value = this._formService.buildExpensePayload();
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid) {
      const companyId = this._localStorageService.getCompanyId();
      let xmlType;
      switch (value.expenseType) {
        case EExpenseType.WITHOUT_ITEM:
          xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM;
          break;
        case EExpenseType.WITH_ITEM:
          xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM;
          break;

        case EExpenseType.JOURNAL:
          xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL;
          break;
        default:
          break;
      }
      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
        data: {
          jsonData: {
            expenseId: value.id
          },
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
          xmlType,
          companyId: companyId
        }
      });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

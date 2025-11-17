import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Subject } from 'rxjs';
import { LayoutService } from '../../../../layout/service/layout.service';
import { ECommentType, EQuotationStatus } from '../../../../shared/models/common.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { SplitterModule } from 'primeng/splitter';
import { QuotationHeaderComponent } from '../quotation-sub-components/quotation-header/quotation-header.component';
import { QuotationFormWrapperComponent } from '../quotation-sub-components/quotation-form-wrapper/quotation-form-wrapper.component';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { QuotationService } from '../../../services/quotation.service';
import { QuotationFormService } from '../../../services/quotation-form.service';
import { IQuotation } from '../../../../shared/models/quotation.model';
import { markFormGroupTouched } from '../../../../shared/utilities/general';

@Component({
  selector: 'app-edit-quotation',
  imports: [ToolbarModule, TooltipModule, SplitterModule, QuotationHeaderComponent, QuotationFormWrapperComponent, ChatDialogComponent, ButtonComponent],
  templateUrl: './edit-quotation.component.html',
  styleUrl: './edit-quotation.component.scss',
  providers: [QuotationFormService, LedgerMapperService]
})
export class EditQuotationComponent implements OnInit, OnDestroy {
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  _layoutService = inject(LayoutService);
  _quotationService = inject(QuotationService);
  _route = inject(ActivatedRoute);
  _router = inject(Router);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  _formService = inject(QuotationFormService);
  _localStorageService = inject(LocalStorageService);
  private readonly destroy$ = new Subject<void>();
  permissions = {
    canEdit: false
  };
  buttonType = EButtonType;
  quotationId: number | null = null;
  responseData!: IQuotation;
  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  ngOnInit() {
    this._formService.isEditing = true;
    this.quotationId = this._route.snapshot.params['quotationId'];
    this._layoutService.onHideMenu();
    if (!this.quotationId) {
      this._router.navigate(['/quotation/list/']);
      this._messageService.add({ severity: 'error', summary: 'QuotationId is not valid', life: 3000 });
    } else {
      this._store.select(selectPermissions).subscribe((permissions) => {
        this.permissions.canEdit = this._permissionService.hasPermission(permissions.permissions, 'Quotation Inbox', 'Edit');
      });
      this._quotationService.getQuotationById(this.quotationId).subscribe({
        next: (res) => {
          this.responseData = res.data;
          const isReadonly = this.responseData.processStatus === EQuotationStatus.INVOICE_GENERATED || !this.permissions.canEdit;
          this._formService.patchFormValue(this.responseData, isReadonly);
          this._formService.toggleFields(['seriesName'], false, false);
        },
        error: (err) => {
          this._router.navigate(['/quotation/list/inbox']);
          this._messageService.add({ severity: 'error', summary: err.error.message, life: 3000 });
        }
      });
    }
  }
  onSaveClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this._quotationService.updateQuotation(value).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/quotation/list/']);
            this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Quotation update unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this._formService.quotationForm);
    }
  }

  isInvoiceEditable() {
    return this.responseData?.processStatus !== EQuotationStatus.INVOICE_GENERATED;
  }

  chat() {
    this.chatConfig = {
      display: true,
      entityName: 'originalQuotationId',
      id: this.responseData.originalQuotationId,
      type: ECommentType.QUOTATION
    };
  }
  onDialogClosed(flag: boolean) {
    this.chatConfig.display = flag;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

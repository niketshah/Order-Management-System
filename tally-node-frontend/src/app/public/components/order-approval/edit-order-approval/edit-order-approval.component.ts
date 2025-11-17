import { Component, inject, OnDestroy } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { OrderApprovalHeaderComponent } from '../order-approval-sub-components/order-approval-header/order-approval-header.component';
import { OrderApprovalFormWrapperComponent } from '../order-approval-sub-components/order-approval-form-wrapper/order-approval-form-wrapper.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { OrderApprovalFormService } from '../../../services/order-approval-form.service';
import { Subject } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { LayoutService } from '../../../../layout/service/layout.service';
import { OrderApprovalService } from '../../../services/order-approval.service';
import { MessageService } from 'primeng/api';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IOrderApproval } from '../../../models/order-approval.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { LedgerMapperService } from '../../../../accomation/services/ledger-mapper.service';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { CommonConstant } from '../../../../shared/constant/common.constant';
import { PermissionService } from '../../../../accomation/services/permission.service';
import { ERoleModules, ERoleOperations } from '../../../../shared/models/common.model';

@Component({
  selector: 'app-edit-order-approval',
  imports: [ToolbarModule, TooltipModule, OrderApprovalHeaderComponent, OrderApprovalFormWrapperComponent, ButtonComponent],
  templateUrl: './edit-order-approval.component.html',
  styleUrl: './edit-order-approval.component.scss',
  providers: [OrderApprovalFormService, LedgerMapperService]
})
export class EditOrderApprovalComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  _router = inject(Router);
  _route = inject(ActivatedRoute);
  _layoutService = inject(LayoutService);
  _orderApprovalService = inject(OrderApprovalService);
  _messageService = inject(MessageService);
  _formService = inject(OrderApprovalFormService);
  _messageHandlerService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  _permissionService = inject(PermissionService);
  responseData!: IOrderApproval;
  buttonType = EButtonType;
  _store = inject(Store);

  permissions = {
    canEdit: false,
    canApprove: false
  };
  orderApprovalId: number | null = null;

  ngOnInit() {
    this.orderApprovalId = this._route.snapshot.params['orderApprovalId'];
    this._layoutService.onHideMenu();
    if (!this.orderApprovalId) {
      this._router.navigate(['/public/order-approval/list']);
      this._messageHandlerService.handleError({ error: { message: 'orderApprovalId is not valid' } });
    } else {
      if (this._localStorageService.getAppName() === CommonConstant.APP_NAME.PUBLIC_ORDER_APPROVAL) {
        this.permissions.canEdit = true;
      } else {
        this._store.select(selectPermissions).subscribe((permissions) => {
          this.permissions.canEdit = this._permissionService.hasPermissionInList(permissions.permissions, new Set([ERoleModules.ORDER_APPROVAL_INBOX]), ERoleOperations.EDIT);
          this.permissions.canApprove = this._permissionService.hasPermissionInList(permissions.permissions, new Set([ERoleModules.ORDER_APPROVAL_INBOX]), ERoleOperations.ADD);
        });
      }
      this._orderApprovalService.getOrderApprovalById(this.orderApprovalId).subscribe({
        next: (res) => {
          this.responseData = res.data;
          this._formService.patchFormValue(this.responseData, false);
        },
        error: (err) => {
          this._router.navigate(['/public/order-approval/list']);
          this._messageHandlerService.handleError(err);
        }
      });
    }
  }

  onSaveClick() {
    const value = this._formService.buildOrderApprovalPayload();
    this._orderApprovalService.updateOrderApproval(value).subscribe({
      next: (res) => {
        if (res.statusCode == 200) {
          this._router.navigate(['/public/order-approval/list']);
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

  isOrderEditable() {
    return true;
  }

  onApproveClick() {
    if (this._formService.isFormValid(this._messageService)) {
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { Component, DestroyRef, inject } from '@angular/core';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { TableComponent } from '../../common/table/table.component';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { FormBuilder } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { PermissionService } from '../../../services/permission.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { ETableFieldType, ITableColumn, ModalData } from '../../../../shared/models/common.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { AddEditRuleComponent } from './add-edit-rule/add-edit-rule.component';
import { RulesService } from '../../../services/rules.service';
import { IRules } from '../../../../shared/models/rules.model';

@Component({
  selector: 'app-manage-rule',
  imports: [DialogModule, ToolbarModule, ButtonComponent, SearchComponent, TableComponent, AddEditRuleComponent],
  templateUrl: './manage-rule.component.html',
  styleUrl: './manage-rule.component.scss'
})
export class ManageRuleComponent {
  _fb = inject(FormBuilder);
  _store = inject(Store);
  appConfig = new AppConfig(this._fb);
  _permissionService = inject(PermissionService);
  _messageHandler = inject(MessageHandlerService);
  _ruleService = inject(RulesService);
  $destroyRef = inject(DestroyRef);
  totalRecords: number = 0;
  deleteDialog: boolean = false;
  recordToDelete: IRules | null = null;
  filteredData: IRules[] = [];
  ruleData: IRules[] = [];
  buttonType = EButtonType;
  modalData: ModalData<IRules> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Rule'
  };

  columns: ITableColumn[] = [
    { field: 'category.name', header: 'Category Name', type: ETableFieldType.TEXT },
    { field: 'fromAmount', header: 'Amount From', type: ETableFieldType.TEXT },
    { field: 'toAmount', header: 'Amount To', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATETIME },
    { field: 'createdByUser.displayName', header: 'Created by', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit Category',
          onClick: (data: IRules) => this.onEdit(data)
        },
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Delete Category',
          onClick: (data: any) => this.onDelete(data)
        }
      ]
    }
  ];

  ngOnInit(): void {
    this.fetchPermission();
    this.getRulesData();
  }
  fetchPermission() {
    this._store
      .select(selectPermissions)
      .pipe(takeUntilDestroyed(this.$destroyRef))
      .subscribe((permissions: IPermissionStore) => {
        this.checkPermissions(permissions);
      });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Rule', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Rule', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Rule', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Rule', 'Delete');
  }

  getRulesData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._ruleService.getAllRules(params).subscribe({
      next: ({ data, totalCount }) => {
        console.log(data);
        this.ruleData = data;
        this.filteredData = [...this.ruleData];
        this.totalRecords = totalCount;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }

  onAdd(): void {
    this.modalData = {
      showModal: true,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Add Rule'
    };
  }

  onEdit(data: IRules): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: data,
      modalHeader: 'Edit Rule'
    };
  }

  onclose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getRulesData();
  }

  onDelete(rowData: IRules): void {
    this.deleteDialog = true;
    this.recordToDelete = rowData;
  }

  onConfirmDelete() {
    if (!this.recordToDelete) return;
    this._ruleService.deleteRule(this.recordToDelete.id).subscribe({
      next: ({ message }) => {
        this._messageHandler.handleSuccess(message);
        this.recordToDelete = null;
        this.deleteDialog = false;
        this.getRulesData();
      },
      error: (error) => {
        this._messageHandler.handleError(error);
      }
    });
  }

  filterGlobal(event: string) {
    this.filteredData = this.ruleData.filter((item) => {
      return item.category.name.toLowerCase().includes(event) || item.createdByUser?.displayName.toLowerCase().includes(event);
    });
  }
}

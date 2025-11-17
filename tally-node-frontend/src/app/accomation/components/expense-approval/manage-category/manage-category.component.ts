import { Component, DestroyRef, inject } from '@angular/core';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { ToolbarModule } from 'primeng/toolbar';
import { TableComponent } from '../../common/table/table.component';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EStatus, ETableFieldType, ITableColumn, ModalData } from '../../../../shared/models/common.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { DialogModule } from 'primeng/dialog';
import { AddEditCategoryComponent } from './add-edit-category/add-edit-category.component';
import { CategoryService } from '../../../services/category.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ICategory, ICreateCategoryPayload } from '../../../../shared/models/category.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-manage-category',
  imports: [ToolbarModule, SearchComponent, TableComponent, ButtonComponent, DialogModule, AddEditCategoryComponent],
  templateUrl: './manage-category.component.html',
  styleUrl: './manage-category.component.scss'
})
export class ManageCategoryComponent {
  _fb = inject(FormBuilder);
  _store = inject(Store);
  appConfig = new AppConfig(this._fb);
  _permissionService = inject(PermissionService);
  _categoryServices = inject(CategoryService);
  _messageHandler = inject(MessageHandlerService);
  _confirmationService = inject(ConfirmationService);
  $destroyRef = inject(DestroyRef);
  totalRecords: number = 0;
  filteredData: ICategory[] = [];
  categoryData: ICategory[] = [];
  buttonType = EButtonType;
  modalData: ModalData<ICreateCategoryPayload> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Category'
  };
  columns: ITableColumn[] = [
    { field: 'name', header: 'Category Name', type: ETableFieldType.TEXT },
    { field: 'expenseApprovalsCount', header: 'Invoice Count', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATETIME },
    { field: 'createdByUser.displayName', header: 'Created by', type: ETableFieldType.TEXT },
    { field: 'status', header: 'Status', type: ETableFieldType.STATUS },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit Category',
          onClick: (data: ICategory) => this.onEdit(data)
        },
        {
          buttonType: EButtonType.INACTIVE,
          tooltipText: 'Deactivate Category',
          condition: (data: ICategory) => data.status === EStatus.ACTIVE,
          onClick: (data: ICategory) => this.activeInActive(data, EStatus.DEACTIVE)
        },
        {
          buttonType: EButtonType.ACTIVE,
          tooltipText: 'Active Category',
          condition: (data: ICategory) => data.status === EStatus.DEACTIVE,
          onClick: (data: ICategory) => this.activeInActive(data, EStatus.ACTIVE)
        }
      ]
    }
  ];
  ngOnInit(): void {
    this.fetchPermission();
    this.getCategoryData();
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
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Category', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Category', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Category', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Expense Approval Manage Category', 'Delete');
  }

  getCategoryData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._categoryServices.getAllCategories(params).subscribe({
      next: ({ data, totalCount }) => {
        this.categoryData = data;
        this.filteredData = [...this.categoryData];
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
      modalHeader: 'Add Category'
    };
  }

  onEdit(data: ICreateCategoryPayload): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: data,
      modalHeader: 'Edit Category'
    };
  }

  onclose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getCategoryData();
  }

  activeInActive(data: ICategory, status: EStatus) {
    this._confirmationService.confirm({
      message: `Are you sure you want to ${status} category?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      closable: false,
      accept: () => {
        this._categoryServices.activeInActiveCategory(data.id, status).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.getCategoryData();
          },
          error: (error) => this._messageHandler.handleError(error)
        });
        this.getCategoryData();
      },
      reject: () => {}
    });
  }

  filterGlobal(event: string) {
    this.filteredData = this.categoryData.filter((item) => {
      return item.name.toLowerCase().includes(event) || item.createdByUser?.displayName.toLowerCase().includes(event);
    });
  }
}

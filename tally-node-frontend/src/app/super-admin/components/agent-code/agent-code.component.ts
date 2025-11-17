import { Component, inject } from '@angular/core';
import { TablePageEvent } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { DialogModule } from 'primeng/dialog';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { EButtonType } from '../../../shared/models/button.model';
import { ETableFieldType, ITableColumn, ModalData } from '../../../shared/models/common.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { AddEditAgentCodeComponent } from './add-edit-agent-code/add-edit-agent-code.component';
import { IAgentCodes, IAssignUserForm } from '../../../shared/models/agentCode.model';
import { AgentCodeService } from '../../services/agent-code.service';
import { InputSelectComponent } from '../../../shared/components/input-select/input-select.component';
import { AdminUsersService } from '../../services/admin-users.service';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { TableComponent } from '../../../accomation/components/common/table/table.component';

@Component({
  selector: 'app-agent-code',
  imports: [ToolbarModule, TableComponent, ButtonComponent, SearchComponent, DialogModule, AddEditAgentCodeComponent, InputSelectComponent, ReactiveFormsModule],
  templateUrl: './agent-code.component.html',
  styleUrl: './agent-code.component.scss'
})
export class AgentCodeComponent {
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);
  _messageHandler = inject(MessageHandlerService);
  _agentCodeService = inject(AgentCodeService);
  _adminUserService = inject(AdminUsersService);
  buttonType = EButtonType;
  _store = inject(Store);
  _adminPermissionService = inject(AdminPermissionService);
  deleteDialog: boolean = false;
  recordToDelete: IAgentCodes | null = null;
  agentCodeData: IAgentCodes[] = [];
  filteredData: IAgentCodes[] = [];
  selectedRows: IAgentCodes[] = [];
  modalData: ModalData<IAgentCodes> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add User'
  };
  showAssignUserModal: boolean = false;
  assignUserForm: FormGroup<IAssignUserForm> = this._fb.group<IAssignUserForm>({
    userIds: this._fb.control(null),
    agentCodeId: this._fb.control(null, Validators.required)
  });
  userList: { id: number; displayName: string }[] = [];
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy = true;

  columns: ITableColumn[] = [
    { field: 'name', header: 'Name', type: ETableFieldType.TEXT, sortable: true },
    { field: 'agentCode', header: 'Agent Code', type: ETableFieldType.TEXT },
    { field: 'description', header: 'Description', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE, sortable: true },
    { field: 'createdByUser.displayName', header: 'Created By', type: ETableFieldType.TEXT },
    { field: 'organizationCount', header: 'Organization Attached', type: ETableFieldType.TEXT },
    { field: 'usersCount', header: 'Users', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit Agent code',
          onClick: (data) => this.onEdit(data)
        },
        {
          buttonType: EButtonType.ASSIGN_USERS,
          tooltipText: 'Assign User',
          onClick: (data) => this.onAssignUsers(data)
        },
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Delete Agent Code',
          onClick: (data) => this.onDelete(data)
        }
      ]
    }
  ];

  ngOnInit() {
    this.getModulesData();
    this.getUserList();
    this.fetchPermission();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'agent_code', 'enable');
    this.appConfig.permissionAddOrUpload = this._adminPermissionService.hasPermission(permissions.permissions, 'agent_code', 'add');
    this.appConfig.permissionEdit = this._adminPermissionService.hasPermission(permissions.permissions, 'agent_code', 'edit');
    this.appConfig.permissionDelete = this._adminPermissionService.hasPermission(permissions.permissions, 'agent_code', 'delete');
  }

  getControl(controlName: keyof IAssignUserForm): FormControl {
    return this.assignUserForm.get(controlName) as FormControl;
  }

  getModulesData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._agentCodeService.getAllCodes(params).subscribe({
      next: ({ data, totalCount }) => {
        this.agentCodeData = data;
        this.filteredData = [...this.agentCodeData];
        this.totalRecords = totalCount;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }

  getUserList() {
    this._adminUserService.getAdminUsersList().subscribe({
      next: ({ data }) => {
        this.userList = data;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }

  filterGlobal(event: string): void {
    this.filteredData = this.agentCodeData.filter((item) => {
      return item.name.toLowerCase().includes(event) || item.createdByUser?.displayName.toLowerCase().includes(event);
    });
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getModulesData();
  }

  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getModulesData();
  }
  onAdd(): void {
    this.modalData = {
      showModal: true,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Add Agent Code'
    };
  }
  onEdit(rowData: IAgentCodes): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: rowData,
      modalHeader: 'Edit Agent Code'
    };
  }
  onView(rowData: IAgentCodes): void {
    this.modalData = {
      showModal: true,
      mode: 'view',
      editInfo: rowData,
      modalHeader: 'View Agent Code'
    };
  }
  onDelete(rowData: IAgentCodes): void {
    this.deleteDialog = true;
    this.recordToDelete = rowData;
  }

  onclose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getModulesData();
  }

  onAssignUsers(code: IAgentCodes) {
    this.showAssignUserModal = true;
    const selectedIds = code.attachedUsers.map((user) => user.id);
    this.getControl('agentCodeId').setValue(code.id);
    this.getControl('userIds').setValue(selectedIds);
  }

  onConfirmDelete() {
    if (!this.recordToDelete) return;
    this._agentCodeService.deleteAgentCode(this.recordToDelete.id).subscribe({
      next: ({ message }) => {
        this._messageHandler.handleSuccess(message);
        this.recordToDelete = null;
        this.deleteDialog = false;
        this.getModulesData();
      },
      error: (error) => {
        this._messageHandler.handleError(error);
      }
    });
  }

  OnConfirmAdd() {
    if (!this.assignUserForm.valid) {
      this._messageHandler.handleError('Please select at least one user');
      this.assignUserForm.markAllAsTouched();
      return;
    }
    const payload = this.assignUserForm.getRawValue();
    this._agentCodeService.assignAgentCodeToUser(payload).subscribe({
      next: ({ message }) => {
        this._messageHandler.handleSuccess(message);
        this.showAssignUserModal = false;
        this.assignUserForm.reset();
        this.getModulesData();
      },
      error: (error) => {
        this._messageHandler.handleError(error);
      }
    });
  }
}

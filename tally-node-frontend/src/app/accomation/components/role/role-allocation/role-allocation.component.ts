import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { MultiSelectModule } from 'primeng/multiselect';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { IRoleAllocationModel } from '../../../../shared/models/role.model';
import { RoleService } from '../../../services/role.service';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FloatLabelModule } from 'primeng/floatlabel';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { TooltipModule } from 'primeng/tooltip';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { PermissionService } from '../../../services/permission.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-role-allocation',
  imports: [
    CommonModule,
    ToolbarModule,
    TableModule,
    InputTextModule,
    CardModule,
    MultiSelectModule,
    DialogModule,
    IconFieldModule,
    InputIconModule,
    ReactiveFormsModule,
    FloatLabelModule,
    InputComponent,
    TooltipModule,
    ButtonComponent
  ],
  templateUrl: './role-allocation.component.html',
  styleUrl: './role-allocation.component.scss'
})
export class RoleAllocationComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _roleService = inject(RoleService);
  private readonly _messageService = inject(MessageService);
  private readonly _permissionService = inject(PermissionService);
  private readonly _store = inject(Store);

  editRoleAllocationForm!: FormGroup;
  roleAllocationDialog: boolean = false;
  roleAllocationData: IRoleAllocationModel[] = [];
  filteredData: IRoleAllocationModel[] = [];
  roleData: any[] = [];
  rowData: any;
  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;

  ngOnInit() {
    this.getRoleAllocationData(null);
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }
  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Manage User Permission', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Manage User Permission', 'Enable');
  }
  getRoleAllocationData(companyId: any) {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (companyId) params += `&companyId=${companyId}`;

    this._roleService.getRoleAllocation(params).subscribe({
      next: (response: any) => {
        this.roleAllocationData = response.data;
        this.filteredData = [...this.roleAllocationData];
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error: any) => this.handleError(error)
    });
  }

  getRole() {
    this._roleService.getRole('').subscribe({
      next: (response: any) => {
        if (response.data && Array.isArray(response.data)) {
          this.roleData = response.data.map((e: any) => ({
            id: e.id,
            name: e.name
          }));
        }
      },
      error: (error) => this.handleError(error)
    });
  }

  filterGlobal($event: any) {
    const input = $event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.filteredData = this.roleAllocationData.filter((item) => {
      // Check if displayName or businessName in userCompany matches the search value
      return (
        item.businessName.toLowerCase().includes(value) ||
        item.email.toLowerCase().includes(value) ||
        item.roleName.toLowerCase().includes(value) ||
        item.userType.toLowerCase().includes(value)
      );
    });
  }

  openEditDialog(rowData: any) {
    this.roleAllocationDialog = true;
    this.rowData = rowData;
    this.getRole();
    this.initForms();

    this.editRoleAllocationForm.patchValue({
      companyName: rowData.businessName,
      userName: rowData.displayName,
      allocateRole: rowData.nonDefaultIds
    });
  }

  private initForms() {
    this.editRoleAllocationForm = this._fb.group({
      companyName: [{ value: null, disabled: true }, [Validators.required]],
      userName: [{ value: null, disabled: true }, [Validators.required]],
      allocateRole: [null]
    });
  }

  onSubmit() {
    if (this.editRoleAllocationForm.valid) {
      const formData = this.editRoleAllocationForm.value;

      const removeRole = this.rowData.nonDefaultIds.filter((e1: any) => !formData.allocateRole.includes(e1));

      const newRole = formData.allocateRole.filter((e1: any) => !this.rowData.nonDefaultIds.includes(e1));

      const newformData = {
        userId: this.rowData.userId,
        companyId: this.rowData.companyId,
        addRole: newRole.map((e: any) => {
          return e.id;
        }),
        removeRole: removeRole.map((e: any) => {
          return e.id;
        })
      };

      this.saveRoleAllocation(newformData);
    } else {
      markFormGroupTouched(this.editRoleAllocationForm);
    }
  }

  onSort(event: any) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getRoleAllocationData(null);
  }

  onPageChange(event: any) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getRoleAllocationData(null);
  }

  private handleError(error: any) {
    const errorMessage = error.error && error.error.message ? error.error.message : 'Something went wrong. Please contact your administrator';
    this._messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }

  getEditRoleAllocationForm(controlName: string): FormControl {
    return this.editRoleAllocationForm.get(controlName)! as FormControl;
  }

  private saveRoleAllocation(body: any) {
    this._roleService.saveRoleAllocation(body).subscribe({
      next: (response: any) => {
        this.handleSuccess(response.message);
        this.roleAllocationDialog = false;
        this.getRoleAllocationData(null);
      },
      error: (error) => {
        this.handleError(error);
      }
    });
  }

  private handleSuccess(response: any) {
    this._messageService.add({
      severity: 'info',
      summary: 'Successful',
      detail: response,
      life: 3000
    });
  }
}

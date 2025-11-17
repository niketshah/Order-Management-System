import { Component, inject, OnInit } from '@angular/core';
import { CompanyService } from '../../services/company.service';
import { SetUpGuideComponent } from '../common/set-up-guide/set-up-guide.component';
import { DashboardService } from '../../../shared/services/dashboard.service';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { IDashboard } from '../../../shared/models/dashboard.model';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { EApproverUserRole, IPageChange, IResponsePayload, userTypes } from '../../../shared/models/common.model';
import { LocalStorageService } from '../../../shared/services/localstorage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { PermissionService } from '../../services/permission.service';

@Component({
  selector: 'app-dashboard',
  imports: [SetUpGuideComponent, TableModule, ToolbarModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  _route = inject(ActivatedRoute);
  _fb = inject(FormBuilder);
  _companyService = inject(CompanyService);
  _dashboardService = inject(DashboardService);
  _permissionService = inject(PermissionService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  appConfig = new AppConfig(this._fb);
  _store = inject(Store);
  userType!: string;
  orgId!: string | null;
  setUpGuide: boolean = false;
  companyTransactionData: IDashboard[] = [];
  superAdmin: userTypes = userTypes.SUPER_ADMIN;
  showSales: Boolean = false;
  showExpense: Boolean = false;
  showBank: Boolean = false;
  ngOnInit(): void {
    this.userType = this._localStorageService.getUserType();
    const role = this._localStorageService.getUserRole();
    if (role !== EApproverUserRole.APPROVER && role !== EApproverUserRole.CATEGORIZER && role !== EApproverUserRole.UPLOADER) {
      this.fetchCompanyTransaction();
    }
    this.fetchPermission();
    this.orgId = this._route.snapshot.queryParamMap.get('organizationId');
    if (this.userType !== this.superAdmin) {
      this.getCompanyData();
    }
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.showSales = this._permissionService.hasPermission(permissions.permissions, 'Sales', 'Enable');
    this.showExpense = this._permissionService.hasPermission(permissions.permissions, 'Expense', 'Enable');
    this.showBank = this._permissionService.hasPermission(permissions.permissions, 'Bank', 'Enable');
  }

  getCompanyData() {
    this._companyService.getCompanyData('').subscribe({
      next: (response: any) => {
        const companyList = response.data;
        if (!companyList?.length) {
          this.setUpGuide = true;
        }
      },
      error: (error) => {}
    });
  }

  fetchCompanyTransaction() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.orgId) {
      params += `&organizationId=${this.orgId}`;
    }
    this._dashboardService.getCompanyTransaction(params).subscribe({
      next: (response: IResponsePayload<IDashboard[]>) => {
        this.companyTransactionData = response.data;
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  navigateAdminDash() {}

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.fetchCompanyTransaction();
  }
}

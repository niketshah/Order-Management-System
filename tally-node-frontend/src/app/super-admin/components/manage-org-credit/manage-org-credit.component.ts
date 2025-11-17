import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { EButtonType } from '../../../shared/models/button.model';
import { IPageSort, IPageChange, IResponsePayload, ITableColumn, ETableFieldType, IOrganizationCompany } from '../../../shared/models/common.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { AdminOrganizationService } from '../../services/admin-organization.service';
import { IExtendPlanDate, IManageOrgBusiness, IManageOrgCredit, IOrganizationPlanHistory, IOrgCreditHistory, IOrgPlan } from '../../model/org-plan.model';
import { InputComponent } from '../../../shared/components/input/input.component';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { markFormGroupTouched } from '../../../shared/utilities/general';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ExportDataService } from '../../../shared/services/export-data.service';
import saveAs from 'file-saver';
import { UtilityService } from '../../../accomation/services/utility.service';
import { SelectModule } from 'primeng/select';
import { AgentCodeService } from '../../services/agent-code.service';
import { IAgentCodeList } from '../../../shared/models/agentCode.model';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { ILeadForm } from '../../../shared/models/lead.model';
import { BadgeModule } from 'primeng/badge';
import { DividerModule } from 'primeng/divider';
import { Plan } from '../../../shared/models/plan.model';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { PlanCardComponent } from '../../../shared/components/plan-card/plan-card.component';
import { TableComponent } from '../../../accomation/components/common/table/table.component';
import { IDateFilterForm } from '../../model/common.model';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { InputSelectComponent } from '../../../shared/components/input-select/input-select.component';
import { IOCRProviders } from '../../../shared/models/lookupMasterData.model';
import { EOcrProviderType } from '../../../shared/models/ocr-provider.model';

@Component({
  selector: 'app-manage-org-credit',
  imports: [
    TableComponent,
    ToolbarModule,
    ButtonComponent,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    BadgeModule,
    DividerModule,
    FormsModule,
    SelectModule,
    ToggleSwitchModule,
    DialogModule,
    ReactiveFormsModule,
    ToggleButtonModule,
    CommonModule,
    InputComponent,
    SelectButtonModule,
    SearchComponent,
    PlanCardComponent,
    InputSelectComponent
  ],
  templateUrl: './manage-org-credit.component.html',
  styleUrl: './manage-org-credit.component.scss'
})
export class ManageOrgCreditComponent implements OnInit {
  _fb = inject(FormBuilder);
  _utilityService = inject(UtilityService);
  _store = inject(Store);
  _adminPermissionService = inject(AdminPermissionService);
  _agentCodeService = inject(AgentCodeService);
  _exportDataService = inject(ExportDataService);
  _messageHandlerService = inject(MessageHandlerService);
  _adminOrganizationService = inject(AdminOrganizationService);
  appConfig = new AppConfig(this._fb);
  plans: Plan[] = [];
  manageCreditForm!: FormGroup;
  extendOrgDateForm!: FormGroup;
  manageOrgBusinessForm!: FormGroup;
  buttonType = EButtonType;

  orgPlanData: IOrgPlan[] = [];
  filteredData: IOrgPlan[] = [];
  options: IAgentCodeList[] = [];
  ocrOptions: IOCRProviders[] = [];
  orgCreditHistory: IOrgCreditHistory[] = [];
  organizationCompanies: IOrganizationCompany[] = [];
  filteredCompanies: IOrganizationCompany[] = [];
  orgPlanHistoryData: IOrganizationPlanHistory[] = [];

  filterDialog: boolean = false;
  showLeadDialog: boolean = false;
  addManageDialog: boolean = false;
  confirmPlanDialog: boolean = false;
  extendOrgDateDialog: boolean = false;
  showManagePlanDialog: boolean = false;
  isExpiredWithInMonth: boolean = false;
  showPlanHistoryDialog: boolean = false;
  orgCreditHistoryDialog: boolean = false;
  manageOrgBusinessDialog: boolean = false;
  showCompanyDialog: boolean = false;

  selectedPlan: Plan | null = null;
  selectedOrg: IOrgPlan | null = null;

  leadForm: FormGroup<ILeadForm> = this._fb.group<ILeadForm>({
    id: this._fb.control(null),
    leadName: this._fb.control(null, [Validators.required, Validators.pattern(/^(?!\s*$).+/)]),
    leadEmail: this._fb.control(null, [Validators.required, Validators.email]),
    leadPhone: this._fb.control(null, [Validators.required, Validators.pattern(/^\d{10}$/)]),
    crmLink: this._fb.control(null, Validators.required),
    gst: this._fb.control(null)
  });

  orgId!: number;
  orgCredit!: number;
  totalRecords: number = 0;
  planHistoryTotalRecords: number = 0;
  orgCreditHistoryTotalRecords: number = 0;
  organizationCompaniesTotal: number = 0;

  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy: boolean = true;

  switchOption: { label: string; value: boolean }[] = [
    { label: 'Credit', value: true },
    { label: 'Debit', value: false }
  ];

  columns: ITableColumn[] = [
    { field: 'name', header: 'Name', type: ETableFieldType.TEXT },
    { field: 'createdByUser.email', header: 'Email', type: ETableFieldType.TEXT },
    {
      field: 'agentCode.agentCode',
      header: 'Agent Code',
      type: ETableFieldType.TEXT,
      editable: true,
      dropdownOptions: this.options,
      dropdownLabelField: 'agentCode',
      dropdownValueField: 'agentCode'
    },
    { field: 'organizationPlanBalance.creditBalance', header: 'Remaining Credit', type: ETableFieldType.TEXT },
    { field: 'organizationPlanHistory.plan.name', header: 'Active Plan', type: ETableFieldType.TEXT },
    { field: 'organizationPlanHistory.endDate', header: 'Plan Expiry Date', type: ETableFieldType.DATE },
    { field: 'organizationPlanHistory.daysRemaining', header: 'Remaining Days', type: ETableFieldType.TEXT },
    {
      field: 'ocrProvider.id',
      placeholderField: 'ocrProvider.displayName',
      header: 'Invoice OCR Provider',
      type: ETableFieldType.TEXT,
      editable: true,
      dropdownOptions: this.ocrOptions,
      dropdownLabelField: 'displayName',
      dropdownValueField: 'id'
    },
    {
      field: 'bankOcrProvider.id',
      placeholderField: 'bankOcrProvider.displayName',
      header: 'Bank OCR Provider',
      type: ETableFieldType.TEXT,
      editable: true,
      dropdownOptions: this.ocrOptions,
      dropdownLabelField: 'displayName',
      dropdownValueField: 'id'
    },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.SET_OFF,
          tooltipText: 'Manage Plan',
          condition: () => this.appConfig.permissionEdit,
          onClick: (data) => this.managePlan(data)
        },
        {
          buttonType: EButtonType.RULE,
          tooltipText: 'Manage User & Business',
          condition: () => this.appConfig.permissionEdit,
          onClick: (data) => this.manageOrgBusiness(data)
        },
        {
          buttonType: EButtonType.CALENDER,
          tooltipText: 'Manage Plan Date',
          condition: () => this.appConfig.permissionEdit,
          onClick: (data) => this.extendOrgDate(data)
        },
        {
          buttonType: EButtonType.CREDIT,
          tooltipText: 'Manage Credit',
          condition: () => this.appConfig.permissionEdit,
          onClick: (data) => this.manageCredit(data)
        },
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Update Lead',
          condition: () => this.appConfig.permissionEnable,
          onClick: (data) => this.editOrganization(data)
        },
        {
          buttonType: EButtonType.HISTORY,
          tooltipText: 'View Plan History',
          condition: () => this.appConfig.permissionEdit,
          onClick: (data) => this.showPlanHistory(data.organizationPlanHistory)
        },
        {
          buttonType: EButtonType.HISTORY,
          tooltipText: 'View Credit Transaction History',
          condition: () => this.appConfig.permissionEdit,
          onClick: (data) => this.onCreditHistory(data.organizationPlanBalance?.[0]?.id)
        },
        {
          buttonType: EButtonType.VIEW,
          tooltipText: 'View Companies',
          condition: () => this.appConfig.permissionEnable,
          onClick: (row) => this.viewCompanies(row)
        }
      ]
    }
  ];

  planHistoryColumns: ITableColumn[] = [
    { field: 'plan.name', header: 'Plan', type: ETableFieldType.TEXT },
    { field: 'plan.amount', header: 'Amount', type: ETableFieldType.TEXT },
    { field: 'plan.planType', header: 'Plan Type', type: ETableFieldType.TEXT },
    { field: 'plan.status', header: 'Status', type: ETableFieldType.TEXT },
    { field: 'razorPayOrderHistoryId', header: 'Order ID', type: ETableFieldType.TEXT },
    { field: 'planId', header: 'Payment ID', type: ETableFieldType.TEXT },
    { field: 'endDate', header: 'End Date', type: ETableFieldType.DATE },
    { field: 'daysRemaining', header: 'Days Remaining', type: ETableFieldType.TEXT }
  ];

  planCreditHistoryColumns: ITableColumn[] = [
    { field: 'creditValue', header: 'Credit Value', type: ETableFieldType.TEXT },
    { field: 'closingCredit', header: 'Closing Credit', type: ETableFieldType.TEXT },
    { field: 'transactionType', header: 'Transaction Type', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE },
    { field: 'createdByUser.displayName', header: 'Created By', type: ETableFieldType.TEXT }
  ];
  companyColumns: ITableColumn[] = [
    { field: 'businessName', header: 'Business Name', type: ETableFieldType.TEXT },
    { field: 'tallyCompanyName', header: 'Tally Company Name', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Unmap Tally Company',
          condition: (row) => !!row.tallyCompanyName && this.appConfig.permissionEdit,
          onClick: (data) => this.unmapTallyCompany(data)
        }
      ]
    }
  ];

  ngOnInit(): void {
    this._adminOrganizationService.getAllOcrProviders().subscribe({
      next: (res) => {
        this.ocrOptions.splice(0, this.options.length, ...res.data);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });

    this._agentCodeService.getAllCodesList().subscribe({
      next: (response) => {
        this.options.splice(0, this.options.length, ...response.data);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
    this.initForms();
    this.getOrgPlan();
    this.fetchPermission();
    this.filterFormInit();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'organization', 'enable');
    this.appConfig.permissionEdit = this._adminPermissionService.hasPermission(permissions.permissions, 'organization', 'edit');
  }

  // Initialize Empty Form
  private initForms() {
    this.manageCreditForm = this._fb.group({
      isAssign: [true, Validators.required],
      creditBalance: [null, Validators.required]
    });

    this.extendOrgDateForm = this._fb.group({
      id: [null, Validators.required],
      planId: [null, Validators.required],
      oldDate: [null, Validators.required],
      newDate: [null, Validators.required]
    });

    this.manageOrgBusinessForm = this._fb.group({
      noOfUser: [null, Validators.required],
      noOfBusiness: [null, Validators.required]
    });
  }

  // Add One Day
  addOneDay = (date: Date) => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + 1);
    return newDate;
  };

  // Get Prg Plan Data
  getOrgPlan() {
    let params: string = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    const filters = this.appConfig.filterForm?.value || {};
    const filterKeys = Object.keys(filters).filter((k) => filters[k] !== '' && filters[k] != null);
    filterKeys.forEach((key) => {
      params += `&${key}=${encodeURIComponent(filters[key])}`;
    });
    if (this.appConfig.filterPage.filterSearch) params += `&searchTerm=${encodeURIComponent(this.appConfig.filterPage.filterSearch)}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;
    if (this.isExpiredWithInMonth) params += '&expiredWithInMonth=true';
    this._adminOrganizationService.getOrgPlan(params).subscribe({
      next: (response) => {
        if (this.appConfig.filterPage.exportData) {
          this.download(response as unknown as Blob);
        } else {
          const currentDate = new Date();
          const orgData = response.data as unknown as IOrgPlan[];
          this.orgPlanData = orgData.map((org) => {
            org.organizationPlanHistory.forEach((planHistory) => {
              const endDate = new Date(planHistory.endDate);
              const timeDiff = endDate.getTime() - currentDate.getTime();
              const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

              planHistory.daysRemaining = daysRemaining > 0 ? daysRemaining : `Expired (${daysRemaining})`;
            });

            return org;
          });
          this.totalRecords = response.totalCount;
          this.filteredData = [...this.orgPlanData];
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  // Common Form Control
  getFormControls(controlName: string, form: FormGroup): FormControl {
    return form.get(controlName) as FormControl;
  }

  //  Manage Organization User and Company
  manageOrgBusiness(org: IOrgPlan) {
    this.orgId = org.id;
    this.getOrgBusiness();
  }

  getOrgBusiness() {
    this._adminOrganizationService.getOrgBusiness(this.orgId).subscribe({
      next: (response) => {
        const { noOfUser, noOfBusiness } = response.data?.organizationPlanBalance;
        this.manageOrgBusinessForm.patchValue({ noOfUser, noOfBusiness });
        this.manageOrgBusinessDialog = true;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  manageOrgBusinessSubmit() {
    if (this.manageOrgBusinessForm.valid) {
      const formData = this.manageOrgBusinessForm.value;
      const body: IManageOrgBusiness = {
        orgId: this.orgId,
        noOfUser: formData.noOfUser,
        noOfBusiness: formData.noOfBusiness
      };

      this._adminOrganizationService.manageOrgBusiness(body).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          this.manageOrgBusinessDialog = false;
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this.manageOrgBusinessForm);
    }
  }

  // Manage Org Credit Btn Event
  manageCredit(orgPlan: IOrgPlan) {
    this.orgId = orgPlan.id;
    this.orgCredit = orgPlan?.organizationPlanBalance[0]?.creditBalance;
    this.addManageDialog = true;
  }

  // Manage Org Credit Form Submit
  onSubmit() {
    if (this.manageCreditForm.valid) {
      const formData = this.manageCreditForm.getRawValue();

      const body: IManageOrgCredit = {
        orgId: this.orgId,
        isAssign: formData.isAssign,
        creditBalance: formData.creditBalance
      };

      this._adminOrganizationService.manageOrgCredit(body).subscribe({
        next: (response: IResponsePayload<undefined>) => {
          this.addManageDialog = false;
          this.getOrgPlan();
          this.manageCreditForm.get('creditBalance')!.reset();
          this._messageHandlerService.handleSuccess(response.message);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this.manageCreditForm);
    }
  }

  // Extend Plan Btn Event
  extendOrgDate(orgPlan: IOrgPlan) {
    const id = orgPlan?.organizationPlanHistory[0]?.id;
    const planId = orgPlan?.organizationPlanHistory[0]?.planId;
    const planExpiryDate = orgPlan?.organizationPlanHistory[0]?.endDate;

    this.extendOrgDateForm.patchValue({
      id: id,
      planId: planId,
      newDate: new Date(planExpiryDate),
      oldDate: new Date(planExpiryDate)
    });
    this.extendOrgDateDialog = true;
  }

  // Extend Plan Date Get Form Control
  getExtendOrgDateControls(controlName: string): FormControl {
    return this.extendOrgDateForm.get(controlName) as FormControl;
  }

  geLeadFormControls(controlName: keyof ILeadForm): FormControl {
    return this.leadForm.get(controlName) as FormControl;
  }

  // Extend Plan Date Form Submit
  extendDateSubmit() {
    if (this.extendOrgDateForm.valid) {
      const formData = this.extendOrgDateForm.getRawValue();

      const body: IExtendPlanDate = {
        id: formData.id,
        planId: formData?.planId,
        newDate: this.addOneDay(formData?.newDate).toISOString().split('T')[0],
        oldDate: formData?.oldDate.toISOString().split('T')[0]
      };

      this._adminOrganizationService.extendPlanDate(body).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.extendOrgDateDialog = false;
          this.getOrgPlan();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  showPlanHistory(data: IOrganizationPlanHistory[]) {
    this.orgPlanHistoryData = data;
    this.planHistoryTotalRecords = data.length;
    this.showPlanHistoryDialog = true;
  }

  // Credit Transaction History
  onCreditHistory(id: number) {
    this.orgCreditHistoryDialog = true;
    let params: string = `?organizationPlanId=${id}`;

    this._adminOrganizationService.orgCreditHistory(params).subscribe({
      next: (response: IResponsePayload<IOrgCreditHistory[]>) => {
        this.orgCreditHistory = response.data;
        // this.planHistoryTotalRecords = this.orgCreditHistory.length;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  viewCompanies(org: { id: number }): void {
    this._adminOrganizationService.getCompaniesByOrganization(org.id).subscribe({
      next: (res) => {
        this.organizationCompanies = res.data;
        this.filteredCompanies = [...this.organizationCompanies];
        this.organizationCompaniesTotal = res.totalCount;
        this.showCompanyDialog = true;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  unmapTallyCompany(row: IOrganizationCompany): void {
    const companyId = row.id;
    const organizationId = row.organizationId;
    if (!companyId) {
      this._messageHandlerService.handleError('Invalid company ID.');
      return;
    }
    this._adminOrganizationService.unmapTallyCompany(companyId).subscribe({
      next: (response) => {
        this._messageHandlerService.handleSuccess(response.message);
        if (organizationId) {
          this.viewCompanies({ id: organizationId });
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  // Field Sorting Event
  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getOrgPlan();
  }

  // Page Chance Event
  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getOrgPlan();
  }

  // Export CSV | XLSX File
  exportData(type: 'csv' | 'xlsx') {
    this.appConfig.filterPage.exportData = true;
    this.appConfig.filterPage.exportFileType = type;
    this.getOrgPlan();
  }

  // Download Blob Response
  download(response: Blob) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'Organization Plans.csv');
    } else {
      saveAs(blob, 'Organization Plans.xlsx');
    }
  }

  onDropDownChange({ event, row, field }: any) {
    const value = event?.value ?? null;
    const organization = row ?? null;

    if (!value || !organization || !field) return;

    switch (field) {
      case 'agentCode.agentCode': {
        this._agentCodeService.assignAgentCodeToOrganization({ id: organization.id, code: value }).subscribe({
          next: (response) => {
            this._messageHandlerService.handleSuccess(response?.message ?? 'Agent Code updated successfully');
            this.getOrgPlan();
          },
          error: (error) => this._messageHandlerService.handleError(error)
        });
        break;
      }

      case 'ocrProvider.id': {
        const type = EOcrProviderType.INVOICE;
        this._adminOrganizationService.updateOcrProvider(organization.id, value, type).subscribe({
          next: (response) => {
            this._messageHandlerService.handleSuccess(response?.message ?? 'Invoice OCR Provider updated successfully');
            this.getOrgPlan();
          },
          error: (error) => this._messageHandlerService.handleError(error)
        });
        break;
      }

      case 'bankOcrProvider.id': {
        const type = EOcrProviderType.BANK;
        this._adminOrganizationService.updateOcrProvider(organization.id, value, type).subscribe({
          next: (response) => {
            this._messageHandlerService.handleSuccess(response?.message ?? 'Bank OCR Provider updated successfully');
            this.getOrgPlan();
          },
          error: (error) => this._messageHandlerService.handleError(error)
        });
        break;
      }

      default:
        console.warn('Unhandled dropdown field:', field);
    }
  }

  editOrganization(org: IOrgPlan) {
    this.leadForm.reset();
    this.leadForm.patchValue({ ...org, leadName: org.crmLeadName, leadEmail: org.crmLeadEmail, leadPhone: org.crmLeadNumber });
    this.showLeadDialog = true;
  }

  onLeadSubmit() {
    if (!this.leadForm.invalid) {
      const payload = this.leadForm.getRawValue();
      this._adminOrganizationService.updateLeadDetails(payload).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          this.showLeadDialog = false;
          this.getOrgPlan();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this.leadForm.markAllAsTouched();
    }
  }

  managePlan(org: IOrgPlan) {
    this.selectedOrg = org;
    if (!this.selectedOrg.id) return;
    this._adminOrganizationService.getOrgPlans(this.selectedOrg.id).subscribe({
      next: ({ data }) => {
        this.plans = data;

        this.showManagePlanDialog = true;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onClosePlan() {
    this.showManagePlanDialog = false;
    this.plans = [];
    this.selectedPlan = null;
    this.selectedOrg = null;
    this.confirmPlanDialog = false;
  }

  onPlanUpgrade(plan: Plan) {
    this.selectedPlan = plan;
    this.confirmPlanDialog = true;
  }

  onPlanConfirm() {
    if (!this.selectedOrg?.id || !this.selectedPlan?.id) return;
    this._adminOrganizationService.changePlan(this.selectedOrg?.id, this.selectedPlan?.id).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.onClosePlan();
        this.getOrgPlan();
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  filterGlobal(event: string): void {
    this.appConfig.filterPage.filterSearch = event?.trim()?.toLowerCase() || '';
    this.getOrgPlan();
  }

  filterCompanies(event: string): void {
    const search = event?.trim()?.toLowerCase() || '';

    this.filteredCompanies = !search
      ? [...this.organizationCompanies]
      : this.organizationCompanies.filter((company) => [company.businessName, company.tallyCompanyName].some((field) => field?.toLowerCase().includes(search)));
  }

  filterFormInit() {
    this.appConfig.filterForm = this._fb.group<IDateFilterForm>({
      range: this._fb.control(null)
    });
  }

  getFilterFormControls(controlName: string) {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      name: [this.appConfig.filterForm.value.name || ''],
      email: [this.appConfig.filterForm.value.email || ''],
      fromDate: [this.appConfig.filterForm.value.fromDate || ''],
      toDate: [this.appConfig.filterForm.value.toDate || ''],
      agentCode: [this.appConfig.filterForm.value.agentCode || null]
    });
  }

  onFilterFormSubmit() {
    const fromData = {
      ...this.appConfig.filterForm.value
    };

    let result = Object.keys(fromData)
      .filter((key) => {
        const value = fromData[key];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(fromData[key])}`)
      .join('&');

    this.filterDialog = false;

    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.getOrgPlan();
  }
}

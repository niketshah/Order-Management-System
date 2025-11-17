import { Component, inject, OnDestroy, ViewChild } from '@angular/core';
import { AddCompanyComponent } from '../add-company/add-company.component';
import { Table, TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import saveAs from 'file-saver';
import { MessageService } from 'primeng/api';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { PermissionService } from '../../../services/permission.service';
import { CompanyService } from '../../../services/company.service';
import { ExportService } from '../../../../shared/services/export.service';
import { InputTextModule } from 'primeng/inputtext';
import { ManageCreditsComponent } from '../manage-credits/manage-credits.component';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { UploadCompanyAssetsComponent } from '../upload-company-assets/upload-company-assets.component';
import { TooltipModule } from 'primeng/tooltip';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { ConfigureService } from '../../../services/configure.service';
import { SelectModule } from 'primeng/select';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import {
  CompanyListModel,
  IAddCompanyNarrationConfigModel,
  IAddTallyCompanyModel,
  ICompanyApiKey,
  IConfigNarrationFormType,
  IEditCompanyInfo,
  ISubscribeCompanyModel
} from '../../../../shared/models/company.model';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TextareaModule } from 'primeng/textarea';
import { TabsModule } from 'primeng/tabs';
import { ButtonTabsComponent } from '../../../../shared/components/button-tabs/button-tabs.component';
import { IButtonTypeModel, IPageChange, IPageSort } from '../../../../shared/models/common.model';
import { Subject, takeUntil } from 'rxjs';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { loadMasterData } from '../../../../state/master-data/master-data.action';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { CompanyConfigComponent } from '../company-config/company-config.component';
import { GstCredentialCrudComponent } from '../gst-credential-crud/gst-credential-crud.component';

@Component({
  selector: 'app-company-crud',
  imports: [
    SelectModule,
    AddCompanyComponent,
    TableModule,
    DialogModule,
    ToolbarModule,
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    ManageCreditsComponent,
    FloatLabelModule,
    IconFieldModule,
    InputIconModule,
    UploadCompanyAssetsComponent,
    TooltipModule,
    ConfigureDialogComponent,
    TooltipModule,
    ToggleButtonModule,
    ToggleSwitchModule,
    TextareaModule,
    TabsModule,
    ButtonTabsComponent,
    ButtonComponent,
    CompanyConfigComponent,
    GstCredentialCrudComponent
  ],
  templateUrl: './company-crud.component.html',
  styleUrl: './company-crud.component.scss'
})
export class CompanyCrudComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  @ViewChild('dt') dt!: Table;

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _exportService = inject(ExportService);
  _socketService = inject(SocketService);
  _messageService = inject(MessageService);
  _companyService = inject(CompanyService);
  _configureService = inject(ConfigureService);
  _permissionService = inject(PermissionService);
  _masterDataService = inject(MasterDataService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);

  appConfig = new AppConfig(this._fb);

  addDialog: boolean = false;
  tallyDialog: boolean = false;
  filterDialog: boolean = false;
  configureDialog: boolean = false;
  CompanyKeyDialog: boolean = false;
  manageCreditDialog: boolean = false;
  companyNarrationConfigDialog: boolean = false;
  companyConfigDialog: boolean = false;
  gstCredentialDialog: boolean = false;
  companyApiKeyDialog: boolean = false;
  companyAssetsDialog: boolean = false;
  deleteCompanyDialog: boolean = false;
  activeInactiveDialog: boolean = false;
  buttonType = EButtonType;
  editData: IEditCompanyInfo = {
    isEdit: false,
    editInfo: null
  };

  tallyCompanyList: any[] = [];
  companyData: CompanyListModel[] = [];
  filteredData: CompanyListModel[] = [];
  selectedRows: CompanyListModel[] = [];

  apiKeyData: ICompanyApiKey[] = [];
  deleteCompanyData!: CompanyListModel;
  activeInactiveCompany!: CompanyListModel;

  company: null = null;
  companyNarrationConfigId!: number;
  companyConfigId!: number;
  activeTab: number = 1;
  companyAssetsId: number = 0;
  isInvoiceModuleEnabled: boolean = false;
  tableName: EConfigTableName = EConfigTableName.COMPANY;

  tabOptions: IButtonTypeModel[] = [
    { value: 1, label: 'Purchase/Expense' },
    { value: 2, label: 'Sales' },
    { value: 3, label: 'Bank' }
  ];

  configureList = [
    { name: 'Business Name', value: 'businessName' },
    { name: 'GST Number', value: 'gstNumber' },
    { name: 'Accountants', value: 'Accountant' },
    { name: 'Business Owner', value: 'Buisness Owner' },
    { name: 'Credits Available', value: 'creditsAvailable' },
    { name: 'State', value: 'state' }
    // { name: 'Company Logo', value: 'companyLogo' }
  ];

  companyNarrationConfigForm = this._fb.group<IConfigNarrationFormType>({
    narrationText: this._fb.control('@createdDate @uploadedByUser @approvedByUser'),
    type: this._fb.nonNullable.control(1)
  });

  subscribeCompanyForm = this._fb.group({
    company: [null, Validators.required],
    tallyCompanyName: [{ name: '', guid: '' }, Validators.required]
  });

  ngOnInit() {
    this.loadTallyCompany();
    this.fetchPermission();
    this.fetchConfigureSetting();
    this.handleSocket();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  fetchConfigureSetting() {
    const tableName = this.tableName;
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${tableName}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        } else {
          this.getCompanyData();
        }
      }
    });
  }

  checkPermissions(permission: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permission.permissions, 'Manage Company', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permission.permissions, 'Manage Company', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permission.permissions, 'Manage Company', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permission.permissions, 'Manage Company', 'Delete');
    this.appConfig.permissionAssignCredits = this._permissionService.hasPermission(permission.permissions, 'Manage Company', 'Assign Credits');
    this.isInvoiceModuleEnabled = this._permissionService.hasPermission(permission.permissions, 'Invoice Inbox', 'Enable');
  }

  getCompanyData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.fields && +this.appConfig.filterPage.fields.length > 0) {
      this.appConfig.filterPage.fields.map((e) => {
        params += `&fields[]=${e.value}`;
      });
    }

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._companyService.getCompanyData(params).subscribe({
      next: (response: any) => {
        if (params.includes('exportData=true')) {
          this.download(response);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.companyData = response.data;
          this.filteredData = [...this.companyData];
          this.appConfig.filterPage.totalRecords = response.totalCount;
        }
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  addCompany() {
    this.addDialog = true;
    this.editData.isEdit = false;
    this.editData.editInfo = null;
  }

  onSubmit(index: number) {
    if (index === -1) {
      this.addDialog = false;
      this.manageCreditDialog = false;
      this.editData.isEdit = false;
      this.getCompanyData();
    }
  }

  onDeleteCompany(company: CompanyListModel) {
    this.deleteCompanyDialog = true;
    this.deleteCompanyData = company;
  }

  confirmDelete() {
    this.deleteCompanyDialog = false;
    this._companyService.deleteCompany(this.deleteCompanyData.id).subscribe({
      next: () => {
        this.getCompanyData();
        this._messageHandlerService.handleSuccess('Company Deleted');
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onActiveInactiveCompany(company: CompanyListModel) {
    this.activeInactiveDialog = true;
    this.activeInactiveCompany = company;
  }

  confirmAction() {
    this.activeInactiveDialog = false;
    let status = this.activeInactiveCompany.status === 'active' ? 'deactive' : 'active';
    this._companyService.activeInactiveCompany(this.activeInactiveCompany.id, { status: status }).subscribe({
      next: () => {
        this.getCompanyData();
        this._messageHandlerService.handleSuccess(`Company ${status}`);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onGlobalFilter(event: string) {
    this.appConfig.filterPage.search = event;
    this.getCompanyData();
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getCompanyData();
  }

  filter() {
    this.filterDialog = true;

    this.appConfig.filterForm = this._fb.group({
      searchName: [this.appConfig.filterForm.value.searchName || ''],
      searchGstNumber: [this.appConfig.filterForm.value.searchGstNumber || ''],
      searchAccountant: [this.appConfig.filterForm.value.searchAccountant || '']
    });
  }

  onFilterFormSubmit() {
    let result = Object.keys(this.appConfig.filterForm.value)
      .filter((key) => {
        const value = this.appConfig.filterForm.value[key];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(this.appConfig.filterForm.value[key])}`)
      .join('&');

    this.appConfig.filterPage.filterSearch = result;

    this.dt?.reset();
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.filterDialog = false;
    this.getCompanyData();
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getCompanyData();
  }

  configure() {
    this.appConfig.configureForm = this._fb.group({});
    this.configureDialog = true;
  }

  editCompany(company: CompanyListModel) {
    this.editData.isEdit = true;
    this.editData.editInfo = company.id;
    this.addDialog = true;
  }

  filterGlobal(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.filteredData = this.companyData.filter((item) => {
      // Check if displayName or businessName in userCompany matches the search value
      return (
        item.businessName.toLowerCase().includes(value) ||
        item.accountants.some((company) => company.userId.displayName.toLowerCase().includes(value)) ||
        item.buisnessOwners.some((owner) => owner.userId.displayName.toLowerCase().includes(value))
      );
    });
  }

  exportData(fileType: 'csv' | 'xlsx') {
    const selectedRows = this.selectedRows.filter((user) => this.companyData.includes(user));

    if (selectedRows.length === 0) {
      this.appConfig.filterPage.exportData = true;
      this.appConfig.filterPage.exportFileType = fileType;
      this.getCompanyData();
      return;
    }

    const finalData = selectedRows.map((item) => {
      const tempItem: { [key: string]: any } = {};

      if (item.businessName) tempItem['Business Name'] = item.businessName;
      if (item.gstNumber) tempItem['GST Number'] = item.gstNumber;
      if (item.status) tempItem['Status'] = item.status;
      if (item.buisnessOwners) {
        let buisnessOwner = item.buisnessOwners?.map((owner) => owner.userId.displayName).join(',') || '';
        tempItem['Business Owner'] = buisnessOwner;
      }
      if (item.accountants) {
        let accountant = item.accountants?.map((accountant) => accountant.userId.displayName).join(',') || '';
        tempItem['Accountant'] = accountant;
      }
      if (item.creditsAvailable) tempItem['Credit Available'] = item.creditsAvailable;
      return tempItem;
    });

    if (fileType === 'csv') {
      this._exportService.exportToCSV(finalData, 'company_data');
    } else if (fileType === 'xlsx') {
      this._exportService.exportToXlsx(finalData, 'company_data');
    }
  }

  download(response: Blob) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'company_data.csv');
    } else {
      saveAs(blob, 'company_data.xlsx');
    }
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getCompanyData();
  }

  onClickCompanyAssets(companyID: number) {
    this.companyAssetsDialog = true;
    this.companyAssetsId = companyID;
  }

  onCloseUploadCompanyPopup() {
    this.companyAssetsDialog = false;
    this.getCompanyData();
  }

  manageCredit() {
    this.manageCreditDialog = true;
  }

  getCompanySubscribeFormControl(controlName: keyof ISubscribeCompanyModel): FormControl {
    return this.subscribeCompanyForm.get(controlName) as FormControl;
  }

  tallyCompany(companyId: number) {
    this.tallyDialog = true;
    this.getCompanySubscribeFormControl('company').setValue(companyId);
  }

  loadTallyCompany() {
    this._store.select(selectMasterData).subscribe((masterData) => {
      this.tallyCompanyList = this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_LIST);
    });
  }

  tallyDialogOnSubmit() {
    if (this.subscribeCompanyForm.valid) {
      const tallyData = this.subscribeCompanyForm.value;

      const body: IAddTallyCompanyModel = {
        tallyCompanyName: tallyData.tallyCompanyName?.name ?? '',
        tallyGuid: tallyData.tallyCompanyName?.guid ?? '',
        companyId: tallyData.company ?? 0
      };

      this._companyService.tallyCompanyMapping(body).subscribe({
        next: () => {
          this.tallyDialog = false;
          this.getCompanyData();
          this._companyService.refreshTopBarCompany$.next();
          if (body.companyId == this._localStorageService.getCompanyId()) {
            this._localStorageService.setTallyCompany({
              tallyCompanyName: body.tallyCompanyName,
              tallyGuid: body.tallyGuid
            });
            this._socketService.sendMessage({
              event: SocketConstants.EVENT_TYPE.SELECT_COMPANY,
              data: { companyId: body.companyId }
            });
          }
          this._messageHandlerService.handleSuccess('Add Subscription Successful');
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    } else {
      markFormGroupTouched(this.subscribeCompanyForm);
    }
  }

  syncTallyCompany() {
    this._tallyCompanyService.loadTallyCompany();
  }

  handleSocket() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (res.event && res.event === SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY) {
        this._messageHandlerService.handleSuccess('Sync Process Completed');
        this._store.dispatch(loadMasterData());
      }
    });
  }

  onCompanyNarrationConfig(comId: number) {
    this.companyNarrationConfigDialog = true;
    this.companyNarrationConfigId = comId;

    const currentType = this.companyNarrationConfigForm.controls.type.value || 1;
    this.getCompanyNarrationConfigData(currentType);
  }

  onCompanyConfig(comId: number) {
    this.companyConfigDialog = true;
    this.companyConfigId = comId;
  }

  onGstCredential(comId: number) {
    this.gstCredentialDialog = true;
    this.companyConfigId = comId;
  }

  getCompanyNarrationConfigData(type: number) {
    const tab = type === 1 ? 'expense' : type === 2 ? 'sales' : 'bank';
    const param = `?companyId=${this.companyNarrationConfigId}&type=${tab}`;

    this._companyService.getCompanyNarrationConfig(param).subscribe({
      next: (response) => {
        const companyNarrationConfigData = response.data;
        this.companyNarrationConfigForm.patchValue({
          narrationText: companyNarrationConfigData?.narrationText,
          type: type
        });
        this.activeTab = companyNarrationConfigData?.type;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onSubmitNarration() {
    const formData = this.companyNarrationConfigForm?.value;
    const tab = formData.type === 1 ? 'expense' : formData.type === 2 ? 'sales' : 'bank';

    const body: IAddCompanyNarrationConfigModel = {
      companyId: this.companyNarrationConfigId,
      narrationText: formData.narrationText ?? '',
      type: tab
    };

    this._companyService.addCompanyNarrationConfig(body).subscribe({
      next: (response: any) => {
        this._messageHandlerService.handleSuccess(response.message);
        this.companyNarrationConfigDialog = false;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }
  onTabChange(tabType: number) {
    this.companyNarrationConfigForm.controls.type.setValue(tabType, { emitEvent: false });
    this.getCompanyNarrationConfigData(tabType);
  }

  onClickNarration(val: string) {
    const narration = this.companyNarrationConfigForm.controls.narrationText?.value ?? '';
    const placeholder = `@${val}`;

    // Only add if placeholder doesn't already exist
    if (!narration.includes(placeholder)) {
      const updatedNarration = `${narration} ${placeholder}`.trim().replace(/\s+/g, ' ');
      this.companyNarrationConfigForm.patchValue({
        narrationText: updatedNarration
      });
    }
  }

  viewApiKey(data: ICompanyApiKey) {
    this.apiKeyData = [];
    this.companyApiKeyDialog = true;
    this.apiKeyData.push(data);
  }

  copyToClipboard(value: string) {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        this._messageHandlerService.handleSuccess('Copy Successfully');
      })
      .catch((err) => {
        console.error('Failed to copy text: ', err);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

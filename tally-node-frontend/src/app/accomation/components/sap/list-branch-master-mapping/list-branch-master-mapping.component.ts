import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ToolbarModule } from 'primeng/toolbar';
import { Subscription } from 'rxjs';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { IPageChange, IPageSort, Nullable } from '../../../../shared/models/common.model';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { BranchMasterMappingComponent } from '../branch-master-mapping/branch-master-mapping.component';
import { DialogModule } from 'primeng/dialog';
import { SapMasterDataService } from '../../../../shared/services/sapMasterData.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ESapMasterDataType, IEditSapMasterData, IEditSapMasterDataForm, ISapMasterData } from '../../../../shared/models/sapMasterData.model';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { IGodownModel, IGstRegistrationModel, IVoucherTypeModel } from '../../../../shared/models/tallyMasterData.model';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { ELedgerType, ILedger } from '../../../../shared/models/ledger.model';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { BranchMappingService } from '../../../services/branch-mapping-form.service';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { LedgerGroupName } from '../../../../shared/constant/ledger.constants';
import { ESaleType } from '../../../../shared/models/sales.model';

@Component({
  selector: 'app-list-branch-master-mapping',
  imports: [
    ToolbarModule,
    SearchComponent,
    ButtonComponent,
    BranchMasterMappingComponent,
    DialogModule,
    LedgerSelectComponent,
    InputComponent,
    TableModule,
    ReactiveFormsModule,
    CommonModule,
    TableInputComponent
  ],
  templateUrl: './list-branch-master-mapping.component.html',
  styleUrl: './list-branch-master-mapping.component.scss'
})
export class ListBranchMasterMappingComponent implements OnInit {
  subscriptions: Subscription[] = [];

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _ledgerMapper = inject(LedgerMapperService);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _branchMappingService = inject(BranchMappingService);
  _sapMasterDataService = inject(SapMasterDataService);
  _messageHandlerService = inject(MessageHandlerService);

  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;

  isEditColumn: boolean = false;
  editMultiple: boolean = false;
  uploadExcelDialog: boolean = false;
  branchMappingDialog: boolean = false;

  totalRecords: number = 0;

  salesLedger: ILedger[] = [];
  roundOffData: ILedger[] = [];
  gstLedgerData: ILedger[] = [];
  addLedgerData: ILedger[] = [];
  godownData: IGodownModel[] = [];
  filteredData: ISapMasterData[] = [];
  sapMasterData: ISapMasterData[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  selectedRows: FormGroup<IEditSapMasterDataForm>[] = [];

  cloneSapMasterData: { [key: number]: ISapMasterData } = {};

  ngOnInit(): void {
    this.fetchMasterData();
    this.fetchMappedBranch();
  }

  fetchMasterData() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.godownData = this._masterDataService.getMasterData(masterData, EMasterDataType.GODOWNS);
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];

        this.godownData = this._masterDataService.getMasterData(masterData, EMasterDataType.GODOWNS);
      }),

      this._ledgerMapper.getVoucherTypesForSales$().subscribe((res) => {
        this.voucherTypeData = res;
      }),

      this._ledgerMapper
        .getLedgersByType$([ELedgerType.SALES_LEDGER, ELedgerType.GST_LEDGER_SALES, ELedgerType.ADD_LEDGER_SALES, ELedgerType.ROUND_OFF_LEDGER_SALES], ESaleType.WITH_ITEM)
        .subscribe((res) => {
          this.salesLedger = res[ELedgerType.SALES_LEDGER];
          this.gstLedgerData = res[ELedgerType.GST_LEDGER_SALES];
          this.addLedgerData = res[ELedgerType.ADD_LEDGER_SALES];
          this.roundOffData = res[ELedgerType.ROUND_OFF_LEDGER_SALES];
        })
    );
  }

  fetchMappedBranch() {
    const companyId = this._localStorageService.getCompanyId();

    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}&companyId=${companyId}&type=${ESapMasterDataType.BRANCH}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    this._sapMasterDataService.getMappedBranch(params).subscribe({
      next: (res) => {
        this.sapMasterData = res.data;
        this._branchMappingService.patchFormValue(this.sapMasterData);
        this.appConfig.filterPage.totalRecords = res.totalCount;
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  bulkEdit() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    this.branchMappingDialog = true;
    this.editMultiple = true;
  }

  filterGlobal(event: any) {}

  onCloseUploadDialog() {
    this.uploadExcelDialog = false;
    this.fetchMappedBranch();
  }

  onPageChange(event: IPageChange): void {
    this.appConfig.filterPage.page = event.first / event.rows + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.fetchMappedBranch();
  }

  onSort(event: IPageSort): void {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order === 1 ? 'ASC' : 'DESC';
    this.fetchMappedBranch();
  }

  getControlName<K extends keyof IEditSapMasterDataForm>(name: K): FormControl {
    return this._branchMappingService.editMultipleForm.get(name as string) as FormControl;
  }

  onBranchMappingSubmit(): void {
    if (!this._branchMappingService.editMultipleForm.valid) {
      markFormGroupTouched(this._branchMappingService.editMultipleForm);
      return;
    }

    const formValue = this._branchMappingService.editMultipleForm.getRawValue();
    const ids = this.selectedRows.map((element) => element?.value?.id ?? 0);
    const payload: Nullable<IEditSapMasterData> = {
      ...formValue,
      id: ids
    };

    this._sapMasterDataService.bulkUpdate(payload).subscribe({
      next: ({ message }) => {
        this.fetchMappedBranch();
        this._messageHandlerService.handleSuccess(message);
        this.branchMappingDialog = false;
        this.editMultiple = false;
        this.selectedRows = [];
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  // On Row Edit Click
  onRowEditInit(tEntity: FormGroup<IEditSapMasterDataForm>) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }

    this.isEditColumn = true;
    const sapMasterDataInfo = tEntity.getRawValue() as ISapMasterData;

    const id = sapMasterDataInfo?.id ?? 0;
    if (id) {
      this.cloneSapMasterData[id] = { ...sapMasterDataInfo };
    }
  }

  // on Row Edit Save
  onRowEditSave(tEntity: FormGroup<IEditSapMasterDataForm>) {
    if (tEntity.valid) {
      this.isEditColumn = false;
      const formValue = tEntity.getRawValue();

      const ids = [formValue.id || 0];

      const payload: Nullable<IEditSapMasterData> = {
        ...formValue,
        id: ids
      };

      this._sapMasterDataService.bulkUpdate(payload).subscribe({
        next: ({ message }) => {
          this.fetchMappedBranch();
          this._messageHandlerService.handleSuccess(message);
          this.branchMappingDialog = false;
          this.editMultiple = false;
          this.selectedRows = [];
        },
        error: (err) => {
          this._messageHandlerService.handleError(err);
        }
      });
    } else {
      tEntity.markAllAsTouched();
    }
  }

  // on Row Edit Cancel
  onRowEditCancel(tEntity: FormGroup<IEditSapMasterDataForm>) {
    this.isEditColumn = false;
    const sapMasterDataInfo = tEntity.getRawValue();
    if (sapMasterDataInfo?.id) {
      tEntity.patchValue(this.cloneSapMasterData[sapMasterDataInfo?.id]);
      delete this.cloneSapMasterData[sapMasterDataInfo?.id];
    }
  }

  multipleDelete() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    const ids = this.selectedRows.map((element) => element?.value?.id ?? 0);
    let body = {
      id: ids,
      companyId: Number(this._localStorageService.getCompanyId()),
      type: ESapMasterDataType.BRANCH
    };

    this._sapMasterDataService.deleteSapMasterData(body).subscribe({
      next: (response) => {
        this.fetchMappedBranch();
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}

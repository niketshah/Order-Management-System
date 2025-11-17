import { ChangeDetectorRef, Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { PermissionService } from '../../../services/permission.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { EStatus, ModalData, Nullable } from '../../../../shared/models/common.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { RulesService } from '../../../services/rules.service';
import { CategoryService } from '../../../services/category.service';
import { ICategory, ICategoryMappingParties, ICreateCategoryPayload } from '../../../../shared/models/category.model';
import { NgClass, TitleCasePipe } from '@angular/common';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { ListAccountDataModel } from '../../../../shared/models/accountant.model';
import { ManageUsersService } from '../../../services/manage-users.service';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { AccordionModule } from 'primeng/accordion';
import { ExpenseRuleFormService } from '../../../services/expense-rule-form.service';
import { IExpenseRule, IExpenseRuleForm, IRuleCreate, IRuleCreateForm } from '../../../../shared/models/expenseRule.model';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { ConfirmationService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';
import { TableModule } from 'primeng/table';
import { ILedger } from '../../../../shared/models/ledger.model';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { forkJoin, Subscription } from 'rxjs';
import { AddEditCategoryComponent } from '../manage-category/add-edit-category/add-edit-category.component';
import { Popover } from 'primeng/popover';
import { Tag } from 'primeng/tag';
import { SessionStorageService } from '../../../../shared/services/session-storage.service';
import { SessionStorageKey } from '../../../../shared/constant/sessionStorageKey.constant';
import { Router } from '@angular/router';

@Component({
  selector: 'app-manage-rule-v2',
  imports: [
    DialogModule,
    ToolbarModule,
    NgClass,
    ButtonComponent,
    AccordionModule,
    TitleCasePipe,
    ButtonComponent,
    ReactiveFormsModule,
    InputComponent,
    InputSelectComponent,
    TooltipModule,
    TableModule,
    AddEditCategoryComponent,
    Popover,
    Tag
  ],
  templateUrl: './manage-rule-v2.component.html',
  styleUrl: './manage-rule-v2.component.scss'
})
export class ManageRuleV2Component {
  @ViewChild('op') op!: Popover;

  subscriptions: Subscription[] = [];
  _store = inject(Store);
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _cdr = inject(ChangeDetectorRef);
  $destroyRef = inject(DestroyRef);
  _ruleService = inject(RulesService);
  _ledgerMapper = inject(LedgerMapperService);
  _categoryServices = inject(CategoryService);
  _permissionService = inject(PermissionService);
  _manageUserService = inject(ManageUsersService);
  _confirmationService = inject(ConfirmationService);
  _sessionStorageService = inject(SessionStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _expenseRuleFormService = inject(ExpenseRuleFormService);

  appConfig = new AppConfig(this._fb);

  categoryData: ICategory[] = [];
  filteredData: ICategory[] = [];
  partyLedgerData: ILedger[] = [];
  uploaderUserData: ListAccountDataModel[] = [];
  expenseApprovalUsers: ListAccountDataModel[] = [];
  categoryPartyLedgerMapping: ICategoryMappingParties[] = [];
  categoryUploaderUserMapping: { id: number; userName: string; userRole: string[] }[] = [];

  buttonType = EButtonType;

  modalData: ModalData<ICreateCategoryPayload> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Category'
  };

  eStatus = EStatus;

  isRuleEdit: boolean = false;
  clonedRuleData: { [key: number]: IRuleCreate } = {};

  formWrapper = this._fb.group({
    expenseRules: this._expenseRuleFormService.expenseRuleForm
  });

  categoryFilterData: { name: string; value: string }[] = [
    { name: 'Active Category', value: 'activeCategory' },
    { name: 'InActive Category', value: 'inActiveCategory' }
  ];

  popUpInfo: { selectedData: IExpenseRule | null; popupType: 'assignee' | 'rules' | 'invoices' | null } = {
    selectedData: null,
    popupType: null
  };

  constructor() {
    this.appConfig.filterPage.limit = 25;
  }

  ngOnInit(): void {
    this.fetchPermission();
    this.getCategoryData();
    this.loadMaster();
    this.initTableFilterForm();
  }

  loadMaster() {
    forkJoin({
      approverUsers: this._manageUserService.getApproverUsers(),
      uploaderUsers: this._manageUserService.getAllUserWithoutUserType()
    }).subscribe({
      next: ({ approverUsers, uploaderUsers }) => {
        this.expenseApprovalUsers = approverUsers.data;
        this.uploaderUserData = uploaderUsers.data;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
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

  getCategoryData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._categoryServices.getAllCategories(params).subscribe({
      next: ({ data }) => {
        this.categoryData = data;
        this.filteredData = [...this.categoryData];

        if (this.categoryData && this.categoryData.length) {
          this._expenseRuleFormService.patchFormValue(this.categoryData);
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onSortAsc() {
    this.filteredData = this.categoryData.sort((a, b) => {
      if (a.name < b.name) {
        return -1;
      }
      if (a.name > b.name) {
        return 1;
      }
      return 0;
    });
    this._expenseRuleFormService.patchFormValue(this.filteredData);
  }
  onSortDesc() {
    this.filteredData = this.categoryData.sort((a, b) => {
      if (a.name > b.name) {
        return -1;
      }
      if (a.name < b.name) {
        return 1;
      }
      return 0;
    });
    this._expenseRuleFormService.patchFormValue(this.filteredData);
  }

  filterGlobal(event: string) {
    const searchTerm = event.toLowerCase();
    this.filteredData = this.categoryData.filter((item) => {
      return (
        item.name.toLowerCase().includes(searchTerm) ||
        item.expenseRules?.some(
          (rule) =>
            rule.approvers?.some((approver) => approver.approver.displayName.toLowerCase().includes(searchTerm)) ||
            rule.fromAmount.toString().includes(searchTerm) ||
            rule.toAmount.toString().includes(searchTerm)
        )
      );
    });
    this._expenseRuleFormService.patchFormValue(this.filteredData);
  }

  getControlNumber(value: number | null): number {
    return value as number;
  }

  addNewRule(expenseRuleIndex: number, tEntity: FormGroup<IExpenseRuleForm>) {
    if (this.isRuleEdit) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited rule before proceeding.' }
      });
      return;
    }
    const formValue = tEntity.getRawValue();
    const tPayload: IRuleCreate = {
      id: null,
      fromAmount: 0,
      toAmount: 0,
      categoryId: formValue.categoryId as number,
      isEditing: true,
      ruleApprovers: []
    };
    this.isRuleEdit = true;

    this._expenseRuleFormService.addRule(expenseRuleIndex, tPayload, false);
    this._expenseRuleFormService.addApprover(expenseRuleIndex, this._expenseRuleFormService.getRules(expenseRuleIndex).length - 1, null, false);
  }

  onRemoveRule(expenseRuleIndex: number, ruleIndex: number) {
    this.isRuleEdit = false;
    this._expenseRuleFormService.removeRule(expenseRuleIndex, ruleIndex);
  }

  // rule add, edit and delete

  onSaveRule(tEntity: FormGroup<IRuleCreateForm>) {
    if (tEntity.valid) {
      const formValue = tEntity.getRawValue();
      const body: Nullable<IRuleCreate> = {
        id: formValue.id,
        categoryId: formValue.categoryId,
        fromAmount: formValue.fromAmount,
        toAmount: formValue.toAmount,
        isEditing: false,
        ruleApprovers: formValue.ruleApprovers.map((e, index) => ({
          ...e,
          sequenceNo: index + 1
        }))
      };

      this._ruleService.addRules(body).subscribe({
        next: ({ message }) => {
          this.isRuleEdit = false;
          this._messageHandlerService.handleSuccess(message);
          this.getCategoryData();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(tEntity);
    }
  }

  onEditRule(rule: FormGroup<IRuleCreateForm>) {
    if (this.isRuleEdit) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited rule before proceeding.' }
      });
      return;
    }

    rule.enable();
    rule.controls.isEditing?.setValue(true);
    this.isRuleEdit = true;

    const formValue = rule.getRawValue();

    if (formValue?.id) {
      this.clonedRuleData[formValue.id] = {
        ...formValue
      } as IRuleCreate;
    }
  }

  onUpdateRule(rule: FormGroup<IRuleCreateForm>) {
    if (rule.valid) {
      const formValue = rule.getRawValue();
      const payload: Partial<Nullable<IRuleCreate>> = {
        id: formValue.id,
        fromAmount: formValue.fromAmount,
        toAmount: formValue.toAmount,
        categoryId: formValue.categoryId,
        ruleApprovers: formValue.ruleApprovers
      };
      this._ruleService.updateRule(payload).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          delete this.clonedRuleData[payload.id as number];
          this.getCategoryData();
          rule.disable();
          this.isRuleEdit = false;
          rule.controls.isEditing?.setValue(false);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(rule);
    }
  }

  onDiscardRule(expenseRuleIndex: number, ruleIndex: number, rule: FormGroup<IRuleCreateForm>) {
    const formValue = rule.getRawValue();
    if (formValue?.id) {
      rule.patchValue(this.clonedRuleData[formValue?.id]);
      rule.controls.ruleApprovers.clear();
      if (this.clonedRuleData[formValue?.id].ruleApprovers?.length) {
        for (const approver of this.clonedRuleData[formValue?.id].ruleApprovers) {
          this._expenseRuleFormService.addApprover(expenseRuleIndex, ruleIndex, approver, true);
        }
      }
      delete this.clonedRuleData[formValue?.id];
    }
    this.isRuleEdit = false;
    rule.controls.isEditing?.setValue(false);
    rule.disable();
  }

  onRuleDelete(id: number) {
    this._confirmationService.confirm({
      message: `Are you sure you want to Rule`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      closable: false,
      accept: () => {
        this._ruleService.deleteRule(id).subscribe({
          next: ({ message }) => {
            this._messageHandlerService.handleSuccess(message);
            this.getCategoryData();
          },

          error: (error) => this._messageHandlerService.handleError(error)
        });
        this.getCategoryData();
      },
      reject: () => {}
    });
  }

  // Sidebar

  getCurrentAssignments(tEntity: FormGroup<IExpenseRuleForm>) {
    return tEntity.get('currentAssignments')?.value as { displayName: string; id: number }[];
  }

  onAdd(event: MouseEvent): void {
    event.stopPropagation();
    this.modalData = {
      showModal: true,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Add Category'
    };
  }

  onEdit(event: MouseEvent, tEntity: FormGroup<IExpenseRuleForm>): void {
    event.stopPropagation();

    const formValue = tEntity.getRawValue();

    const category = this.categoryData.find((x) => x.id === (formValue.categoryId as number));

    if (!category) {
      return;
    }

    const tPayload: ICreateCategoryPayload = {
      id: category.id,
      name: category?.name,
      parties: category?.parties,
      uploaderUserIds: category?.uploaderUserIds,
      isAllUserAccess: category.isAllUserAccess
    };
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: tPayload,
      modalHeader: 'Edit Category'
    };
  }

  onClose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getCategoryData();
  }

  activeInActiveCategory(event: MouseEvent, id: number, status: EStatus) {
    event.stopPropagation();
    this._confirmationService.confirm({
      message: `Are you sure you want to ${status} category?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      closable: false,
      accept: () => {
        this._categoryServices.activeInActiveCategory(id, status).subscribe({
          next: ({ message }) => {
            this._messageHandlerService.handleSuccess(message);
            this.getCategoryData();
          },
          error: (error) => this._messageHandlerService.handleError(error)
        });
      },
      reject: () => {}
    });
  }

  getFilterFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  initTableFilterForm() {
    this.appConfig.filterForm = this._fb.group({
      categoryFilters: [null],
      categoryName: [null],
      approverName: [null]
    });
  }

  filterRecords() {
    const filterForm = this.appConfig.filterForm.getRawValue();
    const categoryFilters = filterForm.categoryFilters || [];
    const categoryNames = filterForm.categoryName || [];
    const approverNames = filterForm.approverName || [];

    const isAppliedFilterRecord = categoryFilters?.length > 0 || categoryNames?.length > 0 || approverNames?.length > 0;

    if (isAppliedFilterRecord) {
      this.filteredData = this.categoryData.filter((item) => {
        if (categoryFilters.includes('inActiveCategory') && !categoryFilters.includes('activeCategory') && item.status === EStatus.ACTIVE) {
          return false;
        }

        if (categoryFilters.includes('activeCategory') && !categoryFilters.includes('inActiveCategory') && item.status === EStatus.DEACTIVE) {
          return false;
        }

        if (categoryNames.length > 0 && !categoryNames.some((name: string) => item.name.toLowerCase().includes(name.toLowerCase()))) {
          return false;
        }

        if (
          approverNames.length > 0 &&
          !item.expenseRules?.some((rule) =>
            rule.approvers?.some((approver) => approverNames.some((approverName: string) => approver.approver.displayName.toLowerCase().includes(approverName.toLowerCase())))
          )
        ) {
          return false;
        }

        return true;
      });

      this._expenseRuleFormService.patchFormValue(this.filteredData);
    } else {
      this._expenseRuleFormService.patchFormValue(this.categoryData);
    }

    this._cdr.detectChanges();
  }

  showPopover(event: MouseEvent, tEntity: FormGroup<IExpenseRuleForm>, popupType: 'assignee' | 'rules' | 'invoices') {
    event.stopPropagation();
    const expenseRule = tEntity.getRawValue();

    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedData?.categoryId === expenseRule.categoryId) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedData = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedData = expenseRule as unknown as IExpenseRule;
      this.op.show(event);

      if (this.op.container) {
        this.op.align();
      }
    }
  }

  preventEvent(event: MouseEvent) {
    event.stopPropagation();
  }

  convertToArray(input: any): any[] {
    if (Array.isArray(input)) {
      return input;
    }
    if (typeof input === 'object' && input !== null) {
      return Object.values(input);
    }
    return [];
  }

  navigateInbox(popupType: 'pendingApprovals' | 'approvedApprovals' | 'rejectedApprovals', tEntity: IExpenseRule | null) {
    if (popupType && tEntity) {
      this._sessionStorageService.setItem(SessionStorageKey.EXPENSE_APPROVAL_INVOICE_STATUS, popupType);
      this._sessionStorageService.setItem(SessionStorageKey.EXPENSE_CATEGORY_ID, tEntity?.categoryId);
      this._router.navigate(['expense-approval/inbox']);
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}

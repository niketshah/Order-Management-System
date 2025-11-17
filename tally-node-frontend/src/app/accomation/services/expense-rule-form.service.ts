import { inject, Injectable } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, Validators, FormControl } from '@angular/forms';
import { Nullable } from 'primeng/ts-helpers';
import { IExpenseRuleForm, IRuleCreateForm, IRuleApproverForm, IExpenseRule, IRuleCreate, IRuleApprover } from '../../shared/models/expenseRule.model';
import { ICategory } from '../../shared/models/category.model';

@Injectable({
  providedIn: 'root'
})
export class ExpenseRuleFormService {
  private _fb = inject(FormBuilder);

  expenseRuleForm: FormArray<FormGroup<IExpenseRuleForm>> = this._fb.array<FormGroup<IExpenseRuleForm>>([]);

  constructor() {}

  addExpenseRule(rule: IExpenseRule | null = null) {
    const itemGroup = this._fb.group<IExpenseRuleForm>({
      categoryId: this._fb.control(rule?.categoryId ?? null),
      categoryName: this._fb.control(rule?.categoryName ?? null),
      status: this._fb.control(rule?.status ?? null),
      isEditing: this._fb.control(false),
      expenseApprovalsCount: this._fb.control(rule?.expenseApprovalsCount ?? null),
      createdBy: this._fb.control(rule?.createdBy ?? null),
      rules: this._fb.array<FormGroup<IRuleCreateForm>>([]),
      expensePendingApprovalsCount: this._fb.control(rule?.expensePendingApprovalsCount ?? null),
      expenseRejectedApprovalsCount: this._fb.control(rule?.expenseRejectedApprovalsCount ?? null),
      expenseApprovedApprovalsCount: this._fb.control(rule?.expenseApprovedApprovalsCount ?? null),
      autoMappedExpenseCount: this._fb.control(rule?.autoMappedExpenseCount ?? null),
      currentAssignments: this._fb.control(rule?.currentAssignments || [])
      // parties: this._fb.array<FormGroup<ICategoryMappingPartiesForm>>([])
    });

    this.expenseRuleForm.push(itemGroup);
  }

  removeExpenseRule(index: number) {
    this.expenseRuleForm.removeAt(index);
  }

  addRule(expenseRuleIndex: number, rule: Nullable<IRuleCreate> | null = null, isDisabled: boolean = true) {
    const ruleItem = this._fb.group<IRuleCreateForm>({
      id: this._fb.control(rule?.id ?? null),
      fromAmount: this._fb.control(rule?.fromAmount ?? null, Validators.required),
      toAmount: this._fb.control(rule?.toAmount ?? null, Validators.required),
      categoryId: this._fb.control(rule?.categoryId ?? null, Validators.required),
      isEditing: this._fb.control(rule?.isEditing ?? false),
      ruleApprovers: this._fb.array<FormGroup<IRuleApproverForm>>([])
    });

    if (!rule?.isEditing && isDisabled) {
      ruleItem.disable();
    }
    this.getRules(expenseRuleIndex).push(ruleItem);
  }

  removeRule(expenseRuleIndex: number, ruleIndex: number) {
    const rules = this.getRules(expenseRuleIndex);
    if (rules) {
      rules.removeAt(ruleIndex);
    }
  }

  addApprover(expenseRuleIndex: number, ruleIndex: number, approver: IRuleApprover | null = null, isDisabled: boolean = true) {
    const userItem = this._fb.group<IRuleApproverForm>({
      approverId: this._fb.control(approver?.approverId ?? null, Validators.required),
      sequenceNo: this._fb.control(approver?.sequenceNo ?? this.getApprovals(expenseRuleIndex, ruleIndex).length + 1, Validators.required)
    });

    if (isDisabled) {
      userItem.disable();
    }
    this.getApprovals(expenseRuleIndex, ruleIndex).push(userItem);
  }

  removeApprover(expenseRuleIndex: number, ruleIndex: number, approverIndex: number) {
    const approvers = this.getApprovals(expenseRuleIndex, ruleIndex);
    if (approvers) {
      approvers.removeAt(approverIndex);
    }
  }

  getControl(group: FormGroup, name: string): FormControl {
    return group.get(name) as FormControl;
  }
  getRules(expenseRuleIndex: number): FormArray {
    return this.expenseRuleForm.at(expenseRuleIndex).get('rules') as FormArray;
  }

  getApprovals(expenseRuleIndex: number, ruleIndex: number): FormArray {
    return this.getRules(expenseRuleIndex).at(ruleIndex).get('ruleApprovers') as FormArray;
  }

  getAvailableUsers(expenseRuleIndex: number, ruleIndex: number, approverIndex: number, allUsers: any[]) {
    const approvals = this.getApprovals(expenseRuleIndex, ruleIndex);

    const selectedIds = approvals.controls.map((c) => c.get('approverId')?.value).filter((v) => v !== null && v !== undefined && v !== 0);

    const currentSelected = approvals.at(approverIndex)?.get('approverId')?.value;

    return allUsers.filter((u) => u?.id === currentSelected || !selectedIds.includes(u?.id));
  }

  patchFormValue(categoryData: ICategory[]) {
    this.expenseRuleForm.clear();

    categoryData.forEach(
      (
        {
          id: categoryId,
          name: categoryName,
          status,
          expenseRules,
          expenseApprovalsCount,
          expensePendingApprovalsCount,
          expenseRejectedApprovalsCount,
          expenseApprovedApprovalsCount,
          autoMappedExpenseCount,
          createdByUser,
          parties
        },
        categoryIndex
      ) => {
        const currentAssignments = Array.from(new Map(expenseRules.flatMap((rule) => rule.approvers.map((a) => a.approver)).map((app) => [app.id, app])).values());
        const expenseRuleBody: IExpenseRule = {
          categoryId,
          categoryName,
          status,
          rules: [],
          isEditing: false,
          expenseApprovalsCount: expenseApprovalsCount ?? 0,
          createdBy: createdByUser.displayName ?? '',
          currentAssignments: currentAssignments,
          expensePendingApprovalsCount: expensePendingApprovalsCount ?? 0,
          expenseRejectedApprovalsCount: expenseRejectedApprovalsCount ?? 0,
          expenseApprovedApprovalsCount: expenseApprovedApprovalsCount ?? 0,
          autoMappedExpenseCount: autoMappedExpenseCount ?? 0
        };
        this.addExpenseRule(expenseRuleBody);

        expenseRules.forEach(({ id: ruleId, categoryId: ruleCategoryId, fromAmount, toAmount, approvers }, ruleIndex) => {
          const ruleBody: IRuleCreate = {
            id: ruleId,
            categoryId: ruleCategoryId,
            fromAmount,
            toAmount,
            ruleApprovers: [],
            isEditing: false
          };
          this.addRule(categoryIndex, ruleBody);

          approvers
            .sort((a, b) => a.sequenceNo - b.sequenceNo)
            .forEach(({ approver: { id: approverId }, sequenceNo }) => {
              const approverBody: IRuleApprover = { approverId, sequenceNo };
              this.addApprover(categoryIndex, ruleIndex, approverBody);
            });
        });
      }
    );
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { StepsModule } from 'primeng/steps';
import { AddCompanyComponent } from '../../company/add-company/add-company.component';
import { NextStepModalComponent } from '../next-step-modal/next-step-modal.component';
import { AddBusinessComponent } from '../../business/add-business/add-business.component';
import { AddAccountantComponent } from '../../accountant/add-accountant/add-accountant.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';

@Component({
  selector: 'app-set-up-guide',
  imports: [DialogModule, StepsModule, AddCompanyComponent, NextStepModalComponent, AddBusinessComponent, AddAccountantComponent, ButtonComponent],
  templateUrl: './set-up-guide.component.html',
  styleUrl: './set-up-guide.component.scss'
})
export class SetUpGuideComponent implements OnInit {
  activeIndex: number = 0;
  dialogVisible: boolean = false;
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  skipMessage: string = '';
  buttonType = EButtonType;
  // Define permissions for each step
  permissions = {
    addCompany: true,
    companyAddedSuccessfully: true,
    addAccountant: true,
    accountantAddedSuccessfully: true,
    grantAccessToBusinessOwner: true,
    grantedSuccessfully: true,
    exeSetUp: true
  };

  steps = [
    { label: 'Add Company' },
    { label: 'Company Added Successfully' },
    { label: 'Add Accountant' },
    { label: 'Accountant Added Successfully' },
    { label: 'Add Business Owner' },
    { label: 'Granted Successfully' }
  ];

  ngOnInit(): void {
    this._store.select(selectPermissions).subscribe((permission) => {
      this.permissions.addCompany = this._permissionService.hasPermission(permission.permissions, 'Manage Company', 'Add');
      this.permissions.companyAddedSuccessfully = this._permissionService.hasPermission(permission.permissions, 'Manage Company', 'Add');
      this.permissions.addAccountant = this._permissionService.hasPermission(permission.permissions, 'Allocate Accountant', 'Add');
      this.permissions.accountantAddedSuccessfully = this._permissionService.hasPermission(permission.permissions, 'Allocate Accountant', 'Add');
      this.permissions.grantAccessToBusinessOwner = this._permissionService.hasPermission(permission.permissions, 'Manage Business', 'Add');
      this.permissions.grantedSuccessfully = this._permissionService.hasPermission(permission.permissions, 'Manage Business', 'Add');
    });
    this.getFirstAllowedStep();
  }

  // Helper method to find the first step with permission
  getFirstAllowedStep(): number {
    this.dialogVisible = true;
    for (let i = 0; i < this.steps.length; i++) {
      if (this.isStepAllowed(i)) {
        return i;
      }
    }
    return -1; // No steps allowed
  }

  // Helper method to find the next step with permission
  getNextStep(currentIndex: number): number {
    for (let i = currentIndex + 1; i < this.steps.length; i++) {
      if (this.isStepAllowed(i)) {
        return i;
      }
    }
    return -1; // No further steps allowed
  }

  // Check if the step is allowed based on permissions
  isStepAllowed(index: number): boolean {
    switch (index) {
      case 0:
        return this.permissions.addCompany;
      case 1:
        return this.permissions.companyAddedSuccessfully;
      case 2:
        return this.permissions.addAccountant;
      case 3:
        return this.permissions.accountantAddedSuccessfully;
      case 4:
        return this.permissions.grantAccessToBusinessOwner;
      case 5:
        return this.permissions.grantedSuccessfully;
      // case 6:
      //   return this.permissions.exeSetUp;
      default:
        return false;
    }
  }

  // Method to handle form submission and go to the next allowed step
  onSubmit(index: number) {
    if (typeof index !== 'number') {
      return;
    }
    const nextStep = this.getNextStep(this.activeIndex);
    if (nextStep !== -1) {
      this.activeIndex = nextStep;
    } else {
      this.activeIndex = -1; // No further steps allowed
      window.location.reload();
    }
  }

  finish() {
    this.activeIndex = -1;
    window.location.reload();
  }

  onDialogHide() {
    this.dialogVisible = false;
    this.activeIndex = -1;
  }

  onSkipMessage(message: string) {
    this.skipMessage = message;
  }
}

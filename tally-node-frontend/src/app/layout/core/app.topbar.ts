import { Component, ElementRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { ConfirmationService, MenuItem } from 'primeng/api';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { LayoutService } from '../service/layout.service';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SyncBtnComponent } from './sync-btn/sync-btn.component';
import { CompanyService } from '../../accomation/services/company.service';
import { CompanyListModel } from '../../shared/models/company.model';
import { ProfileDialogComponent } from './profile-dialog/profile-dialog.component';
import { LocalStorageService } from '../../shared/services/localstorage.service';
import { LocalStorageKey } from '../../shared/constant/localStorageKey.constant';
import { SharedService } from '../../shared/services/shared.service';
import { MenubarModule } from 'primeng/menubar';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../state/master-data/master-data.selector';
import { MasterDataService } from '../../shared/services/master-data.service';
import { EMasterDataType } from '../../shared/models/masterData.model';
import { selectCredits } from '../../state/common-storage/common.selector';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { EButtonType } from '../../shared/models/button.model';
import { selectPermissions } from '../../state/permission/permission.selector';
import { PermissionService } from '../../accomation/services/permission.service';
import { environment } from '../../../environments/environment';
import { AdminCommonService } from '../../super-admin/services/admin-common.service';
import { Subject, takeUntil } from 'rxjs';
import { CommonConstant } from '../../shared/constant/common.constant';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    MenubarModule,
    StyleClassModule,
    DialogModule,
    SelectModule,
    ReactiveFormsModule,
    SyncBtnComponent,
    ProfileDialogComponent,
    ButtonComponent
  ],
  template: `
    <div class="layout-topbar xl:flex justify-between items-center">
      <button class="layout-menu-button layout-topbar-action" (click)="_layoutService.onMenuToggle()">
        <i class="pi pi-bars"></i>
      </button>

      @if (!isSuperAdmin) {
        <a class="layout-topbar-logo" routerLink="/dashboard">
          <img style="transition: all 0.3s ease" [src]="logo" height="100" width="200" alt="logo" />
        </a>
      }

      @if (isSuperAdmin) {
        <a class="layout-topbar-logo">
          <img style="transition: all 0.3s ease" [src]="logo" height="100" width="200" alt="logo" />
        </a>
      }

      <div class="flex gap-2">
        @if (permissionToDownloadExe) {
          <app-button class="ml-4" [buttonType]="buttonType.CUSTOM_LINK" label="Tally Connector" tooltipText="Tally Connector" (click)="download()" />
        }

        <button
          class="layout-topbar-menu-button layout-topbar-action"
          pStyleClass=".additional-menu"
          enterFromClass="hidden"
          enterActiveClass="animate-scalein"
          leaveToClass="hidden"
          leaveActiveClass="animate-fadeout"
          [hideOnOutsideClick]="true"
        >
          <i class="pi pi-ellipsis-v"></i>
        </button>
      </div>

      <div
        #topbarmenu
        class="layout-topbar-menu hidden xl:flex justify-end items-center ml-auto additional-menu"
        [ngClass]="{
          'layout-topbar-menu-mobile-active': _layoutService._state.profileSidebarVisible
        }"
      >
        <div class="flex w-full flex-wrap gap-2 justify-around items-center">
          @if (!isSuperAdmin) {
            @if (appName === APP_NAME.ACCOMATION) {
              @if (companyList.length > 0) {
                <div class="padding-top-fix sm:pt-1 md:pr-5 sm:pr-1">
                  <form [formGroup]="addAccountantForm">
                    <div class="p-fluid p-formgrid grid text-align-start">
                      <div class="field col-12 md:col-12">
                        <p-select
                          class="select-company-dropdown-top-bar"
                          [options]="companyList"
                          id="selectedCompany"
                          formControlName="selectedCompany"
                          [filter]="true"
                          filterBy="businessName"
                          [appendTo]="'body'"
                          [showClear]="true"
                          [style]="{
                            width: '180px',
                            height: '35px'
                          }"
                          placeholder="Select a Company"
                          optionLabel="businessName"
                          [showClear]="false"
                          (onChange)="onCompanySelected($event.value)"
                        >
                          <ng-template let-item pTemplate="item">
                            <div class="flex align-items-center">
                              <span class="ml-2">{{ item.businessName }}</span>
                            </div>
                          </ng-template>
                        </p-select>
                      </div>
                    </div>
                  </form>
                </div>
              }

              @if (!!lastSyncTime) {
                <div class="text-[#23547B] bg-[#B3E5FC] text-sm px-2 py-0.5 text-center h-11		rounded-md sync-box">
                  last sync <br />
                  <span class="font-bold	">{{ lastSyncTime | date: 'dd-MM-yyyy h:mm a' }}</span>
                </div>
              }

              @if (!lastSyncTime) {
                <div class=" text-[#23547B] bg-[#B3E5FC] h-11	 text-md font-bold flex justify-center align-items-center text-center rounded-md p-2 ">Data Unavailable</div>
              }

              <app-sync-btn></app-sync-btn>

              @if (orgCredit) {
                <span class=" text-[#23547B] bg-[#B3E5FC] h-11	 text-md font-bold flex justify-center align-items-center text-center rounded-md p-2 "
                  >Total Credits : <span style="font-weight: 500">{{ orgCredit }}</span></span
                >
              }
            }

            <!-- <app-button [buttonType]="buttonType.PRIMARY" (onClick)="onClickUpgradePlan()" tooltipText="Upgrade Plan" [rounded]="false" label="Upgrade Plan" /> -->
            <!-- @if(permissionForPlan){ -->
          }

          <app-button [buttonType]="buttonType.USER_INFO" (onClick)="showProfileDialog()" />
        </div>
      </div>
    </div>

    <p-dialog [header]="selectedCompanies" [draggable]="false" [modal]="true" [(visible)]="profileDialog" [position]="'topright'" [style]="{ width: '16rem', top: '3.5rem' }">
      <ng-template pTemplate="header">
        <div class="profile-header">
          {{ selectedCompanies }}
        </div></ng-template
      >

      <ng-template pTemplate="body">
        <app-profile-dialog (onClose)="onCloseProfile()"></app-profile-dialog>
      </ng-template>
    </p-dialog>
  `
})
export class AppTopbar implements OnInit {
  @ViewChild('topbarmenu') menu!: ElementRef;
  @ViewChild('menubutton') menuButton!: ElementRef;
  @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

  appName: string = CommonConstant.APP_NAME.ACCOMATION;

  _store = inject(Store);
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _shareService = inject(SharedService);
  _layoutService = inject(LayoutService);
  _companyService = inject(CompanyService);
  _masterDataService = inject(MasterDataService);
  _permissionService = inject(PermissionService);
  _adminCommonService = inject(AdminCommonService);
  _confirmationService = inject(ConfirmationService);
  _localStorageService = inject(LocalStorageService);

  APP_NAME = CommonConstant.APP_NAME;
  userType!: string;
  items!: MenuItem[];
  itemsNew!: MenuItem[];
  buttonType = EButtonType;
  selectedCompanies: string = '';
  profileDialog: boolean = false;
  lastSyncTime: string | Date = '';
  companyList: CompanyListModel[] = [];
  orgCredit: number | string | null = null;
  permissionToDownloadExe: boolean = false;
  isSuperAdmin = this._adminCommonService.isSuperAdmin();

  addAccountantForm!: FormGroup;

  private readonly destroy$ = new Subject<void>();
  logo = CommonConstant.LOGO_URL.FULL_LOGO;

  ngOnInit(): void {
    this.appName = this._localStorageService.getAppName();
    if (!this.isSuperAdmin && this.appName === CommonConstant.APP_NAME.ACCOMATION) {
      this.getCompanyData();
      this.getOrgCredit();
      this.userType = this._localStorageService.getUserType() || '';
      this.selectedCompanies = this._localStorageService.getItem(LocalStorageKey.COMPANY_NAME) || '';

      this._store.select(selectMasterData).subscribe((masterData) => {
        this.lastSyncTime = this._masterDataService.getMasterData(masterData, EMasterDataType.LAST_SYNC_TIME);
      });
      this._store.select(selectPermissions).subscribe((permissions) => {
        this.permissionToDownloadExe = this._permissionService.hasPermission(permissions.permissions, 'Download Exe', 'Enable');
      });
      this._companyService.refreshTopBarCompany$.pipe(takeUntil(this.destroy$)).subscribe({
        next: () => {
          this.getCompanyData();
        }
      });
    }
  }
  toggleDarkMode() {
    this._layoutService.layoutConfig.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
  }

  getCompanyData() {
    this._companyService.getCompanyData('').subscribe({
      next: (response: any) => {
        this.companyList = response.data;

        this.initForms();
      },
      error: (error) => {}
    });
  }
  private initForms() {
    this.addAccountantForm = this._fb.group({
      selectedCompany: [null]
    });

    const companyId = this._localStorageService.getItem(LocalStorageKey.COMPANY_ID) ?? 'null';
    this.companyList.forEach((element) => {
      if (element.id === Number(companyId)) {
        this.addAccountantForm.patchValue({
          selectedCompany: element
        });
      }
    });
  }
  getOrgCredit() {
    this._store.select(selectCredits).subscribe((res) => {
      this.orgCredit = res || 'Unlimited';
    });
  }

  onCompanySelected(company: CompanyListModel) {
    this._confirmationService.confirm({
      message: `Are you sure you want to switch company - ${company.businessName}?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._shareService.onCompanySelect(company);
      },
      reject: () => {
        const companyId = this._localStorageService.getItem(LocalStorageKey.COMPANY_ID) ?? 'null';
        this.companyList.forEach((element) => {
          if (element.id === Number(companyId)) {
            this.addAccountantForm.patchValue({
              selectedCompany: element
            });
          }
        });
      }
    });
  }

  showProfileDialog() {
    this.profileDialog = true;
  }

  onClickUpgradePlan() {
    this._router.navigate(['plan/upgrade-plan']).then(() => {
      this.profileDialog = false;
    });
  }
  onCloseProfile() {
    this.profileDialog = false;
  }

  download() {
    window.open(environment.EXE_FILE_PATH);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

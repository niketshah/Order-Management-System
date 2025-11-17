import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../shared/services/auth.service';
import { ChangePasswordComponent } from '../../../accomation/components/auth/change-password/change-password.component';
import { DialogModule } from 'primeng/dialog';
import { SocketService } from '../../../shared/services/socket.service';
import { Store } from '@ngrx/store';
import { clearMasterData } from '../../../state/master-data/master-data.action';
import { AdminCommonService } from '../../../super-admin/services/admin-common.service';
import { clearPermissions } from '../../../state/permission/permission.action';
import { FirebaseUtilityService } from '../../../shared/utilities/firebase.utility.service';
import { EFirebaseAnalyticEvent } from '../../../shared/models/firebase.model';
import { CommonConstant } from '../../../shared/constant/common.constant';
import { LocalStorageService } from '../../../shared/services/localstorage.service';

@Component({
  selector: 'app-profile-dialog',
  imports: [CommonModule, ButtonModule, ChangePasswordComponent, DialogModule],
  templateUrl: './profile-dialog.component.html',
  styleUrl: './profile-dialog.component.scss'
})
export class ProfileDialogComponent implements OnInit {
  @Output() onClose: EventEmitter<void> = new EventEmitter();

  changePasswordDialog: boolean = false;

  _store = inject(Store);
  _router = inject(Router);
  _authService = inject(AuthService);
  _socketService = inject(SocketService);
  _adminCommonService = inject(AdminCommonService);
  _firebaseUtilityService = inject(FirebaseUtilityService);
  _localStorageService = inject(LocalStorageService);

  isSuperAdmin = this._adminCommonService.isSuperAdmin();
  appName: string = CommonConstant.APP_NAME.ACCOMATION;
  APP_NAME = CommonConstant.APP_NAME;

  ngOnInit(): void {
    this.appName = this._localStorageService.getAppName();
  }

  onClickProfile() {
    this._router.navigate(['profile/my-profile']).then(() => {
      this.onClose.emit();
    });
  }

  onClickPlan() {
    this._router.navigate(['profile/my-plan']).then(() => {
      this.onClose.emit();
    });
  }

  onClickUpgradePlan() {
    this._router.navigate(['plan/upgrade-plan']).then(() => {
      this.onClose.emit();
    });
  }

  changePassword() {
    this.changePasswordDialog = true;
    // this.onClose.emit()
  }

  logout() {
    let token = this._authService.getToken();
    this._authService.logOutHistory(String(token)).subscribe({
      next: () => this.handleLogout(),
      error: () => this.handleLogout()
    });
  }

  onCloseChangePassword() {
    this.changePasswordDialog = false;
  }

  handleLogout() {
    this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.LOGOUT);
    this._authService.clearStorageData();
    this._socketService.disconnectSocket();
    this._store.dispatch(clearMasterData());
    this._store.dispatch(clearPermissions());
    setTimeout(() => {
      this._authService.navigateToLoginPage();
    }, 100);
  }
}

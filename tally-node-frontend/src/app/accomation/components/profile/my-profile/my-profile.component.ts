import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { ProfileService, UserDataResponse } from '../../../services/profile.service';
import { MessageService } from 'primeng/api';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';

@Component({
  selector: 'app-my-profile',
  imports: [CommonModule, ReactiveFormsModule, CardModule, FloatLabelModule, InputTextModule],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss'
})
export class MyProfileComponent {
  myProfileForm!: FormGroup;
  selectedCompany: string = '';
  private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly messageService = inject(MessageService);
  private readonly localStorageService = inject(LocalStorageService);

  ngOnInit(): void {
    this.initialForm();
    this.getProfileData();
  }

  initialForm() {
    this.myProfileForm = this.fb.group({
      name: [''],
      email: [''],
      phoneNo: [''],
      role: [''],
      orgName: [''],
      orgAdminName: ['']
    });
    this.myProfileForm.disable();
  }

  getProfileData() {
    this.selectedCompany = this.localStorageService.getItem(LocalStorageKey.COMPANY_ID) || '';
    this.profileService.getUserProfile().subscribe({
      next: (response: any) => {
        const userData = response.data;
        this.fillUserProfile(userData);
      },
      error: (error) => this.handleError(error)
    });
  }

  fillUserProfile(userData: UserDataResponse) {
    const userRoles = userData.userRoles.filter((e: any) => e.status === 'active');
    const selectRole = userRoles[0].roleId.name;
    this.myProfileForm.patchValue({
      name: userData?.displayName,
      email: userData?.email,
      phoneNo: userData?.number,
      role: selectRole,
      orgName: userData?.organizationId?.name,
      orgAdminName: userData?.organizationId?.createdByUser?.displayName
    });
  }

  private handleError(error: any) {
    const errorMessage = error.error && error.error.message ? error.error.message : 'Something Went Wrong.Please contact your administrator';
    this.messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }
}

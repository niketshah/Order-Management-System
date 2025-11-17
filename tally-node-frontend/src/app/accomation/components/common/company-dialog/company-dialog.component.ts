import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';
import { CompanyService } from '../../../services/company.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { SharedService } from '../../../../shared/services/shared.service';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { CommonModule } from '@angular/common';
import { FloatLabelModule } from 'primeng/floatlabel';
import { DividerModule } from 'primeng/divider';
import { CompanyListModel } from '../../../../shared/models/company.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { SessionStorageService } from '../../../../shared/services/session-storage.service';

@Component({
  selector: 'app-company-dialog',
  templateUrl: './company-dialog.component.html',
  styleUrls: ['./company-dialog.component.scss'],
  imports: [DialogModule, SelectModule, ReactiveFormsModule, CommonModule, FloatLabelModule, DividerModule]
})
export class CompanyDialogComponent implements OnInit, OnDestroy {
  onPageLoadNoCompanySelected = false;
  companyList: any = [];
  selectCompanyForm!: FormGroup;
  private subscription: Subscription = new Subscription();

  _fb = inject(FormBuilder);
  _shareService = inject(SharedService);
  _companyService = inject(CompanyService);
  _sessionStorageService = inject(SessionStorageService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);

  ngOnInit() {
    this.subscription.add(
      this._shareService.showSelectCompanyDialogPopup.subscribe((res: boolean) => {
        if (res) {
          this.getCompanyData();
        } else {
          this.onPageLoadNoCompanySelected = false;
        }
      })
    );
  }

  onCompanySelected(company: CompanyListModel) {
    this._shareService.onCompanySelect(company);
    this._shareService.releaseSelectCompanyPopup.next(true);
    setTimeout(() => {
      this.onPageLoadNoCompanySelected = false;
    });
  }

  getCompanyData() {
    this._companyService.getCompanyData('').subscribe({
      next: (response: any) => {
        if (response.totalCount) {
          this.companyList = response.data;
          this.initForms();
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  private initForms() {
    this.selectCompanyForm = this._fb.group({
      selectedCompany: [null, Validators.required]
    });

    this.companyList.forEach((element: any) => {
      const companyId = Number(localStorage.getItem(LocalStorageKey.COMPANY_ID));
      if (element.id === companyId) {
        this.selectCompanyForm.patchValue({
          selectedCompany: element
        });
      }
    });

    this.onPageLoadNoCompanySelected = true;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}

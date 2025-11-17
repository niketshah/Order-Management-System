import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LedgerMasterAccessService } from '../../services/ledger-master-access.service';
import { InputComponent } from '../../../shared/components/input/input.component';
import { ILedgerMasterAccessLoginForm } from '../../models/ledger-master-access.model';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';
import { CommonConstant } from '../../../shared/constant/common.constant';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { LocalStorageService } from '../../../shared/services/localstorage.service';
import { AuthService } from '../../../shared/services/auth.service';
import { Router } from '@angular/router';
import { LocalStorageKey } from '../../../shared/constant/localStorageKey.constant';

@Component({
  selector: 'app-ledger-master-access',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './ledger-master-access.component.html',
  styleUrl: './ledger-master-access.component.scss'
})
export class LedgerMasterAccessComponent implements OnInit {
  _fb = inject(FormBuilder);
  _ledgerMasterAccessService = inject(LedgerMasterAccessService);
  _messageHandlerService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  _authService = inject(AuthService);
  _router = inject(Router);

  logo = CommonConstant.LOGO_URL.FULL_LOGO;
  buttonType = EButtonType;

  form: FormGroup<ILedgerMasterAccessLoginForm> = this._fb.group<ILedgerMasterAccessLoginForm>({
    mobileNo: this._fb.control(null, [Validators.required, Validators.pattern('^[0-9]{6,15}$')]),
    password: this._fb.control(null, [Validators.required, Validators.minLength(6)])
  });

  constructor() {
    this._localStorageService.setAppName(CommonConstant.APP_NAME.PUBLIC_ORDER_APPROVAL);
  }

  ngOnInit(): void {}

  getControlName(controlName: keyof ILedgerMasterAccessLoginForm) {
    return this.form.controls[controlName];
  }

  onSubmit() {
    if (this.form.valid) {
      const formValue = this.form.getRawValue();
      this._ledgerMasterAccessService.login(formValue).subscribe({
        next: (res) => {
          if (res.data.token) {
            this._authService.setToken(res.data.token);
            this._localStorageService.setPartyGUID(res.data.partyGUID);
            this._localStorageService.setItem(LocalStorageKey.COMPANY_ID, res.data.companyId);
            this._router.navigate(['public/stock-list']);
          }
        },
        error: (err) => {
          this._messageHandlerService.handleError(err);
        }
      });
    }
  }
}

import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { Router } from '@angular/router';
import { CompanyService } from '../../../services/company.service';
import { MessageService } from 'primeng/api';
import { AddCompanyModel, CityModel, CountryModel, IGstResponse, IndustryModel, StateModel } from '../../../../shared/models/company.model';
import { AuthService } from '../../../../shared/services/auth.service';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { UtilityService } from '../../../services/utility.service';

interface ReceivedData {
  isEdit: boolean;
  editInfo: number;
}
@Component({
  selector: 'app-add-company',
  imports: [SelectModule, ReactiveFormsModule, FloatLabelModule, InputTextModule, ButtonComponent],
  templateUrl: './add-company.component.html',
  styleUrl: './add-company.component.scss'
})
export class AddCompanyComponent implements OnInit {
  @Input() activeIndex!: number;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();

  @Input()
  set editData(editData: any) {
    this.receivedData = editData;
  }

  _router = inject(Router);
  _fb = inject(FormBuilder);
  _authService = inject(AuthService);
  _utilityService = inject(UtilityService);
  _messageService = inject(MessageService);
  _companyService = inject(CompanyService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  buttonType = EButtonType;
  addCompanyForm!: FormGroup;

  receivedData: ReceivedData = {
    isEdit: false,
    editInfo: 0
  };

  virtualScroll: boolean = true;
  virtualScrollItemSize: number = 38;

  cityData: CityModel[] = [];
  stateData: StateModel[] = [];
  countryData: CountryModel[] = [];
  industryData: IndustryModel[] = [];

  ngOnInit(): void {
    this.initForms();
    this.getIndustry();
    this.getStateData();
    this.getCountryData();
    if (this.receivedData.isEdit) {
      this.setFormData();
    }
  }

  private initForms() {
    this.addCompanyForm = this._fb.group({
      gstNumber: [null, [Validators.pattern(/^(0[1-9]|1[0-9]|2[0-9]|3[0-7])[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)]],
      panNumber: [null, [Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
      businessName: ['', [Validators.required]],
      address: ['', Validators.required],
      locality: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      country: ['', Validators.required],
      industry: ['', Validators.required]
    });
  }

  onChangeGst(event: any) {
    const gstNumber = this.addCompanyForm.get('gstNumber')?.value;

    if (gstNumber) {
      this.addCompanyForm.get('panNumber')?.patchValue(gstNumber.slice(2, 12));
      const gstState = this.stateData.find((x) => x.stateCode === gstNumber.slice(0, 2));
      if (gstState) {
        this.addCompanyForm.get('state')?.patchValue(gstState);
      }

      this.onStateChange(gstState?.id as number);
    }
  }

  capitalizeGst() {
    const gstNumber: string = this.addCompanyForm.get('gstNumber')?.value;
    if (gstNumber?.length) {
      this.addCompanyForm.get('gstNumber')?.setValue(gstNumber.toUpperCase());
    }
  }

  setFormData() {
    if (this.receivedData.isEdit) {
      this._companyService.getCompanyById(this.receivedData.editInfo).subscribe({
        next: (response: any) => {
          const { state, country, industryId, gstNumber, panNumber, businessName, address, locality, cityId } = response.data;

          if (state?.id && country?.id) {
            this.onStateChange(state.id);
          }
          const industry = this.industryData.find((e) => e.id === industryId.id);

          const fetchState = this.stateData.find((e) => e.id === state.id);

          this.addCompanyForm.patchValue({
            gstNumber: gstNumber,
            panNumber: panNumber,
            businessName: businessName,
            address: address,
            locality: locality,
            city: cityId,
            state: fetchState,
            country,
            industry
          });
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    }
  }

  onSubmit() {
    if (this.addCompanyForm.valid) {
      const formData = this.addCompanyForm.value;

      const body: AddCompanyModel = {
        gstNumber: formData.gstNumber,
        panNumber: formData.panNumber,
        businessName: formData.businessName,
        address: formData.address,
        locality: formData.locality,
        cityId: formData.city.id,
        industryId: formData.industry.id,
        userId: Number(this._localStorageService.getUserId())
      };

      if (this.receivedData.isEdit) {
        this._companyService.updateCompany(this.receivedData.editInfo, body).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.submit.emit(-1);
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      } else {
        this._companyService.addCompanyData(body).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            if (this._router.url === '/dashboard') {
              this.submit.emit(this.activeIndex);
            } else {
              this.submit.emit(-1);
            }
          },
          error: (error: any) => {
            this._messageHandlerService.handleError(error);
          }
        });
      }
    } else {
      markFormGroupTouched(this.addCompanyForm);
    }
  }

  getCountryData() {
    this._companyService.getCountryData().subscribe({
      next: (response: any) => {
        this.countryData = response.data;

        this.addCompanyForm.controls['country'].setValue(this.countryData[0]);
        this.addCompanyForm.controls['country'].disable();
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  getStateData() {
    this._companyService.getGSTStatesData().subscribe({
      next: (response: any) => {
        this.stateData = response.data;
      },
      error: (error: any) => this._messageHandlerService.handleError(error)
    });
  }

  onStateChange(stateValue: number, defaultSelectCityName: string | null = null) {
    this._companyService.getCityData(stateValue).subscribe({
      next: (response: any) => {
        this.cityData = response.data;
        if (defaultSelectCityName) {
          const city = this.cityData?.find((e) => e.name?.toLowerCase()?.trim() === defaultSelectCityName.toLowerCase()?.trim()) || null;
          this.addCompanyForm.get('city')?.setValue(city);
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  getGSTDetails() {
    const formData = this.addCompanyForm.getRawValue();

    const gstNumber = formData.gstNumber?.toUpperCase?.();

    if (!gstNumber) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly, Enter GST number' } });
    }

    this._companyService.fetchGstDetails(gstNumber).subscribe({
      next: (response) => {
        const gstDetails = response.data;
        if (gstDetails?.success) {
          this.patchCompanyForm(gstDetails);
        }
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  patchCompanyForm(data: IGstResponse) {
    const gstDetails = data.result;

    const addressDetails = gstDetails?.pradr?.addr ?? {};
    const fetchState = this.stateData.find((e) => e.name.trim() === addressDetails.stcd?.trim?.());

    this.onStateChange(fetchState?.id as number, addressDetails.dst);
    this.addCompanyForm.patchValue({
      gstNumber: gstDetails?.gstin,
      panNumber: gstDetails?.gstin?.slice?.(2, 12),
      businessName: gstDetails?.tradeNam,
      address: `${addressDetails.bno || ''}${addressDetails.bnm === '-' ? '' : addressDetails.bnm}, ${addressDetails.st}`,
      locality: addressDetails.locality ? `${addressDetails.loc}, ${addressDetails.locality}` : `${addressDetails.loc}`,
      state: fetchState
    });
  }

  private getIndustry() {
    this._authService.getIndustry().subscribe({
      next: (response: any) => {
        this.industryData = this._utilityService.sortDropdown(response.data, 'name');
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }
}

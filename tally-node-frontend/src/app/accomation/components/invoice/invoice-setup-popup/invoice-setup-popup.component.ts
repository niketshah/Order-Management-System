import { Component, EventEmitter, inject, Output } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Panel } from 'primeng/panel';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InvoiceSetupFormService } from '../../../services/invoice-setup-form.service';
import { map, Subscription } from 'rxjs';
import { IGstRegistrationModel, IVoucherNumberSerialModel, IVoucherTypeModel } from '../../../../shared/models/tallyMasterData.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { TableModule } from 'primeng/table';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { ReactiveFormsModule } from '@angular/forms';
import { InvoiceService } from '../../../../shared/services/invoice.service';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { CompanyService } from '../../../services/company.service';
import { StateModel } from '../../../../shared/models/company.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { InvoiceSetupService } from '../../../services/invoiceSetup.service';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { IInvoiceSetup } from '../../../../shared/models/invoiceSetupModel.model';

@Component({
  selector: 'app-invoice-setup-popup',
  imports: [Dialog, Panel, ButtonComponent, TableModule, TableInputComponent, LedgerSelectComponent, ReactiveFormsModule, InputSelectComponent],
  templateUrl: './invoice-setup-popup.component.html',
  styleUrl: './invoice-setup-popup.component.scss'
})
export class InvoiceSetupPopupComponent {
  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();

  _formService = inject(InvoiceSetupFormService);
  _invoiceService = inject(InvoiceService);
  _masterDataService = inject(MasterDataService);
  _companyService = inject(CompanyService);
  _ledgerMapper = inject(LedgerMapperService);
  _invoiceSetupService = inject(InvoiceSetupService);

  _messageHandlerService = inject(MessageHandlerService);
  _store = inject(Store);
  isDialogVisible: boolean = true;
  subscriptions: Subscription[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  voucherNumberSerialData: IVoucherNumberSerialModel[][] = [];
  stateData: StateModel[] = [];

  buttonType = EButtonType;

  ngOnInit() {
    this.fetchMasterData();
    this.getStateData();
    this.getInvoiceSetup();
  }
  fetchMasterData() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];

        if (this.gstRegistrationData.length === 1) {
          const gst = this.gstRegistrationData[0];

          if (this._formService.invoiceSetupSeriesForm.length > 0) {
            const firstSeries = this._formService.invoiceSetupSeriesForm.at(0);
            firstSeries.patchValue({
              gstRegistration: gst.name,
              gstRegistrationGUID: gst.guid
            });
          } else {
            this._formService.addInvoiceSetupSeries({
              gstRegistration: gst.name,
              gstRegistrationGUID: gst.guid
            });
          }

          this.onGstRegistrationChange(gst, 0);
        }
      })
    );
    this.subscriptions.push(
      this._store
        .select(selectMasterData)
        .pipe(
          map((masterData) => {
            const voucherTypes = this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE) as IVoucherTypeModel[];
            return voucherTypes?.filter((x) => x.parent === 'Sales') ?? [];
          })
        )
        .subscribe((res) => {
          this.voucherTypeData = res;
        })
    );
  }
  getInvoiceSetup() {
    this._invoiceSetupService.getInvoiceSetup().subscribe({
      next: (res) => {
        if (res.data) {
          this._formService.patchFormValue(res.data);
          this.patchVoucherSeries();
        } else if (this.gstRegistrationData?.length) {
          this.gstRegistrationData.forEach((e) => {
            this._formService.addInvoiceSetupSeries({
              gstRegistration: e.name,
              gstRegistrationGUID: e.guid,
              companyGSTIN: e.gstNumber
            });
          });
        }
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  patchVoucherSeries() {
    this.invoiceSetupSeries.controls.forEach((form, index) => {
      const val = form.get('voucherTypeGUID')?.value;
      const series = form.get('voucherSeries')?.value;
      if (val && series) {
        const entity = this.voucherTypeData.find((x) => x.guid === val);
        this.onVoucherTypeChange(entity, index, series);
      }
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

  get invoiceSetupSeries() {
    return this._formService.invoiceSetupSeriesForm;
  }
  addNewItem() {
    this._formService.addInvoiceSetupSeries();
  }

  removeItem(index: number) {
    this._formService.removeInvoiceSeries(index);
  }
  onGstRegistrationChange(entity: IGstRegistrationModel, index: number) {
    this.invoiceSetupSeries.at(index).get('companyGSTIN')?.setValue(entity?.gstNumber);
  }
  onVoucherTypeChange(tEntity: IVoucherTypeModel | undefined, index: number, voucherSerial?: string) {
    this.voucherNumberSerialData[index] = tEntity?.voucherNumberSeries ?? [];
    const seriesData = this.voucherNumberSerialData[index];
    if (seriesData.length === 1) {
      this.invoiceSetupSeries
        .at(index)
        .get('voucherSeries')
        ?.setValue(seriesData[0]?.name ?? null);
    } else if (voucherSerial && seriesData.some((x) => x.name === voucherSerial)) {
      this.invoiceSetupSeries.at(index).get('voucherSeries')?.setValue(voucherSerial);
    } else {
      this.invoiceSetupSeries.at(index).get('voucherSeries')?.setValue(null);
    }
  }

  onSubmit() {
    if (this._formService.isFormValid()) {
      const formValue = this._formService.invoiceSetupForm.getRawValue() as IInvoiceSetup;
      this._invoiceSetupService.createInvoiceSetup(formValue).subscribe({
        next: (res) => {
          this._messageHandlerService.handleSuccess(res.message);
          this.onCloseDialog();
        },
        error: (err) => this._messageHandlerService.handleError(err)
      });
    } else {
      markFormGroupTouched(this._formService.invoiceSetupForm);
    }
  }
  onCloseDialog(): void {
    this.onClose.emit(false);
  }
}

import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { Subscription } from 'rxjs';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { IGstClassification, IStockGroupModel, IStockItemLedgerDataModel, IStockUnitModel } from '../../../../shared/models/tallyMasterData.model';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { ICreateStockLedger, IItemStockData, IStockLedgerForm } from '../../../../shared/models/stockLedger.model';
import { selectLookupMasterData } from '../../../../state/lookup-master-data/lookup-master-data.selector';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { ELookupMasterDataType, ILookupMasterDataModel, LookupMasterDataTypeCd } from '../../../../shared/models/lookupMasterData.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { hsnSacCodeLengthValidator } from '../../../../shared/utils/common.utils';
import { StockLedgersService } from '../../../services/stock-ledger.service';
import { stockNameExistsValidator } from '../../../validator/stockNameExistsValidator';

@Component({
  selector: 'app-add-stock-ledger',
  imports: [CommonModule, ReactiveFormsModule, DialogModule, InputComponent, InputSelectComponent, ButtonComponent],
  templateUrl: './add-stock-ledger.component.html',
  styleUrl: './add-stock-ledger.component.scss'
})
export class AddStockLedgerComponent {
  private subscription: Subscription = new Subscription();
  subscriptions: Subscription[] = [];

  @Input() displayLedgerDialog!: boolean;
  @Input() header!: string;
  @Input() itemData: IItemStockData | null = null;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _socketService = inject(SocketService);
  _stockLedgersService = inject(StockLedgersService);
  _masterDataService = inject(MasterDataService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  stockUnitData: IStockUnitModel[] = [];
  stockGroupData: IStockGroupModel[] = [];
  stockItemData: IStockItemLedgerDataModel[] = [];
  hsnSourceData: ILookupMasterDataModel[] = [];
  gstSourceData: ILookupMasterDataModel[] = [];
  typeOfSupplyData: ILookupMasterDataModel[] = [];
  gstClassificationData: IGstClassification[] = [];
  gstApplicableData: ILookupMasterDataModel[] = [];
  taxabilityTypeData: ILookupMasterDataModel[] = [];

  buttonType = EButtonType;

  addStockLedgerFrom: FormGroup<IStockLedgerForm> = this._fb.group<IStockLedgerForm>({
    stockGroup: this._fb.control(null, Validators.required),
    unit: this._fb.control(null, Validators.required),
    stockName: this._fb.control(null, [Validators.required, Validators.maxLength(51)], [stockNameExistsValidator(this.stockItemData)]),
    gstApplicable: this._fb.control(LookupMasterDataTypeCd.GST_APPLICABLE.APPLICABLE, Validators.required),
    hsnSource: this._fb.control(null),
    hsnClassification: this._fb.control(null),
    hsnCode: this._fb.control(null, hsnSacCodeLengthValidator),
    gstSource: this._fb.control(null),
    gstClassification: this._fb.control(null),
    taxabilityType: this._fb.control(null),
    gstRate: this._fb.control(null),
    rcmApplicable: this._fb.control(false),
    itcIneligible: this._fb.control(false),
    typeOfSupply: this._fb.control(LookupMasterDataTypeCd.TYPE_OF_SUPPLY.GOODS)
  });
  formControl = this.addStockLedgerFrom.controls;

  ngOnInit(): void {
    this.handleSocketResponse();
    this._store.select(selectMasterData).subscribe((masterData) => {
      this.stockUnitData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_UNITS);
      this.stockGroupData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_GROUPS);
      this.gstClassificationData = this._masterDataService.getMasterData(masterData, EMasterDataType.GST_CLASSIFICATION);
      this.stockItemData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS) || [];
      const stockNameControl = this.addStockLedgerFrom.get('stockName');
      if (stockNameControl) {
        stockNameControl.setAsyncValidators(stockNameExistsValidator(this.stockItemData));
        stockNameControl.updateValueAndValidity();
      }
    });
    this.getLookupMasterData();
    if (this.itemData) {
      this.formControl.stockName.setValue(this.itemData?.stockName ?? null);
    }
    this.onGstApplicableChange(LookupMasterDataTypeCd.GST_APPLICABLE.APPLICABLE);
  }
  onStockNameChange() {
    this.addStockLedgerFrom?.controls.stockName.setValue(this.addStockLedgerFrom?.controls.stockName.value);
  }

  getLookupMasterData() {
    this.subscriptions.push(
      this._store.select(selectLookupMasterData).subscribe((masterData) => {
        this.gstApplicableData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.GST_APPLICABLE);
        this.hsnSourceData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.HSN_SOURCE);
        this.gstSourceData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.GST_SOURCE);
        this.taxabilityTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.TAXABILITY_TYPE);
        this.typeOfSupplyData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.TYPE_OF_SUPPLY);
      })
    );
  }
  getAddStockLedgerForm(controlName: keyof ICreateStockLedger): FormControl {
    return this.addStockLedgerFrom.get(controlName) as FormControl;
  }

  // Add Ledger Via Socket
  onSubmit() {
    if (this.addStockLedgerFrom.valid) {
      const stockLedgerData = this.addStockLedgerFrom.getRawValue();

      const companyId = this._localStorageService.getCompanyId();

      const jsonData: ICreateStockLedger = {
        stockName: stockLedgerData.stockName ?? '',
        stockGroup: stockLedgerData.stockGroup ?? '',
        unit: stockLedgerData.unit ?? '',
        gstApplicable: stockLedgerData.gstApplicable ?? '',
        hsnSource: stockLedgerData.hsnSource ?? '',
        hsnClassification: stockLedgerData.hsnClassification ?? '',
        hsnCode: stockLedgerData.hsnCode ?? '',
        gstSource: stockLedgerData.gstSource ?? '',
        gstClassification: stockLedgerData.gstClassification ?? '',
        taxabilityType: stockLedgerData.taxabilityType ?? '',
        gstRate: stockLedgerData.gstRate ?? 0,
        rcmApplicable: stockLedgerData.rcmApplicable ?? false,
        itcIneligible: stockLedgerData.itcIneligible ?? false,
        typeOfSupply: stockLedgerData.typeOfSupply ?? '',
        companyId: companyId ?? 0
      };
      if (this._tallyCompanyService.isTallyConnected()) {
        const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
        if (mappedTallyCompanyGuid) {
          this._socketService.sendMessage({
            event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
            data: {
              jsonData,
              mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
              xmlType: SocketConstants.XML_FILE_TYPE.POST_COMPANY_STOCK,
              companyId: companyId
            }
          });
        }
      } else {
        this._stockLedgersService.createStockLedger(jsonData).subscribe({
          next: (res) => {
            this._messageHandlerService.handleSuccess(res.message);
            this.closeDialog();
            this._tallyCompanyService.reSyncStockLedgerData();
          },
          error: (err) => this._messageHandlerService.handleError(err)
        });
      }
    } else {
      markFormGroupTouched(this.addStockLedgerFrom);
    }
  }

  // Handle Socket Subscription Response Based on event
  handleSocketResponse() {
    this.subscription.add(
      this._socketService.message$.subscribe((res) => {
        if (200 === res.status) {
          switch (res.event) {
            case SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE:
              const { isCreated, errorMsg, xmlType } = res.data;
              if (SocketConstants.XML_FILE_TYPE.POST_COMPANY_STOCK === xmlType) {
                if (isCreated) {
                  this._messageHandlerService.handleSuccess('Stock Item added successfully!');
                  this._tallyCompanyService.reSyncStockLedgerData();
                  this.closeDialog();
                } else {
                  this._messageHandlerService.handleError({ error: { message: errorMsg } });
                }
              }
              break;
            default:
              break;
          }
        }
      })
    );
  }

  onGstApplicableChange(value: string) {
    if (value === LookupMasterDataTypeCd.GST_APPLICABLE.APPLICABLE) {
      this.formControl.hsnSource.enable({ emitEvent: false });
      this.formControl.gstSource.enable({ emitEvent: false });

      this.formControl.hsnSource.setValue(LookupMasterDataTypeCd.HSN_SOURCE.AS_PER_COMPANY_STOCK_GROUP, { emitEvent: false });
      this.formControl.gstSource.setValue(LookupMasterDataTypeCd.GST_SOURCE.AS_PER_COMPANY_STOCK_GROUP, { emitEvent: false });

      this.onHsnSourceChange(LookupMasterDataTypeCd.HSN_SOURCE.AS_PER_COMPANY_STOCK_GROUP);
      this.onGstSourceChange(LookupMasterDataTypeCd.GST_SOURCE.AS_PER_COMPANY_STOCK_GROUP);

      this.formControl.hsnClassification.disable({ emitEvent: false });
      this.formControl.hsnCode.disable({ emitEvent: false });
      this.formControl.gstClassification.disable({ emitEvent: false });
      this.formControl.taxabilityType.disable({ emitEvent: false });
      this.formControl.gstRate.disable({ emitEvent: false });
      this.formControl.rcmApplicable.disable({ emitEvent: false });
      this.formControl.itcIneligible.disable({ emitEvent: false });
      this.formControl.typeOfSupply.enable({ emitEvent: false });
    } else {
      this.formControl.hsnSource.reset();
      this.formControl.hsnSource.disable();

      this.formControl.hsnClassification.reset();
      this.formControl.hsnClassification.disable();

      this.formControl.hsnCode.reset();
      this.formControl.hsnCode.disable();

      this.formControl.gstSource.reset();
      this.formControl.gstSource.disable();

      this.formControl.gstClassification.reset();
      this.formControl.gstClassification.disable();

      this.formControl.taxabilityType.reset();
      this.formControl.taxabilityType.disable();

      this.formControl.gstRate.reset();
      this.formControl.gstRate.disable();

      this.formControl.rcmApplicable.setValue(false);
      this.formControl.rcmApplicable.disable();

      this.formControl.itcIneligible.setValue(false);
      this.formControl.itcIneligible.disable();

      this.formControl.typeOfSupply.reset();
      this.formControl.typeOfSupply.disable();
    }

    this.addStockLedgerFrom.updateValueAndValidity();
  }

  onHsnSourceChange(value: string) {
    if (value && value == LookupMasterDataTypeCd.GST_SOURCE.USE_GST_CLASSIFICATION) {
      this.onHsnClassificationChange('');
      this.formControl.hsnClassification.enable();
    } else {
      this.formControl.hsnClassification.disable();
      this.addStockLedgerFrom.updateValueAndValidity();
      this.formControl.hsnClassification.reset();
      this.formControl.hsnCode.reset();
    }
    if (value && value == LookupMasterDataTypeCd.GST_SOURCE.SPECIFY_DETAILS_HERE) {
      this.formControl.hsnCode.enable();
      if (this.itemData) {
        this.formControl.hsnCode.setValue((this.itemData as IItemStockData).hsnCode ?? null);
      }
    } else {
      this.formControl.hsnCode.disable();
    }

    this.addStockLedgerFrom.updateValueAndValidity();
  }

  onHsnClassificationChange(value: string) {
    if (value) {
      const hsnClassification = this.gstClassificationData.find((x) => x.gstClassificationName?.toLowerCase() === value?.toLowerCase());
      this.formControl.hsnCode.setValue(hsnClassification?.hsnDetails?.hsnCode ?? '');
    } else {
      this.formControl.hsnCode.setValue(null);
    }
  }

  onGstSourceChange(value: string) {
    this.formControl.gstClassification.reset();
    this.formControl.gstRate.reset();
    this.formControl.rcmApplicable.setValue(false);
    this.formControl.itcIneligible.setValue(false);
    this.formControl.taxabilityType.reset();

    if (value === LookupMasterDataTypeCd.GST_SOURCE.SPECIFY_DETAILS_HERE) {
      this.formControl.taxabilityType.setValue(LookupMasterDataTypeCd.TAXABILITY_TYPE_CD.TAXABLE);
      if (this.itemData) {
        this.formControl.gstRate.setValue((this.itemData as IItemStockData).gstRate ?? null);
        this.formControl.rcmApplicable.setValue((this.itemData as IItemStockData).rcmApplicable ?? null);
        this.formControl.itcIneligible.setValue((this.itemData as IItemStockData).itcIneligible ?? null);
        this.formControl.taxabilityType.setValue((this.itemData as IItemStockData).taxabilityType ?? null);
      }
      this.formControl.gstRate.enable();
      this.formControl.rcmApplicable.enable();
      this.formControl.itcIneligible.enable();
    } else {
      this.formControl.gstRate.disable();
      this.formControl.rcmApplicable.disable();
      this.formControl.itcIneligible.disable();
    }

    if (value === LookupMasterDataTypeCd.GST_SOURCE.USE_GST_CLASSIFICATION) {
      this.formControl.gstClassification.enable();
    } else {
      this.formControl.gstClassification.disable();
    }
  }

  onGstClassificationChange(value: string) {
    if (value) {
      const selectedGstClassification = this.gstClassificationData.find((x) => x.gstClassificationName?.toLowerCase() === value?.toLowerCase());
      this.formControl.taxabilityType.setValue(selectedGstClassification?.gstDetails.taxability as string);
      this.formControl.gstRate.setValue(Number(selectedGstClassification?.stateWiseDetails[0].rateDetails[2].rate));
      this.formControl.rcmApplicable.setValue(selectedGstClassification?.gstDetails?.rcmApplicable === 'Yes');
      this.formControl.itcIneligible.setValue(selectedGstClassification?.gstDetails?.itcIneligible === 'Yes');
    } else {
      this.formControl.taxabilityType.setValue(null);
      this.formControl.gstRate.setValue(null);
      this.formControl.rcmApplicable.setValue(false);
      this.formControl.itcIneligible.setValue(false);
    }
  }

  closeDialog() {
    this.displayLedgerDialog = false;
    this.submit.emit();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}

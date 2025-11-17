import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { SocketService } from '../../../../shared/services/socket.service';
import { DialogModule } from 'primeng/dialog';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { Subscription } from 'rxjs';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { flattenLedgerGroups, markFormGroupTouched } from '../../../../shared/utilities/general';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { IGstClassification, IGstRegistrationModel, ILedgerGroupDataModel } from '../../../../shared/models/tallyMasterData.model';
import { selectAllLedgers, selectMasterData } from '../../../../state/master-data/master-data.selector';
import { Store } from '@ngrx/store';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { ELedgerGroupType, IAddLedgerForm } from '../../../../shared/models/addLedger.model';
import { StateModel, CountryModel, IGstResponseResult } from '../../../../shared/models/company.model';
import { CompanyService } from '../../../services/company.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ELookupMasterDataType, ILookupMasterDataModel, LookupMasterDataTypeCd } from '../../../../shared/models/lookupMasterData.model';
import { selectLookupMasterData } from '../../../../state/lookup-master-data/lookup-master-data.selector';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { partyNameExistsValidator } from '../../../validator/partyNameExist.validator';
import { ELedgerType, ILedger, IMasterLedgerItemData } from '../../../../shared/models/ledger.model';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { LedgerMasterService } from '../../../services/ledger-master.service';
import { findTopLevelReservedGroupName, hsnSacCodeLengthValidator } from '../../../../shared/utils/common.utils';
@Component({
  selector: 'app-add-ledger',
  templateUrl: './add-ledger.component.html',
  styleUrl: './add-ledger.component.scss',
  imports: [CommonModule, ReactiveFormsModule, DialogModule, InputComponent, InputSelectComponent, ButtonComponent]
})
export class AddLedgerComponent implements OnInit {
  @Input({ required: true }) displayLedgerDialog!: boolean;
  @Input({ required: true }) header!: string;
  @Input() itemData: IMasterLedgerItemData | null = null;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();

  private subscription: Subscription = new Subscription();
  subscriptions: Subscription[] = [];

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _socketService = inject(SocketService);
  _companyService = inject(CompanyService);
  _messageService = inject(MessageService);
  _ledgerMapper = inject(LedgerMapperService);
  _masterDataService = inject(MasterDataService);
  _confirmationService = inject(ConfirmationService);
  _localStorageService = inject(LocalStorageService);
  _tallyCompanyService = inject(TallyCompanyService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);
  _ledgerMasterService = inject(LedgerMasterService);

  buttonType = EButtonType;
  ledgerGroupType = ELedgerGroupType;

  stateData: StateModel[] = [];
  partyLedgerData: ILedger[] = [];
  allLedgerData: ILedger[] = [];
  countryData: CountryModel[] = [];
  hsnSourceData: ILookupMasterDataModel[] = [];
  gstSourceData: ILookupMasterDataModel[] = [];
  ledgerGroupData: ILedgerGroupDataModel[] = [];
  typeOfSupplyData: ILookupMasterDataModel[] = [];
  typeofLedgerData: ILookupMasterDataModel[] = [];
  appropriateToData: ILookupMasterDataModel[] = [];
  gstClassificationData: IGstClassification[] = [];
  gstApplicableData: ILookupMasterDataModel[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  taxabilityTypeData: ILookupMasterDataModel[] = [];
  gstSourceForLedgerData: ILookupMasterDataModel[] = [];
  includeInAssessableData: ILookupMasterDataModel[] = [];
  methodOfCalculationData: ILookupMasterDataModel[] = [];
  gstRegistrationTypeData: ILookupMasterDataModel[] = [];

  addLedgerFrom!: FormGroup<IAddLedgerForm>;

  ngOnInit(): void {
    this.getStateData();
    this.getCountryData();
    this.fetchMasterData();
    this.handleSocketResponse();
    this.onGstApplicableChange(LookupMasterDataTypeCd.GST_APPLICABLE.APPLICABLE);
    if (this.itemData) {
      this.addLedgerFrom?.controls.ledgerName.setValue(this.itemData?.ledgerName ?? null);
      this.addLedgerFrom?.controls.mailingName.setValue(this.itemData?.ledgerName ?? null);
      this.addLedgerFrom?.controls.gstIn.setValue(this.itemData?.gstIn ?? null);
    }
  }

  initForm() {
    this.addLedgerFrom = this._fb.group<IAddLedgerForm>({
      // Common Field
      ledgerName: this._fb.control(null, [Validators.required, Validators.maxLength(51)], [partyNameExistsValidator(this.allLedgerData)]),
      groupName: this._fb.control(null, [Validators.required, Validators.maxLength(51)]),
      maintainBalance: this._fb.control(true),
      creditPeriod: this._fb.control(null),
      ledgerGroupType: this._fb.control(null),
      topLevelReservedGroup: this._fb.control(null),

      //  Sundry Creditors and Debtors
      gstIn: this._fb.control(null, [Validators.pattern(/^(0[1-9]|1[0-9]|2[0-9]|3[0-7])[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/), Validators.maxLength(15)]),
      checkForCreditDays: this._fb.control(false),
      creditLimit: this._fb.control(null),
      mailingName: this._fb.control(null, Validators.maxLength(51)),
      mailingAddress1: this._fb.control(null, Validators.maxLength(51)),
      mailingAddress2: this._fb.control(null, Validators.maxLength(51)),
      mailingAddress3: this._fb.control(null, Validators.maxLength(51)),
      mailingAddress4: this._fb.control(null, Validators.maxLength(51)),
      mailingAddress5: this._fb.control(null, Validators.maxLength(51)),
      country: this._fb.control(null),
      state: this._fb.control(null),
      pinCode: this._fb.control(null, Validators.maxLength(6)),
      pan: this._fb.control(null, [Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/), Validators.maxLength(10)]),
      gstRegistrationType: this._fb.control(null),
      otherTerritory: this._fb.control(false),
      placeOfSupply: this._fb.control(null),

      // Incomes and Expenses
      includeInAssessableValue: this._fb.control(LookupMasterDataTypeCd.INCLUDE_IN_ASSESSABLE.NOT_APPLICABLE),
      appropriateTo: this._fb.control(null),
      methodOfCalculation: this._fb.control(LookupMasterDataTypeCd.METHOD_OF_CALCULATION.NOT_APPLICABLE),
      gstApplicable: this._fb.control(LookupMasterDataTypeCd.GST_APPLICABLE.APPLICABLE),
      hsnSacSource: this._fb.control(null),
      hsnClassification: this._fb.control(null),
      hsnSac: this._fb.control(null, hsnSacCodeLengthValidator),
      hsnDescription: this._fb.control(null),
      gstSource: this._fb.control(null),
      taxabilityType: this._fb.control(null),
      gstClassification: this._fb.control(null),
      gstRate: this._fb.control(null),
      rcmApplicable: this._fb.control(false),
      itcIneligible: this._fb.control(false),
      typeOfSupply: this._fb.control(LookupMasterDataTypeCd.TYPE_OF_SUPPLY.SERVICES),
      typeOfLedger: this._fb.control(LookupMasterDataTypeCd.TYPE_OF_LEDGER.DISCOUNT)
    });
  }

  fetchMasterData() {
    this.subscriptions.push(
      this._store.select(selectLookupMasterData).subscribe((masterData) => {
        this.gstApplicableData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.GST_APPLICABLE);
        this.hsnSourceData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.HSN_SOURCE);
        this.gstSourceData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.GST_SOURCE);
        this.taxabilityTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.TAXABILITY_TYPE);
        this.typeOfSupplyData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.TYPE_OF_SUPPLY);
        this.typeofLedgerData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.TYPE_OF_LEDGER);
        this.includeInAssessableData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.INCLUDE_IN_ASSESSABLE);
        this.appropriateToData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.APPROPRIATE_TO);
        this.methodOfCalculationData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.METHOD_OF_CALCULATION);
        this.gstSourceForLedgerData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.GST_SOURCE_FOR_LEDGER);
        this.gstRegistrationTypeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.GST_REGISTRATION_TYPE);
      }),

      this._ledgerMapper.getLedgers$([ELedgerType.PARTY_LEDGER]).subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
      }),

      this._store.select(selectAllLedgers).subscribe((allLedgers) => {
        this.allLedgerData = allLedgers;
      })
    );

    this._store.select(selectMasterData).subscribe((masterData) => {
      this.ledgerGroupData = flattenLedgerGroups(this._masterDataService.getMasterData(masterData, EMasterDataType.LEDGER_GROUPS));
      this.gstRegistrationData =
        (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];
      this.gstClassificationData = this._masterDataService.getMasterData(masterData, EMasterDataType.GST_CLASSIFICATION);
    });
    this.initForm();
  }

  getCountryData() {
    this._companyService.getCountryData().subscribe({
      next: (response: any) => {
        this.countryData = response.data;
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

  getGSTDetails() {
    const gstNumber = this.addLedgerFrom?.controls.gstIn.value?.toUpperCase();

    if (!gstNumber) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly, Enter GST number' } });
    }

    this._companyService.fetchGstDetails(gstNumber).subscribe({
      next: (response) => {
        const gstDetails = response.data;
        if (gstDetails?.success) {
          this.patchGstDetails(gstDetails.result);
        }
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  patchGstDetails(data: IGstResponseResult) {
    const gstNumber = this.addLedgerFrom?.controls.gstIn.value as string;
    const partyState = this.stateData.find((x) => x.stateCode === gstNumber.slice(0, 2))?.name || '';
    this.addLedgerFrom?.controls.ledgerName.setValue(data?.tradeNam);
    this.addLedgerFrom?.controls.mailingName.setValue(data?.tradeNam);
    this.addLedgerFrom?.controls.pinCode.setValue(data?.pradr?.addr?.pncd);
    this.addLedgerFrom?.controls.pan.setValue(gstNumber?.slice(2, 12));
    this.addLedgerFrom?.controls.state.setValue(partyState);
    this.addLedgerFrom?.controls.country.setValue(this.countryData[0]?.name);
    this.addLedgerFrom?.controls.mailingAddress1.setValue(data?.pradr?.addr?.bnm);
    this.addLedgerFrom?.controls.mailingAddress2.setValue(data?.pradr?.addr?.st);
    this.addLedgerFrom?.controls.mailingAddress3.setValue(data?.pradr?.addr?.loc);
    this.addLedgerFrom?.controls.mailingAddress4.setValue(data?.pradr?.addr?.dst);
    this.addLedgerFrom?.controls.mailingAddress5.setValue(data?.pradr?.addr?.stcd);
  }

  // Common Field

  onLedgerNameChange() {
    this.addLedgerFrom?.controls.mailingName.setValue(this.addLedgerFrom?.controls.ledgerName.value);
  }
  onGroupNameChange(groupName: string) {
    const groupInfo = this.ledgerGroupData.find((x) => x.groupName === groupName);
    const parentGroupName = groupInfo?.reservedName || groupInfo?.parentGroupName || '';
    let ledgerGroupType = null;
    if (this._ledgerMapper.sundryLedgerKeys.includes(parentGroupName?.toLowerCase())) {
      ledgerGroupType = ELedgerGroupType.CR_DR;
      this.addLedgerFrom.controls.maintainBalance.setValue(true);
      this.onMaintainBalanceChange(true);
    } else if (this._ledgerMapper.incomeLedgerKeys.includes(parentGroupName?.toLowerCase())) {
      ledgerGroupType = ELedgerGroupType.INC_EXP;
      this.addLedgerFrom.controls.maintainBalance.setValue(false);
      this.onMaintainBalanceChange(false);
    }
    this.addLedgerFrom.get('ledgerGroupType')?.setValue(ledgerGroupType);
    this.addLedgerFrom.get('topLevelReservedGroup')?.setValue(findTopLevelReservedGroupName(groupName, this.ledgerGroupData));
    if (this._ledgerMapper.maintainBalanceKeys.includes(parentGroupName?.toLowerCase())) {
      this.addLedgerFrom?.controls.maintainBalance.setValue(false);
      this.onMaintainBalanceChange(false);
    }
  }

  //  Sundry Creditors and Debtors

  onGstNumberChange() {
    const gstNumber = this.addLedgerFrom?.controls.gstIn.value as string;
    const partyState = this.stateData.find((x) => x.stateCode === gstNumber.slice(0, 2))?.name || '';
    this.addLedgerFrom?.controls.pan.setValue(gstNumber?.slice(2, 12));
    this.addLedgerFrom?.controls.state.setValue(partyState);
    this.addLedgerFrom?.controls.country.setValue(this.countryData[0]?.name);
  }

  onMaintainBalanceChange(event: boolean) {
    if (event) {
      this.addLedgerFrom.controls.creditPeriod.enable();
      this.addLedgerFrom.controls.checkForCreditDays.enable();
    } else {
      this.addLedgerFrom.controls.creditPeriod.disable();
      this.addLedgerFrom.controls.checkForCreditDays.disable();
    }
  }

  onGstRegistrationTypeChange(event: string) {
    if (event === LookupMasterDataTypeCd.GST_REGISTRATION_TYPE.UNREGISTERED_CONSUMER) {
      this.addLedgerFrom.controls.otherTerritory.disable();
    } else {
      this.addLedgerFrom.controls.otherTerritory.enable();
    }

    if (!event) {
      this.addLedgerFrom.controls.otherTerritory.setValue(null);
    }
  }

  // Incomes and Expenses

  onIncludeAssessableValueChange(event: string) {
    if (event === LookupMasterDataTypeCd.INCLUDE_IN_ASSESSABLE.GST) {
      // this.addLedgerFrom?.controls.appropriateTo.setValue(LookupMasterDataTypeCd.APPROPRIATE_TO.GOODS);
      // this.addLedgerFrom?.controls.appropriateTo.setValidators([Validators.required]);
      this.addLedgerFrom?.controls.methodOfCalculation.setValidators([Validators.required]);
    } else {
      // this.addLedgerFrom?.controls.appropriateTo.setValue(null);
      // this.addLedgerFrom?.controls.appropriateTo.clearValidators();
      this.addLedgerFrom?.controls.methodOfCalculation.clearValidators();
    }
    // this.onAppropriateTo(this.addLedgerFrom?.controls.appropriateTo.value as string);
    this.addLedgerFrom.updateValueAndValidity();
  }

  onAppropriateTo(event: string) {
    // if (
    //   this.addLedgerFrom?.controls.includeInAssessableValue.value === LookupMasterDataTypeCd.INCLUDE_IN_ASSESSABLE.GST &&
    //   (event === LookupMasterDataTypeCd.APPROPRIATE_TO.GOODS ||
    //     event === LookupMasterDataTypeCd.APPROPRIATE_TO.GOOD_AND_SERVICES ||
    //     event === LookupMasterDataTypeCd.APPROPRIATE_TO.SERVICES)
    // ) {
    //   this.addLedgerFrom?.controls.methodOfCalculation.setValue(LookupMasterDataTypeCd.METHOD_OF_CALCULATION.BASED_ON_VALUE);
    // } else {
    //   this.addLedgerFrom?.controls.methodOfCalculation.setValue(null);
    // }
  }
  onMethodOfCalculationChange(event: string) {
    this.addLedgerFrom?.controls.methodOfCalculation.setValue(event, { emitEvent: false });
  }

  onGstApplicableChange(event: string) {
    if (event === LookupMasterDataTypeCd.GST_APPLICABLE.APPLICABLE) {
      this.addLedgerFrom?.controls.hsnSacSource.enable({ emitEvent: false });
      this.addLedgerFrom?.controls.gstSource.enable({ emitEvent: false });

      this.addLedgerFrom?.controls.hsnSacSource.setValue(LookupMasterDataTypeCd.HSN_SOURCE.AS_PER_COMPANY_STOCK_GROUP, { emitEvent: false });
      this.addLedgerFrom?.controls.gstSource.setValue(LookupMasterDataTypeCd.GST_SOURCE.AS_PER_COMPANY_STOCK_GROUP, { emitEvent: false });
      this.addLedgerFrom?.controls.typeOfSupply.setValue(LookupMasterDataTypeCd.TYPE_OF_SUPPLY.GOODS, { emitEvent: false });

      this.onHsnSourceChange(LookupMasterDataTypeCd.HSN_SOURCE.AS_PER_COMPANY_STOCK_GROUP);
      this.onGstSourceChange(LookupMasterDataTypeCd.GST_SOURCE.AS_PER_COMPANY_STOCK_GROUP);
      this.addLedgerFrom?.controls.hsnClassification.disable();
      this.addLedgerFrom?.controls.hsnSac.disable();
      this.addLedgerFrom?.controls.hsnDescription.disable();
      this.addLedgerFrom?.controls.gstClassification.disable();
      this.addLedgerFrom?.controls.gstRate.disable();
      this.addLedgerFrom?.controls.rcmApplicable.disable();
      this.addLedgerFrom?.controls.itcIneligible.disable();
      this.addLedgerFrom?.controls.taxabilityType.disable();
      this.addLedgerFrom?.controls.typeOfSupply.enable();
    } else {
      this.addLedgerFrom?.controls.hsnSacSource.disable();
      this.addLedgerFrom?.controls.hsnClassification.disable();
      this.addLedgerFrom?.controls.hsnSac.disable();
      this.addLedgerFrom?.controls.hsnDescription.disable();
      this.addLedgerFrom?.controls.gstSource.disable();
      this.addLedgerFrom?.controls.gstClassification.disable();
      this.addLedgerFrom?.controls.gstRate.disable();
      this.addLedgerFrom?.controls.rcmApplicable.disable();
      this.addLedgerFrom?.controls.itcIneligible.disable();
      this.addLedgerFrom?.controls.taxabilityType.disable();
      this.addLedgerFrom?.controls.typeOfSupply.disable();
    }
  }

  onHsnSourceChange(value: string) {
    if (value && value == LookupMasterDataTypeCd.GST_SOURCE.USE_GST_CLASSIFICATION) {
      this.onHsnClassificationChange('');
      this.addLedgerFrom?.controls.hsnClassification.enable();
    } else {
      this.addLedgerFrom?.controls.hsnClassification.disable();
      this.addLedgerFrom.updateValueAndValidity();
      this.addLedgerFrom?.controls.hsnClassification.reset();
      this.addLedgerFrom?.controls.hsnSac.reset();
    }
    if (value && value == LookupMasterDataTypeCd.GST_SOURCE.SPECIFY_DETAILS_HERE) {
      this.addLedgerFrom?.controls.hsnSac.enable();
      this.addLedgerFrom?.controls.hsnDescription.enable();
      // if (this.itemData) {
      //   this.addLedgerFrom?.controls.hsnCode.setValue((this.itemData as IItemStockData).hsnCode ?? null);
      // }
    } else {
      this.addLedgerFrom?.controls.hsnSac.disable();
      this.addLedgerFrom?.controls.hsnDescription.disable();
    }

    this.addLedgerFrom.updateValueAndValidity();
  }

  onHsnClassificationChange(value: string) {
    if (value) {
      const hsnClassification = this.gstClassificationData.find((x) => x.gstClassificationName?.toLowerCase() === value?.toLowerCase());
      this.addLedgerFrom?.controls.hsnSac.setValue(String(hsnClassification?.hsnDetails?.hsnCode));
    } else {
      this.addLedgerFrom?.controls.hsnSac.setValue(null);
    }
  }

  onGstSourceChange(value: string) {
    this.addLedgerFrom?.controls.gstClassification.reset();
    this.addLedgerFrom?.controls.gstRate.reset();
    this.addLedgerFrom?.controls.rcmApplicable.setValue(false);
    this.addLedgerFrom?.controls.itcIneligible.setValue(false);
    this.addLedgerFrom?.controls.taxabilityType.reset();

    if (value === LookupMasterDataTypeCd.GST_SOURCE.SPECIFY_DETAILS_HERE) {
      this.addLedgerFrom?.controls.taxabilityType.setValue(LookupMasterDataTypeCd.TAXABILITY_TYPE_CD.TAXABLE);
      // if (this.itemData) {
      //   this.addLedgerFrom?.controls.gstRate.setValue((this.itemData as IItemStockData).gstRate ?? null);
      //   this.addLedgerFrom?.controls.rcmApplicable.setValue((this.itemData as IItemStockData).rcmApplicable ?? null);
      //   this.addLedgerFrom?.controls.itcIneligible.setValue((this.itemData as IItemStockData).itcIneligible ?? null);
      //   this.addLedgerFrom?.controls.taxabilityType.setValue((this.itemData as IItemStockData).taxabilityType ?? null);
      // }
      this.addLedgerFrom?.controls.gstRate.enable();
      this.addLedgerFrom?.controls.rcmApplicable.enable();
      this.addLedgerFrom?.controls.itcIneligible.enable();
    } else {
      this.addLedgerFrom?.controls.gstRate.disable();
      this.addLedgerFrom?.controls.rcmApplicable.disable();
      this.addLedgerFrom?.controls.itcIneligible.disable();
    }

    if (value === LookupMasterDataTypeCd.GST_SOURCE.USE_GST_CLASSIFICATION) {
      this.addLedgerFrom?.controls.gstClassification.enable();
    } else {
      this.addLedgerFrom?.controls.gstClassification.disable();
    }
  }

  onGstClassificationChange(value: string) {
    if (value) {
      const selectedGstClassification = this.gstClassificationData.find((x) => x.gstClassificationName?.toLowerCase() === value?.toLowerCase());
      this.addLedgerFrom?.controls.taxabilityType.setValue(selectedGstClassification?.gstDetails.taxability as string);
      this.addLedgerFrom?.controls.gstRate.setValue(Number(selectedGstClassification?.stateWiseDetails[0].rateDetails[2].rate));
      this.addLedgerFrom?.controls.rcmApplicable.setValue(selectedGstClassification?.gstDetails?.rcmApplicable === 'Yes');
      this.addLedgerFrom?.controls.itcIneligible.setValue(selectedGstClassification?.gstDetails?.itcIneligible === 'Yes');
    } else {
      this.addLedgerFrom?.controls.taxabilityType.setValue(null);
      this.addLedgerFrom?.controls.gstRate.setValue(null);
      this.addLedgerFrom?.controls.rcmApplicable.setValue(false);
      this.addLedgerFrom?.controls.itcIneligible.setValue(false);
    }
  }

  getAddLedgerForm(controlName: keyof IAddLedgerForm): FormControl {
    return this.addLedgerFrom.get(controlName) as FormControl;
  }

  // Add Ledger Via Socket
  // if (this.addLedgerFrom.valid && mappedTallyCompanyGuid) {
  //   this._socketService.sendMessage({
  //     event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
  //     data: {
  //       jsonData: {
  //         ledgerGroup: this.addLedgerFrom.get('ledgerGroup')?.value,
  //         ledgerName: this.addLedgerFrom.get('ledgerName')?.value
  //       },
  //       mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
  //       xmlType: SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER,
  //       companyId: companyId
  //     }
  //   });

  onSubmit() {
    if (this.addLedgerFrom.valid) {
      const jsonData = this.addLedgerFrom.getRawValue();
      if (this._tallyCompanyService.isTallyConnected()) {
        const companyId = this._localStorageService.getCompanyId();
        const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
        if (mappedTallyCompanyGuid) {
          this._socketService.sendMessage({
            event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
            data: {
              jsonData,
              mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
              xmlType: SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER,
              companyId: companyId
            }
          });
        }
      } else {
        this._ledgerMasterService.createLedgerMaster(jsonData).subscribe({
          next: (res) => {
            this._messageHandlerService.handleSuccess(res.message);
            this.closeDialog();
            this._tallyCompanyService.reSyncStockLedgerData();
          },
          error: (err) => this._messageHandlerService.handleError(err)
        });
      }
    } else {
      markFormGroupTouched(this.addLedgerFrom);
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
              if (SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER === xmlType) {
                if (isCreated) {
                  this._tallyCompanyService.reSyncLedgerData();
                  this._messageService.add({
                    severity: 'info',
                    summary: 'Successful',
                    detail: 'Ledger added successfully!',
                    life: 3000
                  });
                  this.closeDialog();
                } else {
                  this._messageService.add({
                    severity: 'error',
                    summary: 'Rejected',
                    detail: errorMsg,
                    life: 3000
                  });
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

  closeDialog() {
    this.displayLedgerDialog = false;
    this.submit.emit();
  }

  // Unsubscribe Subscription
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}

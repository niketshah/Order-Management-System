import { FormControlType } from './common.model';

export interface IAddLedger {
  // Common

  groupName: string;
  ledgerName: string;
  maintainBalance: boolean;
  creditPeriod: number;
  ledgerGroupType: ELedgerGroupType;
  topLevelReservedGroup: string;

  //  Sundry Creditors and Debtors
  gstIn: string;
  checkForCreditDays: boolean;
  creditLimit: number;
  mailingName: string;
  mailingAddress1: string;
  mailingAddress2: string;
  mailingAddress3: string;
  mailingAddress4: string;
  mailingAddress5: string;
  country: string;
  state: string;
  pinCode: string;
  pan: string;
  gstRegistrationType: string;
  otherTerritory: boolean;
  placeOfSupply: string;

  // Incomes and Expenses
  includeInAssessableValue: string;
  appropriateTo: string;
  methodOfCalculation: string;
  gstApplicable: string;
  hsnSacSource: string;
  hsnClassification: string;
  hsnSac: string;
  hsnDescription: string;
  gstSource: string;
  taxabilityType: string;
  gstClassification: string;
  gstRate: number;
  rcmApplicable: boolean;
  itcIneligible: boolean;
  typeOfSupply: string;
  typeOfLedger: string;
}

export enum ELedgerGroupType {
  CR_DR = 'cr_dr',
  INC_EXP = 'inc_exp'
}

export interface IUnSyncMasterLedgers extends IAddLedger {
  tempGuid: string;
  id?: number;
}

export interface IAddLedgerForm extends FormControlType<IAddLedger> {}

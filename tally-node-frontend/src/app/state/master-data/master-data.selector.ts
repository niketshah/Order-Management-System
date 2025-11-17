import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MasterDataState } from './master-data.reducer';
import { ELedgerType, ILedger } from '../../shared/models/ledger.model';
import { LedgerGroupName } from '../../shared/constant/ledger.constants';
import { IVoucherTypeModel } from '../../shared/models/tallyMasterData.model';
import { EMasterDataType } from '../../shared/models/masterData.model';

export const selectMasterDataState = createFeatureSelector<MasterDataState>('masterData');

export const selectMasterData = createSelector(selectMasterDataState, (state) => state.masterData);

export const selectMasterDataLoading = createSelector(selectMasterDataState, (state) => state.loading);

export const selectMasterDataError = createSelector(selectMasterDataState, (state) => state.error);

export const selectLedgersByKeys = (ledgerKeys: [ELedgerType, LedgerGroupName[]][]) =>
  createSelector(selectMasterData, (state) => {
    const ledgerWithGroup = state?.[EMasterDataType.LEDGERS];
    const result: Record<ELedgerType, ILedger[]> = {} as Record<ELedgerType, ILedger[]>;
    if (ledgerWithGroup && typeof ledgerWithGroup === 'object') {
      const keySetsMap = new Map(ledgerKeys.map(([ledgerType, keySet]) => [ledgerType, new Set(keySet)]));
      Object.entries(ledgerWithGroup).forEach(([groupKey, ledgersArray]) => {
        if (Array.isArray(ledgersArray)) {
          ledgerKeys.forEach(([ledgerType, keySet]) => {
            const keySetSet = keySetsMap.get(ledgerType);
            if (keySetSet?.has(groupKey)) {
              if (!result[ledgerType]) {
                result[ledgerType] = [];
              }
              result[ledgerType].push(...ledgersArray);
            }
          });
        }
      });
    }
    return result;
  });

export const selectVoucherTypesByParent = (parentType: string) =>
  createSelector(selectMasterDataState, (masterData: any): IVoucherTypeModel[] => {
    const voucherTypes = masterData ? masterData[EMasterDataType.VOUCHER_TYPE] : [];
    return voucherTypes?.filter((e: IVoucherTypeModel) => e.parent?.toLowerCase() === parentType.toLowerCase()) || [];
  });

export const selectAllLedgers = createSelector(selectMasterData, (state): ILedger[] => {
  const types = [EMasterDataType.LEDGERS, EMasterDataType.LEDGER_GROUPS];
  return types.flatMap((type) => Object.values(state?.[type] || {}).flatMap((arr: any) => (Array.isArray(arr) ? arr : [])));
});

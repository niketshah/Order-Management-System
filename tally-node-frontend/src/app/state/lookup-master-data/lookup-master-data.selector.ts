import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LookupMasterDataState } from './lookup-master-data.reducer';

export const selectLookupMasterDataState = createFeatureSelector<LookupMasterDataState>('lookupMasterData');

export const selectLookupMasterData = createSelector(selectLookupMasterDataState, (state) => state.lookupMasterData);

export const selectLookupMasterDataLoading = createSelector(selectLookupMasterDataState, (state) => state.loading);

export const selectLookupMasterDataError = createSelector(selectLookupMasterDataState, (state) => state.error);

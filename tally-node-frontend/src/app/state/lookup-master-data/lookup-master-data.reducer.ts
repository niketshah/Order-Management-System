import { createReducer, on } from '@ngrx/store';
import * as LookupMasterDataActions from './lookup-master-data.action';
import { ILookupMasterDataStore } from '../../shared/models/lookupMasterData.model';

export interface LookupMasterDataState {
  lookupMasterData: ILookupMasterDataStore;
  loading: boolean;
  error: any;
}

export const initialState: LookupMasterDataState = {
  lookupMasterData: {},
  loading: false,
  error: null
};

export const lookupMasterDataReducer = createReducer(
  initialState,
  on(LookupMasterDataActions.loadLookupMasterData, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(LookupMasterDataActions.loadLookupMasterDataSuccess, (state, { lookupMasterData }) => ({
    ...state,
    loading: false,
    lookupMasterData: {
      ...state.lookupMasterData,
      ...lookupMasterData
    }
  })),
  on(LookupMasterDataActions.loadLookupMasterDataFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);

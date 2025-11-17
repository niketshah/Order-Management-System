import { createReducer, on } from '@ngrx/store';
import { IMasterDataStore } from '../../shared/models/masterData.model';
import * as MasterDataActions from './master-data.action';

export interface MasterDataState {
  masterData: IMasterDataStore;
  loading: boolean;
  error: any;
}

export const initialState: MasterDataState = {
  masterData: {},
  loading: false,
  error: null
};

export const masterDataReducer = createReducer(
  initialState,
  on(MasterDataActions.loadMasterData, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(MasterDataActions.loadMasterDataSuccess, (state, { masterData }) => ({
    ...state,
    loading: false,
    masterData: {
      ...state.masterData,
      ...masterData
    }
  })),
  on(MasterDataActions.loadMasterDataFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(MasterDataActions.clearMasterData, () => initialState)
);

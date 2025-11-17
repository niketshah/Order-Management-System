import { createReducer, on } from '@ngrx/store';
import * as CommonAction from './common.action';
import { ICommonState } from '../../shared/models/common-storage.model';

export const initialState: ICommonState = {
  credit: {
    data: 0,
    loading: false,
    error: ''
  }
};

export const commonReducer = createReducer(
  initialState,
  on(CommonAction.loadCredits, (state) => ({
    ...state,
    credit: {
      loading: true,
      data: 0,
      error: ''
    }
  })),
  on(CommonAction.loadCreditsSuccess, (state, { credit }) => ({
    ...state,
    credit: {
      loading: false,
      data: credit.data,
      error: ''
    }
  })),
  on(CommonAction.loadCreditsFailure, (state, { error }) => ({
    ...state,
    credit: {
      loading: false,
      data: 0,
      error: error
    }
  }))
);

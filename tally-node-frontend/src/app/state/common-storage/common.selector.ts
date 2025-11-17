import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ICommonState } from '../../shared/models/common-storage.model';

export const selectCommonState = createFeatureSelector<ICommonState>('commonState');

export const selectCredits = createSelector(selectCommonState, (state) => state.credit.data);

export const selectCreditsLoading = createSelector(selectCommonState, (state) => state.credit.loading);

export const selectCreditsError = createSelector(selectCommonState, (state) => state.credit.error);

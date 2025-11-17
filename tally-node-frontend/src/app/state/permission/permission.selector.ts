import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PermissionState } from './permission.reducer';

export const selectPermissionState = createFeatureSelector<PermissionState>('permissions');

export const selectPermissions = createSelector(selectPermissionState, (state) => state.permission);

export const selectPermissionsLoading = createSelector(selectPermissionState, (state) => state.loading);

export const selectPermissionsError = createSelector(selectPermissionState, (state) => state.error);

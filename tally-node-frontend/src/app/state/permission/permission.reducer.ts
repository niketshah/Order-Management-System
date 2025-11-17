import { createReducer, on } from '@ngrx/store';
import * as PermissionActions from './permission.action';
import { IPermissionStore } from '../../shared/models/permission.model';

export interface PermissionState {
  permission: IPermissionStore;
  loading: boolean;
  error: any;
}

export const initialState: PermissionState = {
  permission: {
    modules: [],
    permissions: []
  },
  loading: false,
  error: null
};

export const permissionsReducer = createReducer(
  initialState,
  on(PermissionActions.loadPermissions, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(PermissionActions.loadPermissionsSuccess, (state, { permission }) => ({
    ...state,
    loading: false,
    permission
  })),
  on(PermissionActions.loadPermissionsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(PermissionActions.clearPermissions, () => initialState)
);

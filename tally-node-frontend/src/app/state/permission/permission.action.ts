import { createAction, props } from '@ngrx/store';
import { IPermissionStore } from '../../shared/models/permission.model';

export const loadPermissions = createAction('[Permissions] Load Permissions');
export const loadAdminPermissions = createAction('[Permissions] Load Admin Permissions');
export const loadPermissionsSuccess = createAction('[Permissions] Load Permissions Success', props<{ permission: IPermissionStore }>());
export const loadPermissionsFailure = createAction('[Permissions] Load Permissions Failure', props<{ error: any }>());
export const clearPermissions = createAction('[Permissions] Clear Permissions');

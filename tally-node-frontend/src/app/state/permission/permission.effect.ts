import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import * as PermissionActions from './permission.action';
import { PermissionService } from '../../accomation/services/permission.service';
import { AdminPermissionService } from '../../super-admin/services/admin-permission.service';

@Injectable()
export class PermissionsEffects {
  private readonly actions$ = inject(Actions);
  private readonly permissionsService = inject(PermissionService);
  private readonly adminPermissionsService = inject(AdminPermissionService);

  loadPermissions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.loadPermissions),
      mergeMap(() =>
        this.permissionsService.getPermissions().pipe(
          map((permission) => PermissionActions.loadPermissionsSuccess({ permission })),
          catchError((error) => of(PermissionActions.loadPermissionsFailure({ error })))
        )
      )
    )
  );

  loadAdminPermissions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionActions.loadAdminPermissions),
      mergeMap(() =>
        this.adminPermissionsService.getAdminPermission().pipe(
          map(({ data }) => PermissionActions.loadPermissionsSuccess({ permission: data })),
          catchError((error) => of(PermissionActions.loadPermissionsFailure({ error })))
        )
      )
    )
  );
}

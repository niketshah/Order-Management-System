import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { MasterDataService } from '../../shared/services/master-data.service';
import * as MasterDataActions from './master-data.action';
import { catchError, map, mergeMap, of } from 'rxjs';

@Injectable()
export class MasterDataEffects {
  private readonly actions$ = inject(Actions);
  private readonly masterDataService = inject(MasterDataService);

  loadMasterData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MasterDataActions.loadMasterData),
      mergeMap(() =>
        this.masterDataService.syncMasterData().pipe(
          map((masterData) => MasterDataActions.loadMasterDataSuccess({ masterData })),
          catchError((error) => {
            return of(MasterDataActions.loadMasterDataFailure({ error }));
          })
        )
      )
    )
  );
}

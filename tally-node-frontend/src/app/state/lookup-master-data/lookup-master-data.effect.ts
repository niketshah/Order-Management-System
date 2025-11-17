import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as LookupMasterDataActions from './lookup-master-data.action';
import { catchError, map, mergeMap, of } from 'rxjs';
import { LookupMasterDataService } from '../../shared/services/lookup-master-data.service';

@Injectable()
export class LookupMasterDataEffects {
  private readonly actions$ = inject(Actions);
  private readonly lookupMasterDataService = inject(LookupMasterDataService);

  loadMasterData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LookupMasterDataActions.loadLookupMasterData),
      mergeMap(() =>
        this.lookupMasterDataService.syncLookupMasterData().pipe(
          map((lookupMasterData) => LookupMasterDataActions.loadLookupMasterDataSuccess({ lookupMasterData })),
          catchError((error) => of(LookupMasterDataActions.loadLookupMasterDataFailure({ error })))
        )
      )
    )
  );
}

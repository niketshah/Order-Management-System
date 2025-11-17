import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { CommonService } from '../../accomation/services/common.service';
import * as CommonAction from './common.action';

@Injectable()
export class CommonEffects {
  private readonly actions$ = inject(Actions);
  private readonly commonService = inject(CommonService);

  loadCredit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommonAction.loadCredits),
      mergeMap(() =>
        this.commonService.getCredit().pipe(
          map((credit) => CommonAction.loadCreditsSuccess({ credit })),
          catchError((error) => of(CommonAction.loadCreditsFailure({ error })))
        )
      )
    )
  );

  loadCommonState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CommonAction.loadCommonState),
      mergeMap(() =>
        this.commonService.getCredit().pipe(
          map((credit) => CommonAction.loadCreditsSuccess({ credit })),
          catchError((error) => of(CommonAction.loadCreditsFailure({ error })))
        )
      )
    )
  );
}

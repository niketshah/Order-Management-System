import { createAction, props } from '@ngrx/store';

export const loadCommonState = createAction('[CommonState] Load CommonState');
export const loadCredits = createAction('[Credits] Load Credits');
export const loadCreditsSuccess = createAction('[Credits] Load Credits Success', props<{ credit: { data: number } }>());
export const loadCreditsFailure = createAction('[Credits] Load Credits Failure', props<{ error: any }>());

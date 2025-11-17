import { createAction, props } from '@ngrx/store';
import { IMasterDataStore } from '../../shared/models/masterData.model';

export const loadMasterData = createAction('[Master Data] Load Master Data');
export const loadMasterDataSuccess = createAction('[Master Data] Load Master Data Success', props<{ masterData: IMasterDataStore }>());
export const clearMasterData = createAction('[Master Data] Master Data Cleared');
export const loadMasterDataFailure = createAction('[Master Data] Load Master Data Failure', props<{ error: any }>());

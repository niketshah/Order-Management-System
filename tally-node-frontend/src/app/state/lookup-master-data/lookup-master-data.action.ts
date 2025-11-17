import { createAction, props } from '@ngrx/store';
import { ILookupMasterDataStore } from '../../shared/models/lookupMasterData.model';

export const loadLookupMasterData = createAction('[Lookup Master Data] Load Lookup Master Data');
export const loadLookupMasterDataSuccess = createAction('[Lookup Master Data] Load Lookup Master Data Success', props<{ lookupMasterData: ILookupMasterDataStore }>());
export const loadLookupMasterDataFailure = createAction('[Lookup Master Data] Load Lookup Master Data Failure', props<{ error: any }>());

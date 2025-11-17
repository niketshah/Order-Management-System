import { provideStore } from '@ngrx/store';
import { permissionsReducer } from './permission/permission.reducer';
import { masterDataReducer } from './master-data/master-data.reducer';
import { PermissionsEffects } from './permission/permission.effect';
import { MasterDataEffects } from './master-data/master-data.effect';
import { provideEffects } from '@ngrx/effects';
import { lookupMasterDataReducer } from './lookup-master-data/lookup-master-data.reducer';
import { LookupMasterDataEffects } from './lookup-master-data/lookup-master-data.effect';
import { CommonEffects } from './common-storage/common.effect';
import { commonReducer } from './common-storage/common.reducer';

export const stateConfig = [
  provideStore({
    permissions: permissionsReducer,
    masterData: masterDataReducer,
    lookupMasterData: lookupMasterDataReducer,
    commonState: commonReducer
  }),
  provideEffects([PermissionsEffects, MasterDataEffects, LookupMasterDataEffects, CommonEffects])
];

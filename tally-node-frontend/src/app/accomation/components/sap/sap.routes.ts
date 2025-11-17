import { Routes } from '@angular/router';
import { ListBranchMasterMappingComponent } from './list-branch-master-mapping/list-branch-master-mapping.component';

export const sapRoutes: Routes = [
  { path: '', redirectTo: '/mapping-master', pathMatch: 'full' },
  { path: 'mapping-master', component: ListBranchMasterMappingComponent },
  { path: '**', redirectTo: '/notfound' }
];

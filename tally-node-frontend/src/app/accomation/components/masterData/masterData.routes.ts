import { Routes } from '@angular/router';

export const masterDataRoutes: Routes = [

    {
        path: 'party-ledger',
        loadComponent: () => import('./party-ledger/party-ledger.component').then((m) => m.PartyLedgerComponent)
    },
    {
        path: 'stock-ledger',
        loadComponent: () => import('./stock-ledger/stock-ledger.component').then((m) => m.StockLedgerComponent)
    },

    { path: '**', redirectTo: '/notfound' }
];

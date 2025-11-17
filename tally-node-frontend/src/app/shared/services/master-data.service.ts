import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { firstValueFrom, forkJoin, Observable, switchMap } from 'rxjs';
import { IResponsePayload } from '../models/common.model';
import { FileFetchUnzipService } from './file-fetch-unzip.service';
import { EMasterDataType, IMasterDataStore } from '../models/masterData.model';
import { LocalStorageService } from './localstorage.service';
import { StockLedgersService } from '../../accomation/services/stock-ledger.service';
import { IStockItemLedgerDataModel } from '../models/tallyMasterData.model';
import { LedgerMasterService } from '../../accomation/services/ledger-master.service';
import { ILedger } from '../models/ledger.model';

@Injectable({
  providedIn: 'root'
})
export class MasterDataService {
  private apiUrl = environment.APIUrl;
  http = inject(HttpClient);
  _fileFetchUnzipService = inject(FileFetchUnzipService);
  _localStorageService = inject(LocalStorageService);
  _stockLedgersService = inject(StockLedgersService);
  _ledgerMasterService = inject(LedgerMasterService);

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  syncMasterData(): Observable<IMasterDataStore> {
    const companyId = this._localStorageService.getCompanyId();
    let url = this.apiUrl + '/tally-master-data';
    if (companyId) {
      url += `?companyId=${companyId}`;
    }
    return this.http.get<IResponsePayload<{ type: string; id: number; filePath: string }[]>>(url, { headers: this.reqHeader }).pipe(
      switchMap(async (response) => {
        const fileData = response.data;
        let groupedData: IMasterDataStore = {
          [EMasterDataType.LAST_SYNC_TIME]: response.lastSyncTime
        };

        const promises: Observable<IMasterDataStore>[] = [];
        fileData.forEach((item) => {
          promises.push(this._fileFetchUnzipService.fetchAndUnzip(item.filePath, item.type));
        });
        const res = await forkJoin(promises).toPromise();
        res?.forEach((r) => (groupedData = { ...groupedData, ...r }));

        /** Attach unsynced stock ledger */
        if (companyId) {
          try {
            const [unSyncedStockLedgers, unSyncedMasterLedgers] = await Promise.all([
              firstValueFrom(this._stockLedgersService.findAllUnSync()),
              firstValueFrom(this._ledgerMasterService.findAllUnSync())
            ]);
            if (unSyncedStockLedgers.data?.length) {
              const stockLedgers: IStockItemLedgerDataModel[] = unSyncedStockLedgers.data.map((e) => {
                return {
                  stockItem: e.stockName,
                  guid: e.tempGuid,
                  alterId: '',
                  stockUnit: e.unit,
                  closingBalance: null,
                  closingRate: null,
                  closingValue: null,
                  openingBalance: null,
                  isUnSynced: true,
                  id: e.id
                };
              });
              if (groupedData[EMasterDataType.STOCK_ITEMS]) {
                groupedData[EMasterDataType.STOCK_ITEMS] = [...groupedData[EMasterDataType.STOCK_ITEMS], ...stockLedgers];
              } else {
                groupedData[EMasterDataType.STOCK_ITEMS] = stockLedgers;
              }
            }

            if (unSyncedMasterLedgers.data?.length) {
              const ledgers: ILedger[] = unSyncedMasterLedgers.data.map((e) => {
                return {
                  ledger: e.ledgerName,
                  guid: e.tempGuid,
                  topLevelReservedGroup: e.topLevelReservedGroup,
                  subGroup: e.groupName,
                  masterId: '',
                  alterId: '',
                  mailingName: e.mailingName,
                  state: e.state,
                  country: e.country,
                  gstin: e.gstIn,
                  placeOfSupply: e.placeOfSupply,
                  gstRegistrationType: e.gstRegistrationType,
                  addressLine1: e.mailingAddress1,
                  addressLine2: e.mailingAddress2,
                  addressLine3: e.mailingAddress3,
                  addressLine4: e.mailingAddress4,
                  addressLine5: e.mailingAddress5,
                  pinCode: e.pinCode,
                  isUnSynced: true,
                  id: e.id
                };
              });
              const allLedgersWithGrp = ledgers.reduce(
                (prev, curr) => {
                  if (prev[curr.topLevelReservedGroup]) {
                    prev[curr.topLevelReservedGroup].push(curr);
                  } else {
                    prev[curr.topLevelReservedGroup] = [curr];
                  }
                  return prev;
                },
                {} as { [key: string]: ILedger[] }
              );
              if (groupedData[EMasterDataType.LEDGERS]) {
                for (const key in allLedgersWithGrp) {
                  const lowerKey = key.toLowerCase();
                  if (groupedData[EMasterDataType.LEDGERS][lowerKey]) {
                    groupedData[EMasterDataType.LEDGERS][lowerKey].push(...allLedgersWithGrp[key]);
                  } else {
                    groupedData[EMasterDataType.LEDGERS][lowerKey] = allLedgersWithGrp[key];
                  }
                }
              } else {
                groupedData[EMasterDataType.LEDGERS] = allLedgersWithGrp;
              }
            }
          } catch (error) {}
        }

        return groupedData;
      })
    );
  }

  getMasterData(masterData: IMasterDataStore, type: EMasterDataType) {
    return masterData[type];
  }

  migrateUnSyncMasterData() {
    const companyId = this._localStorageService.getCompanyId();
    return this.http.post<IResponsePayload<unknown>>(this.apiUrl + `/tally-master-data/migrateUnSyncMasterData?companyId=${companyId}`, { headers: this.reqHeader });
  }
  deleteLedger(id: number) {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + `/ledger-master/` + id, {
      headers: this.reqHeader
    });
  }

  deleteStock(id: number) {
    return this.http.delete<IResponsePayload<undefined>>(this.apiUrl + `/stock-master/` + id, {
      headers: this.reqHeader
    });
  }
}

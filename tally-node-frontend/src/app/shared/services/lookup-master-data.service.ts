import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable, switchMap } from 'rxjs';
import { ELookupMasterDataType, ILookupMasterDataModel, ILookupMasterDataStore } from '../models/lookupMasterData.model';
import { loadAsync } from 'jszip';
import { IResponsePayload } from '../models/common.model';

@Injectable({
  providedIn: 'root'
})
export class LookupMasterDataService {
  uploadsUrl = environment.uploadsUrl;
  apiUrl = environment.APIUrl;
  http = inject(HttpClient);

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getAllPlans(): Observable<IResponsePayload<{ id: number; name: string }[]>> {
    return this.http.get<IResponsePayload<{ id: number; name: string }[]>>(this.apiUrl + '/lookup/getAllPlans', { headers: this.reqHeader });
  }

  syncLookupMasterData(): Observable<ILookupMasterDataStore> {
    return this.http.get(`${this.uploadsUrl}/uploads/lookupMasterData.zip`, { responseType: 'blob' }).pipe(
      switchMap(async (blob: Blob) => {
        // Convert Blob to ArrayBuffer
        const arrayBuffer = await blob.arrayBuffer();
        const data = new Uint8Array(arrayBuffer);

        // Load the ZIP file
        const zip = await loadAsync(data);

        // Extract and store files data
        const files = await Promise.all(
          Object.keys(zip.files).map(async (relativePath) => {
            const zipEntry = zip.files[relativePath];
            const content = await zipEntry.async('string');
            return {
              path: relativePath,
              content: JSON.parse(content)
            };
          })
        );
        const lookupMasterData: ILookupMasterDataModel[] = files.find((e) => e.path === 'lookupMasterData.json')?.content?.data || [];
        const groupedData = lookupMasterData.reduce((acc: ILookupMasterDataStore, item) => {
          if (!acc[item.type]) {
            acc[item.type] = [];
          }
          acc[item.type].push(item);
          return acc;
        }, {});
        return groupedData;
      })
    );
  }

  getLookupMasterData(lookupMasterData: ILookupMasterDataStore, type: ELookupMasterDataType): ILookupMasterDataModel[] {
    return lookupMasterData[type];
  }
}

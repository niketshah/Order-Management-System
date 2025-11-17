import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import * as pako from 'pako';
import { IMasterDataStore } from '../models/masterData.model';

@Injectable({
  providedIn: 'root'
})
export class FileFetchUnzipService {
  http = inject(HttpClient);

  fetchAndUnzip(filePath: string, type: string): Observable<IMasterDataStore> {
    return this.http.get(filePath, { responseType: 'blob' }).pipe(
      switchMap(async (blob: Blob) => {
        try {
          // Convert Blob to ArrayBuffer
          const arrayBuffer = await blob.arrayBuffer();
          const data = new Uint8Array(arrayBuffer);

          // Decompress GZ file
          const decompressedData = pako.inflate(data);
          const decompressedString = new TextDecoder('utf-8').decode(decompressedData);
          return { [type]: JSON.parse(decompressedString) };
        } catch (error) {
          throw error;
        }
      }),
      catchError((error) => {
        console.error('Error fetching GZ file:', error);
        return of({});
      })
    );
  }
}

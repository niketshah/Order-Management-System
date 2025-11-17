import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IConfigureListModel, IFlatPayload, ISaveConfigTable } from '../../shared/models/configure.model';

@Injectable({
  providedIn: 'root'
})
export class ConfigureService {
  private readonly apiUrl = environment.APIUrl;
  private readonly http = inject(HttpClient);
  private readonly reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getTableConfig(params: string) {
    return this.http.get<{ data: IConfigureListModel[] }>(this.apiUrl + '/table-config' + params, { headers: this.reqHeader });
  }

  getTableTreeConfig(params: string) {
    return this.http.get<{ data: IFlatPayload | undefined }>(this.apiUrl + '/table-config/tree' + params, { headers: this.reqHeader });
  }

  saveTableConfig(tPayload: ISaveConfigTable) {
    return this.http.post(this.apiUrl + '/table-config', tPayload, { headers: this.reqHeader });
  }

  saveTableTreeConfig(tPayload: ISaveConfigTable) {
    return this.http.post(this.apiUrl + '/table-config/tree', tPayload, { headers: this.reqHeader });
  }
}

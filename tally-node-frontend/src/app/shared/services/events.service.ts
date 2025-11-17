import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IResponsePayload } from '../models/common.model';
import { IEventRequestPayload, IEvents } from '../models/events.model';
import { LocalStorageService } from './localstorage.service';

@Injectable({
  providedIn: 'root'
})
export class EventsService {
  apiUrl = environment.APIUrl;
  http = inject(HttpClient);
  _localStorageService = inject(LocalStorageService);

  private reqHeader = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  getEvents(payload: IEventRequestPayload): Observable<IResponsePayload<IEvents[]>> {
    let url = this.apiUrl + '/events?companyId=' + this._localStorageService.getCompanyId() + '&refId=' + payload.refId + '&refName=' + payload.refName;
    if (payload.limit && payload.page) {
      url += '&limit=' + payload.limit + '&page=' + payload.page;
    }
    if (payload.sortBy && payload.sortOrder) {
      url += '&sortBy=' + payload.sortBy + '&sortOrder=' + payload.sortOrder;
    }
    return this.http.get<IResponsePayload<IEvents[]>>(url, { headers: this.reqHeader });
  }
}

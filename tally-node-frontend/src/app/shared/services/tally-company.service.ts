import { inject, Injectable, OnDestroy, OnInit } from '@angular/core';
import { SocketService } from './socket.service';
import { BehaviorSubject } from 'rxjs';
import { SocketConstants } from '../constant/socket.constant';
import { LocalStorageService } from './localstorage.service';
import { MessageService } from 'primeng/api';
import { ITallyCompanyModel } from '../models/company.model';
import { generateUUID } from '../utilities/general';

@Injectable({
  providedIn: 'root'
})
export class TallyCompanyService {
  tallySelectedCompany$: BehaviorSubject<ITallyCompanyModel[]> = new BehaviorSubject<ITallyCompanyModel[]>([]);

  _socketService = inject(SocketService);
  _localStorageService = inject(LocalStorageService);
  _messageService = inject(MessageService);

  loadTallyCompany() {
    this._socketService.sendMessage({
      event: SocketConstants.EVENT_TYPE.GET_XML_DATA,
      data: {
        xmlType: SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY,
        companyId: this._localStorageService.getCompanyId()
      }
    });
  }

  validateAndGetTallyCompany() {
    const companyId = this._localStorageService.getCompanyId();
    if (!companyId) {
      this._messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'Please select a company before proceeding.',
        life: 3000
      });
      return false;
    }
    const mappedTallyCompanyGuid = this._localStorageService.getTallyCompany();
    if (!mappedTallyCompanyGuid || !mappedTallyCompanyGuid.tallyGuid) {
      this._messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'Please subscribe the selected company before proceeding.',
        life: 3000
      });
      return false;
    }
    const tallyCompanyGuid = this.tallySelectedCompany$.getValue();
    if (!tallyCompanyGuid?.length) {
      this._messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'Please ensure that Tally and the Tally Connector are running.',
        life: 3000
      });
      return false;
    }
    if (-1 === tallyCompanyGuid.findIndex((e) => e.tallyGuid === mappedTallyCompanyGuid.tallyGuid && e.tallyCompanyName === mappedTallyCompanyGuid.tallyCompanyName)) {
      this._messageService.add({
        severity: 'error',
        summary: 'Rejected',
        detail: 'The Tally company does not match the selected accomation company!',
        life: 3000
      });
      return false;
    }
    return mappedTallyCompanyGuid;
  }

  reSyncLedgerData() {
    const companyId = this._localStorageService.getCompanyId();
    const mappedTallyCompanyGuid = this.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid) {
      const currentRequestId = generateUUID();
      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.GET_XML_DATA,
        data: {
          requestId: currentRequestId,
          xmlType: SocketConstants.XML_FILE_TYPE.GET_LEDGERS,
          companyId: companyId,
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid
        }
      });
      return currentRequestId;
    }
    return null;
  }

  reSyncStockLedgerData() {
    const companyId = this._localStorageService.getCompanyId();
    const mappedTallyCompanyGuid = this.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid) {
      const currentRequestId = generateUUID();
      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.GET_XML_DATA,
        data: {
          requestId: currentRequestId,
          xmlType: SocketConstants.XML_FILE_TYPE.GET_STOCK_ITEMS,
          companyId: companyId,
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid
        }
      });
      return currentRequestId;
    }
    return null;
  }

  isTallyConnected(): boolean {
    const mappedTallyCompanyGuid = this._localStorageService.getTallyCompany();
    if (!mappedTallyCompanyGuid) {
      return false;
    }
    if (!mappedTallyCompanyGuid || !mappedTallyCompanyGuid.tallyGuid) {
      return false;
    }
    const tallyCompanyGuid = this.tallySelectedCompany$.getValue();
    if (!tallyCompanyGuid) {
      return false;
    }
    if (-1 === tallyCompanyGuid.findIndex((e) => e.tallyGuid === mappedTallyCompanyGuid.tallyGuid && e.tallyCompanyName === mappedTallyCompanyGuid.tallyCompanyName)) {
      return false;
    }
    return true;
  }
}

import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { SocketService } from '../../../shared/services/socket.service';
import { SocketConstants } from '../../../shared/constant/socket.constant';
import { LocalStorageService } from '../../../shared/services/localstorage.service';
import { MasterDataService } from '../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { loadMasterData } from '../../../state/master-data/master-data.action';
import { Subscription } from 'rxjs';
import { ISocketResponseModel } from '../../../shared/models/socket.model';
import { TallyCompanyService } from '../../../shared/services/tally-company.service';
import { DialogModule } from 'primeng/dialog';
import { CommonModule } from '@angular/common';
import { CheckboxChangeEvent, CheckboxModule } from 'primeng/checkbox';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { TableModule } from 'primeng/table';
import { BankService } from '../../../accomation/services/bank.service';
import { DividerModule } from 'primeng/divider';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';

@Component({
  selector: 'app-sync-btn',
  imports: [DialogModule, CommonModule, FormsModule, CheckboxModule, TableModule, ReactiveFormsModule, DividerModule, ButtonComponent],
  templateUrl: './sync-btn.component.html',
  styleUrl: './sync-btn.component.scss'
})
export class SyncBtnComponent implements OnInit, OnDestroy {
  private readonly subscription: Subscription = new Subscription();

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _bankService = inject(BankService);
  _socketService = inject(SocketService);
  _masterDataService = inject(MasterDataService);
  _messageHandlerService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  _tallyCompanyService = inject(TallyCompanyService);
  isSapOrganization = !!this._localStorageService.isSapOrganization();

  companyId!: number | null;
  buttonType = EButtonType;
  syncMasterEvent: { key: string; name: string; isSync: boolean; process: string }[] = [];
  masterEventSelectAll: boolean = true;
  syncAgainstReferenceMasterEvent: { key: string; name: string; isSync: boolean; process: string }[] = [];
  AgainstReferenceEventSelectAll: boolean = true;

  showSyncProcessDialog: boolean = false;
  syncAgainstReferenceDialog: boolean = false;

  ngOnInit() {
    this.fetchCompany();
    this.handleSocket();
  }

  fetchCompany() {
    this.companyId = this._localStorageService.getCompanyId();
  }

  handleSocket() {
    this.subscription.add(
      this._socketService.message$.subscribe((res) => {
        this.handleSocketResponse(res);
      })
    );
  }

  onClickSync() {
    this.handleNewSync();
    if (this._tallyCompanyService.validateAndGetTallyCompany()) {
      this.showSyncProcessDialog = true;
    }
  }

  onClickSelectAll(event: CheckboxChangeEvent) {
    this.syncMasterEvent.map((x) => (x.isSync = event.checked));
  }

  onClickAgainstReferenceSelectAll(event: CheckboxChangeEvent) {
    this.syncAgainstReferenceMasterEvent.map((x) => (x.isSync = event.checked));
  }

  syncAgainstRefConfirmation() {
    this.syncAgainstReferenceDialog = true;
  }
  checkForSelectAll() {
    this.masterEventSelectAll = this.syncMasterEvent.every((x) => x.isSync === true);
    this.AgainstReferenceEventSelectAll = this.syncAgainstReferenceMasterEvent.every((x) => x.isSync === true);
  }

  sync() {
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid && this.companyId) {
      this.syncMasterEvent.map((obj) => {
        if (obj.isSync) {
          obj.process = 'loading';
          this._socketService.sendMessage({
            event: SocketConstants.EVENT_TYPE.GET_XML_DATA,
            data: {
              xmlType: obj.key,
              companyId: this.companyId,
              mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid
            }
          });
        }
      });
      this.showSyncProcessDialog = true;
    }
  }

  syncAgainstReference() {
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid && this.companyId) {
      this.syncAgainstReferenceMasterEvent.map((obj) => {
        if (obj.isSync) {
          obj.process = 'loading';
          this._socketService.sendMessage({
            event: SocketConstants.EVENT_TYPE.GET_XML_DATA,
            data: {
              xmlType: obj.key,
              companyId: this.companyId,
              mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid
            }
          });
        }
      });
      this.syncAgainstReferenceDialog = false;
    }
  }

  deleteAllCompanySetOff() {
    const companyId = this._localStorageService.getCompanyId() ?? 0;
    this._bankService.deleteAllSetOffByCompanyId(companyId).subscribe({
      next: (response: any) => {
        this._messageHandlerService.handleSuccess(response.message);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  handleSocketResponse(response: ISocketResponseModel) {
    switch (response.event) {
      case SocketConstants.EVENT_TYPE.TALLY_DATA_RECEIVED_FROM_EXC:
        if (this.showSyncProcessDialog) {
          this.syncMasterEvent.map((x) => (x.key === response.data.xmlType ? (x.process = response.status === 200 ? 'success' : 'failed') : x));
          if (this.syncMasterEvent.filter((x) => x.isSync).length && this.syncMasterEvent.filter((x) => x.isSync).every((x) => x.process === 'success')) {
            this._messageHandlerService.handleSuccess('Sync Process Completed');
            this._store.dispatch(loadMasterData());
            this.showSyncProcessDialog = false;
          }

          this.syncAgainstReferenceMasterEvent.map((x) => (x.key === response.data.xmlType ? (x.process = response.status === 200 ? 'success' : 'failed') : x));
          if (
            this.syncAgainstReferenceMasterEvent.filter((x) => x.isSync).length &&
            this.syncAgainstReferenceMasterEvent.filter((x) => x.isSync).every((x) => x.process === 'success')
          ) {
            this._messageHandlerService.handleSuccess('Against Reference Sync Process Completed');
            this._store.dispatch(loadMasterData());
            this.deleteAllCompanySetOff();
            this.showSyncProcessDialog = false;
          }
        } else {
          this._store.dispatch(loadMasterData());
        }
        break;
      case SocketConstants.EVENT_TYPE.TALLY_COMPANY_GUID:
        this._tallyCompanyService.tallySelectedCompany$.next(response.data);
        break;
      default:
        break;
    }
  }

  handleNewSync() {
    this.syncMasterEvent = SocketConstants.GET_MASTER_DATA_EVENTS.filter((xml) => this.isSapOrganization || xml !== SocketConstants.XML_FILE_TYPE.GET_GODOWNS).map((xml) => {
      return { key: xml, name: this.convertKeyFormat(xml), isSync: true, process: '' };
    });

    this.syncAgainstReferenceMasterEvent = SocketConstants.GET_MASTER_AGAINST_REFERENCE_EVENTS.map((xml) => {
      return { key: xml, name: this.convertKeyFormat(xml), isSync: true, process: '' };
    });
    this.checkForSelectAll();
  }

  convertKeyFormat(key: string) {
    return key
      .replace(/^get_/, '')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}

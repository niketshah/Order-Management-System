import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { SocketService } from './app/shared/services/socket.service';
import { MessageHandlerService } from './app/shared/services/message-handler.service';
import { TallyCompanyService } from './app/shared/services/tally-company.service';
import { LoaderComponent } from './app/shared/components/loader/loader.component';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { FirebaseUtilityService } from './app/shared/utilities/firebase.utility.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, ToastModule, LoaderComponent, ConfirmDialog],
  providers: [MessageService, MessageHandlerService, SocketService, TallyCompanyService, ConfirmationService, FirebaseUtilityService],
  template: `<app-loader /><p-toast [showTransformOptions]="'translateX(100%)'" /> <p-confirmdialog /> <router-outlet></router-outlet>`
})
export class AppComponent implements OnInit {
  _socketService = inject(SocketService);

  constructor() {}

  ngOnInit() {
    this._socketService.initSocket();
  }
}

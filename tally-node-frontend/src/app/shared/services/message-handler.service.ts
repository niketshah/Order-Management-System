import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root'
})
export class MessageHandlerService {
  constructor(private messageService: MessageService) {}

  handleError(error: any) {
    const errorMessage = error.error?.message || 'Something Went Wrong. Please contact your administrator';
    this.messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }

  handleSuccess(response: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Successful',
      detail: response,
      life: 3000
    });
  }

  handleWarning(response: string) {
    this.messageService.add({
      severity: 'warn',
      summary: 'Warning',
      detail: response,
      life: 3000
    });
  }

  handleInfo(response: string) {
    this.messageService.add({
      severity: 'info',
      summary: 'Information',
      detail: response,
      life: 3000
    });
  }
}

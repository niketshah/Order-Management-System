import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ChatConfig, SharedService } from '../../../../shared/services/shared.service';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { DialogModule } from 'primeng/dialog';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { IListComment } from '../../../../shared/models/chat.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-chat-dialog',
  imports: [DialogModule, ReactiveFormsModule, CommonModule, InputTextModule, InputComponent, ButtonComponent],
  templateUrl: './chat-dialog.component.html',
  styleUrl: './chat-dialog.component.scss'
})
export class ChatDialogComponent {
  _chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  @Input()
  set chatConfig(value: ChatConfig) {
    this._chatConfig = value;
  }

  @Output() dialogClosed: EventEmitter<boolean> = new EventEmitter<boolean>();

  messageForm!: FormGroup;

  messages: IListComment[] = [];
  page = 1;
  pageSize = 50;
  lastMessageLoaded = false;
  buttonType = EButtonType;
  fb = inject(FormBuilder);
  sharedService = inject(SharedService);
  messageService = inject(MessageService);

  ngOnInit(): void {
    if (this._chatConfig && this._chatConfig.id) {
      this.loadMessages();
      this.messageForm = this.fb.group({
        message: ['', Validators.required]
      });
    }
  }

  onSubmit(): void {
    if (this.messageForm.valid) {
      let body = {
        comment: this.messageForm.value.message,
        [this._chatConfig.entityName]: Number(this._chatConfig.id)
      };

      this.sharedService.sendMessage(body).subscribe({
        next: (response: any) => {
          this.messages = [];
          this.page = 1;
          this.lastMessageLoaded = false;
          this.loadMessages();
          this.handleSuccess(response.message);
        },
        error: (error) => this.handleError(error)
      });
    } else {
      markFormGroupTouched(this.messageForm);
    }
  }

  closeDialog() {
    this._chatConfig.display = false;
    this.dialogClosed.emit(true);
  }

  getChatForm(controlName: string): FormControl {
    return this.messageForm.get(controlName)! as FormControl;
  }

  loadMessages() {
    let params = `?page=${this.page}&limit=${this.pageSize}&id=${this._chatConfig.id}&type=${this._chatConfig.type}`;
    this.sharedService.getChatMessage(params).subscribe({
      next: (response: any) => {
        if (response.data.length < this.pageSize) {
          this.lastMessageLoaded = true; // Set flag if no more messages to load
        }

        this.messages = [...this.messages, ...response.data];
        this.messageForm.reset();
        this.messageForm.markAsPristine();
        this.messageForm.markAsUntouched();
      },
      error: (error) => this.handleError(error)
    });

    this.page++;
  }

  onScroll(event: any) {
    const { scrollTop, scrollHeight, clientHeight } = event.target;

    if (scrollTop + clientHeight >= scrollHeight - 5 && !this.lastMessageLoaded) {
      this.loadMessages();
    }
  }

  private handleSuccess(response: any) {
    this.messageService.add({
      severity: 'info',
      summary: 'Successful',
      detail: response,
      life: 3000
    });
  }

  private handleError(error: any) {
    const errorMessage = error.error && error.error.message ? error.error.message : 'Something Went Wrong. Please contact your administrator';
    this.messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }
}

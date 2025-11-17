import { Component, inject, OnInit } from '@angular/core';
import { DrawerModule } from 'primeng/drawer';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { ButtonModule } from 'primeng/button';
import { InputComponent } from '../../../shared/components/input/input.component';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EButtonType } from '../../../shared/models/button.model';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { SharedService } from '../../../shared/services/shared.service';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { CommonModule } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
@Component({
  selector: 'app-chat-bot',
  imports: [CommonModule, DrawerModule, AvatarModule, AvatarGroupModule, ButtonModule, InputComponent, ButtonComponent],
  templateUrl: './chat-bot.component.html',
  styleUrl: './chat-bot.component.scss'
})
export class ChatBotComponent implements OnInit {
  _fb = inject(FormBuilder);
  _sharedService = inject(SharedService);
  _messageHandlerService = inject(MessageHandlerService);
  sanitizer: DomSanitizer = inject(DomSanitizer);

  chatBotForm!: FormGroup;

  visible: boolean = false;
  buttonType = EButtonType;
  messages: any[] = [];

  ngOnInit(): void {
    this.initForm();
  }

  private initForm() {
    this.chatBotForm = this._fb.group({
      query: [null]
    });
  }
  getChatBotFormControls(controlName: string): FormControl {
    return this.chatBotForm.get(controlName)! as FormControl;
  }

  onClick() {
    this.visible = !this.visible;
  }

  onSend() {
    const formData = this.chatBotForm.value;
    this.messages.push({ message: formData.query, direction: 'right' });
    this._sharedService.sendChatBotMessage(formData).subscribe({
      next: (response) => {
        if (response.error) {
          this._messageHandlerService.handleError({ error: { message: response.error } });
        } else {
          this.chatBotForm.reset();
          this.messages.push({ message: this.sanitizer.bypassSecurityTrustHtml(response.answer), direction: 'left' });
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onRefresh() {
    this.messages = [];
  }
}

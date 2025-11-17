import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-next-step-modal',
  imports: [ButtonComponent],
  templateUrl: './next-step-modal.component.html',
  styleUrl: './next-step-modal.component.scss'
})
export class NextStepModalComponent {
  @Input() message: any;
  @Input() successMessage: any;
  @Input() activeIndex!: number;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();

  constructor(private router: Router) {}
  buttonType = EButtonType;
  ngOnInit(): void {}

  nextClick() {
    this.submit.emit(this.activeIndex);
  }
}

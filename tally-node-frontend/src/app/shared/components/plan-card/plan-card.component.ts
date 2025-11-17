import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BadgeModule } from 'primeng/badge';
import { ButtonComponent } from '../button/button.component';
import { Plan } from '../../models/plan.model';
import { environment } from '../../../../environments/environment';
import { EButtonType } from '../../models/button.model';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-plan-card',
  imports: [BadgeModule, ButtonComponent, TagModule, DividerModule, NgClass],
  templateUrl: './plan-card.component.html',
  styleUrl: './plan-card.component.scss'
})
export class PlanCardComponent {
  @Input({ required: true }) card!: Plan;
  @Input() buttonText: string = 'Pay Now';
  @Input() planStatus: 'active' | 'expired' | undefined = undefined;
  @Output() onSelectPlan: EventEmitter<Plan> = new EventEmitter();
  currency = environment.DEFAULT_CURRENCY_CODE;
  buttonType = EButtonType;

  onPlanPricingClick(card: Plan) {
    this.onSelectPlan.emit(card);
  }
}

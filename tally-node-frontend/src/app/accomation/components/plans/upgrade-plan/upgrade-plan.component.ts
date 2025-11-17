import { Component, inject } from '@angular/core';
import { Plan } from '../../../../shared/models/plan.model';
import { Router } from '@angular/router';
import { AuthService } from '../../../../shared/services/auth.service';
import { MessageService } from 'primeng/api';
import { PlanService } from '../../../services/plan.service';
import { RazorpayPaymentService } from '../../../../shared/services/razorpay-payment.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { CardModule } from 'primeng/card';
import { BadgeModule } from 'primeng/badge';
import { DividerModule } from 'primeng/divider';
import { CommonModule } from '@angular/common';
import { EButtonType } from '../../../../shared/models/button.model';
import { PlanCardComponent } from '../../../../shared/components/plan-card/plan-card.component';

@Component({
  selector: 'app-upgrade-plan',
  imports: [CardModule, BadgeModule, DividerModule, CommonModule, PlanCardComponent],
  templateUrl: './upgrade-plan.component.html',
  styleUrl: './upgrade-plan.component.scss'
})
export class UpgradePlanComponent {
  basePlan: Plan[] = [];
  addOnPlan: Plan[] = [];
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly planService = inject(PlanService);
  private readonly localStorageService = inject(LocalStorageService);

  ngOnInit(): void {
    this.getPlans();
  }

  getPlans() {
    const userTypeId = this.localStorageService.getUserTypeId();

    let params = `?userTypeId=${userTypeId}`;
    this.authService.getPlan(params).subscribe({
      next: (response: any) => {
        const planCards: Plan[] = response.data;

        planCards.map((e) => {
          if (e.amount !== 0) {
            if (e.planType == 'base_plan') {
              this.basePlan.push(e);
            } else {
              this.addOnPlan.push(e);
            }
          }
        });
      },
      error: (error) => this.handleError(error)
    });
  }

  onPlanUpgrade(card: Plan) {
    const planId = card.id;
    this.planService.upgradePlan(planId).subscribe({
      next: (response: any) => {
        if (response.data) {
          this.payNowWithRazorPay(response.data);
        }
      },
      error: (error) => this.handleError(error)
    });
  }

  // Razorpay Payment
  payNowWithRazorPay(optionData: any) {
    RazorpayPaymentService.openRazorPay(optionData, (response: any) => {
      this.verifyPlanOrder(optionData.id);
    });
  }

  // Call API When RazorPay Payment is Success
  verifyPlanOrder(orderId: string) {
    this.planService.verifyPlanOrder(orderId).subscribe({
      next: (response: any) => {
        this.handleSuccess(response.message);
        this.router.navigate(['dashboard']).then(() => {
          localStorage.setItem('is_expire_plan', 'null');
          window.location.reload();
        });
      },
      error: (error) => this.handleError(error)
    });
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
    const errorMessage = error.error?.message || 'Something Went Wrong. Please contact your administrator.';
    this.messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }
}

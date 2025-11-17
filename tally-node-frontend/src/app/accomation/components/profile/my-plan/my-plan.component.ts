import { Component, OnInit, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { BadgeModule } from 'primeng/badge';
import { CommonModule } from '@angular/common';
import { DividerModule } from 'primeng/divider';
import { Plan } from '../../../../shared/models/plan.model';
import { ProfileService } from '../../../services/profile.service';
import { TagModule } from 'primeng/tag';
import { PlanCardComponent } from '../../../../shared/components/plan-card/plan-card.component';

@Component({
  selector: 'app-my-plan',
  imports: [BadgeModule, CommonModule, DividerModule, TagModule, PlanCardComponent],
  templateUrl: './my-plan.component.html',
  styleUrl: './my-plan.component.scss'
})
export class MyPlanComponent implements OnInit {
  planCards: Plan[] = [];
  activeCards: Plan[] = [];
  expireCards: Plan[] = [];
  private readonly profileService = inject(ProfileService);
  private readonly messageService = inject(MessageService);

  ngOnInit(): void {
    this.getUserPlanHistory();
  }

  getUserPlanHistory() {
    this.profileService.getUserPlanHistory().subscribe({
      next: (response: any) => {
        this.planCards = response.data;

        const currentDate = new Date();

        this.planCards = this.planCards.map((e) => {
          const endDate = new Date(e.endDate);
          if (endDate < currentDate) {
            e.status = 'Expired';
            this.expireCards.push(e);
          } else {
            e.status = 'Active';
            this.activeCards.push(e);
          }

          return e;
        });
      },
      error: (error) => this.handleError(error)
    });
  }

  private handleError(error: any) {
    const errorMessage = error.error?.message || 'Something Went Wrong. Please contact your administrator';
    this.messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }
}

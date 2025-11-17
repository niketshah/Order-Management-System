import { Component, inject, Input } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { EButtonType } from '../../models/button.model';
import { DrawerModule } from 'primeng/drawer';
import { IEvents } from '../../models/events.model';
import { EventsService } from '../../services/events.service';
import { PaginatorModule } from 'primeng/paginator';
import { TimelineModule } from 'primeng/timeline';
import { DatePipe } from '@angular/common';
import { AppConfig } from '../../models/appConfig.model';
import { FormBuilder } from '@angular/forms';
import { ScrollerModule } from 'primeng/scroller';
import { EEventRefName } from '../../models/common.model';
import { EventMessagePipe } from '../../pipes/event-message.pipe';
import { StatusComponent } from '../status/status.component';

@Component({
  selector: 'app-event-list-button',
  imports: [ButtonComponent, DrawerModule, PaginatorModule, TimelineModule, DatePipe, EventMessagePipe, ScrollerModule, StatusComponent],
  templateUrl: './event-list-button.component.html',
  styleUrl: './event-list-button.component.scss'
})
export class EventListButtonComponent {
  @Input({ required: true }) refId!: number;
  @Input({ required: true }) refName!: EEventRefName;

  eventsService = inject(EventsService);
  _fb = inject(FormBuilder);

  appConfig = new AppConfig(this._fb);

  buttonType = EButtonType;
  isVisibleEventDrawer: boolean = false;
  events: IEvents[] = [];
  loading: boolean = false;

  constructor() {
    this.appConfig.filterPage.limit = 200;
  }

  onOpenEventHistory() {
    if (this.refId && this.refName) {
      this.isVisibleEventDrawer = true;
      this.fetchEvents();
    }
  }

  fetchEvents() {
    if (this.loading) return;
    this.loading = true;

    this.eventsService
      .getEvents({
        refId: this.refId,
        refName: this.refName,
        page: this.appConfig.filterPage.page,
        limit: this.appConfig.filterPage.limit,
        sortBy: 'createdAt',
        sortOrder: 'DESC'
      })
      .subscribe({
        next: (res) => {
          this.loading = false;

          this.events = this.removeDuplicateStatuses(res.data || []);

          this.appConfig.filterPage.totalRecords = res.totalCount || 0;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  removeDuplicateStatuses(events: IEvents[]) {
    const seen = new Map(); // Use Map to store last event by message
    return events.filter((event) => {
      const lastEvent = seen.get(event.message); // Get the last event for this message
      const currentTime = new Date(event.createdAt).getTime();

      if (lastEvent) {
        const lastEventTime = new Date(lastEvent.createdAt).getTime();
        const timeDifference = currentTime - lastEventTime;

        // If the time difference is less than 5 minutes (300000 ms), treat it as a duplicate
        if (timeDifference < 300000) {
          return false; // Duplicate event, do not include it
        }
      }

      // Save the current event as the last seen event for this message
      seen.set(event.message, event);
      return true; // Unique event, include it in the result
    });
  }

  // Detect scroll near bottom
  onScroll(event: any) {
    if (this.loading) return;
    const target = event.target;
    if (target.scrollTop + target.clientHeight >= target.scrollHeight - 50 && this.events.length < this.appConfig.filterPage.totalRecords) {
      this.appConfig.filterPage.page++;
      this.fetchEvents();
    }
  }

  getInitials(name: string): string {
    if (!name) return '';
    const names = name.split(' ');
    return names
      .map((n) => n[0].toUpperCase())
      .join('')
      .slice(0, 2);
  }

  onHideDrawer() {
    this.isVisibleEventDrawer = false;
    this.appConfig.filterPage.page = 1;
    this.events = [];
  }
}

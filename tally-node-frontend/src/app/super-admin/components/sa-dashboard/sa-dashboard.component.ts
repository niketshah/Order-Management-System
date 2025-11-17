import { Component, inject, OnInit } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ChartModule } from 'primeng/chart';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS } from 'chart.js';
import { AdminDashboardService } from '../../services/admin-dashboard.service';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { IDashboardData, IDashboardFilterForm } from '../../../shared/models/dashboard.model';
import { InputComponent } from '../../../shared/components/input/input.component';
import { FormBuilder, FormControl } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { TableModule } from 'primeng/table';
import { DatePipe } from '@angular/common';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { AdminPermissionService } from '../../services/admin-permission.service';
@Component({
  selector: 'app-sa-dashboard',
  imports: [ToolbarModule, ChartModule, InputComponent, TableModule, DatePipe],
  templateUrl: './sa-dashboard.component.html',
  styleUrl: './sa-dashboard.component.scss'
})
export class SaDashboardComponent implements OnInit {
  _dashboardService = inject(AdminDashboardService);
  _permissionService = inject(AdminPermissionService);
  _messageHandler = inject(MessageHandlerService);
  _fb = inject(FormBuilder);
  _store = inject(Store);

  salesChart: any;
  expenseChart: any;
  bankChart: any;
  dashboardData: IDashboardData | null = null;

  appConfig = new AppConfig(this._fb);
  constructor() {
    ChartJS.register(ChartDataLabels);
  }

  documentStyle = getComputedStyle(document.documentElement);
  textColor = this.documentStyle.getPropertyValue('--text-color');
  inboxBg = this.documentStyle.getPropertyValue('--p-gray-500');
  reviewBg = this.documentStyle.getPropertyValue('--p-blue-500');
  archiveBg = this.documentStyle.getPropertyValue('--p-green-500');
  deleteBg = this.documentStyle.getPropertyValue('--p-red-500');
  inboxHover = this.documentStyle.getPropertyValue('--p-gray-400');
  reviewHover = this.documentStyle.getPropertyValue('--p-blue-400');
  archiveHover = this.documentStyle.getPropertyValue('--p-green-400');
  deleteHover = this.documentStyle.getPropertyValue('--p-red-400');

  pieOptions = {
    layout: {
      padding: 40
    },
    plugins: {
      datalabels: {
        backgroundColor: function (context: any) {
          return context.dataset.backgroundColor;
        },
        borderColor: 'white',
        borderRadius: 25,
        borderWidth: 2,
        color: 'white',
        display: function (context: any) {
          var dataset = context.dataset;
          var count = dataset.data.length;
          var value = dataset.data[context.dataIndex];
          return value > count * 1.5;
        },
        font: {
          weight: 'bold'
        },
        padding: 6,
        formatter: Math.round
      },
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          padding: 20,
          font: { size: 12 },
          usePointStyle: true,
          color: this.textColor
        }
      }
    }
  };

  ngOnInit(): void {
    this.filterFormInit();
    this.loadDashboardData();
    this.fetchPermission();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'dashboard', 'enable');
  }

  loadDashboardData(fromDate?: string, toDate?: string) {
    let params = '';
    if (fromDate && toDate) {
      params = `?fromDate=${fromDate}&toDate=${toDate}`;
    }
    this._dashboardService.getDashboard(params).subscribe({
      next: ({ dashboardCounts, topOrganizations, companyGrid, userGrid }) => {
        this.dashboardData = { ...dashboardCounts.data, ...topOrganizations.data, ...companyGrid.data, ...userGrid.data };
        this.initCharts(this.dashboardData);
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }

  initCharts(counts: IDashboardData) {
    this.salesChart = {
      labels: ['Inbox', 'Review', 'Archive', 'Deleted'],
      datasets: [
        {
          data: [counts.sales.inbox, counts.sales.review, counts.sales.archive, counts.sales.deleted],
          backgroundColor: [this.inboxBg, this.reviewBg, this.archiveBg, this.deleteBg],
          hoverBackgroundColor: [this.inboxHover, this.reviewHover, this.archiveHover, this.deleteHover],
          datalabels: this.getDataLabels()
        }
      ]
    };
    this.expenseChart = {
      labels: ['Inbox', 'Review', 'Archive', 'Deleted'],
      datasets: [
        {
          data: [counts.expense.inbox, counts.expense.review, counts.expense.archive, counts.expense.deleted],
          backgroundColor: [this.inboxBg, this.reviewBg, this.archiveBg, this.deleteBg],
          hoverBackgroundColor: [this.inboxHover, this.reviewHover, this.archiveHover, this.deleteHover],
          datalabels: this.getDataLabels()
        }
      ]
    };
    this.bankChart = {
      labels: ['Inbox', 'Review', 'Archive', 'Deleted'],
      datasets: [
        {
          data: [counts.bank.inbox, counts.bank.review, counts.bank.archive, counts.bank.deleted],
          backgroundColor: [this.inboxBg, this.reviewBg, this.archiveBg, this.deleteBg],
          hoverBackgroundColor: [this.inboxHover, this.reviewHover, this.archiveHover, this.deleteHover],
          datalabels: this.getDataLabels()
        }
      ]
    };
  }
  filterFormInit() {
    this.appConfig.filterForm = this._fb.group<IDashboardFilterForm>({
      range: this._fb.control(null)
    });
  }
  getFormControl(name: keyof IDashboardFilterForm) {
    return this.appConfig.filterForm.get(name) as FormControl;
  }

  onDateFilter() {
    const formValue = this.appConfig.filterForm.value;
    const fromDate = formValue.range[0]?.toISOString() ?? null;
    const toDate = formValue.range[1]?.toISOString() ?? null;
    if (fromDate && toDate) {
      this.loadDashboardData(fromDate, toDate);
    }
  }

  getDataLabels() {
    return {
      labels: {
        index: {
          align: 'end',
          anchor: 'end',
          color: function (ctx: any) {
            return 'black';
          },
          font: { size: 10 },
          formatter: function (value: any, ctx: any) {
            return ctx.chart.data.labels[ctx.dataIndex];
          },
          offset: 8,
          opacity: function (ctx: any) {
            return ctx.active ? 0.7 : 0;
          }
        },
        value: {
          align: 'bottom',
          backgroundColor: function (ctx: any) {
            return 'white';
          },
          borderColor: 'white',
          borderWidth: 2,
          borderRadius: 4,
          color: function (ctx: any) {
            return ctx.dataset.backgroundColor;
          },
          formatter: function (value: any, ctx: any) {
            return value;
          },
          padding: 4
        }
      }
    };
  }
}

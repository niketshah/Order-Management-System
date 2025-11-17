import { Component, inject, PLATFORM_ID } from '@angular/core';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { FormBuilder, FormControl } from '@angular/forms';
import { ChartData, Chart as ChartJS, ChartOptions } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { PermissionService } from '../../../services/permission.service';
import { ToolbarModule } from 'primeng/toolbar';
import { ChartModule } from 'primeng/chart';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { IExpenseApprovalDashboardData, IExpenseApprovalDashboardFilterForm } from '../../../../shared/models/expenseApprovalDashboard.model';
import { ERoleModules, ERoleOperations, EStatus } from '../../../../shared/models/common.model';
import { ExpenseApprovalDashboardService } from '../../../services/expense-approval-dashboard.service';
import { CategoryService } from '../../../services/category.service';
import { ICategory } from '../../../../shared/models/category.model';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-expense-approval-dashboard',
  imports: [ToolbarModule, ChartModule, InputComponent],
  templateUrl: './expense-approval-dashboard.component.html',
  styleUrl: './expense-approval-dashboard.component.scss'
})
export class ExpenseApprovalDashboardComponent {
  _store = inject(Store);
  _fb = inject(FormBuilder);
  platformId = inject(PLATFORM_ID);
  _categoryServices = inject(CategoryService);
  _permissionService = inject(PermissionService);
  _messageHandlerService = inject(MessageHandlerService);
  _expenseApprovalDashboardService = inject(ExpenseApprovalDashboardService);

  categoryData: ICategory[] = [];
  filteredData: ICategory[] = [];

  categoryActiveInactive!: any;

  appConfig = new AppConfig(this._fb);

  options!: ChartOptions<'bar'>;
  optionCategoryActiveInActive!: ChartOptions<'doughnut'>;
  chartData!: ChartData<'bar'>;

  private css = getComputedStyle(document.documentElement);
  private palette = [
    this.css.getPropertyValue('--p-blue-500').trim() || '#3B82F6',
    this.css.getPropertyValue('--p-orange-500').trim() || '#F59E0B',
    this.css.getPropertyValue('--p-teal-500').trim() || '#14B8A6',
    this.css.getPropertyValue('--p-purple-500').trim() || '#A855F7',
    this.css.getPropertyValue('--p-rose-500').trim() || '#F43F5E'
  ];

  private textColor = this.css.getPropertyValue('--text-color').trim() || '#334155';
  private gridColor = this.css.getPropertyValue('--surface-500').trim() || '#e5e7eb';

  constructor() {
    ChartJS.register(ChartDataLabels);
  }

  ngOnInit(): void {
    this.filterFormInit();
    this.fetchPermission();
    this.loadDashboardData();
    this.getCategoryData();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, ERoleModules.EXPENSE_APPROVAL_DASHBOARD, ERoleOperations.ENABLE);
  }

  filterFormInit() {
    this.appConfig.filterForm = this._fb.group<IExpenseApprovalDashboardFilterForm>({
      range: this._fb.control(null)
    });
  }

  getFormControl(name: keyof IExpenseApprovalDashboardFilterForm) {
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

  getCategoryData() {
    this._categoryServices.getAllCategories('').subscribe({
      next: ({ data }) => {
        this.categoryData = data;
        if (this.categoryData && this.categoryData.length) {
          this.initChart();
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  loadDashboardData(fromDate?: string, toDate?: string) {
    let params = '';
    if (fromDate && toDate) {
      params = `?fromDate=${fromDate}&toDate=${toDate}`;
    }
    this._expenseApprovalDashboardService.getCategoryWiseData(params).subscribe({
      next: (res) => {
        this.buildChart(res.data);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  buildChart(data: IExpenseApprovalDashboardData[]) {
    const months = [...new Set(data.map((d) => d.monthYear))];
    const categories = [...new Set(data.map((d) => d.category))];

    this.chartData = {
      labels: months,
      datasets: categories.map((cat, idx) => ({
        label: cat,
        data: months.map((m) => data.find((d) => d.monthYear === m && d.category === cat)?.invoiceAmount || 0),
        backgroundColor: this.palette[idx % this.palette.length],
        borderRadius: 8,
        borderSkipped: false,
        datalabels: { anchor: 'end', align: 'top' }
      }))
    };

    this.options = {
      responsive: false,
      maintainAspectRatio: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: this.textColor, usePointStyle: true }
        },
        datalabels: {
          color: this.textColor,
          font: { weight: 'bold' },
          formatter: (val: number) => `₹${val.toLocaleString()}` // show full amount
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ₹${ctx.raw?.toLocaleString()}` // full amount
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: 'Month', color: this.textColor },
          ticks: { color: this.textColor },
          grid: { color: this.gridColor + '33', offset: true }
        },
        y: {
          title: { display: true, text: 'Amount (₹)', color: this.textColor },
          beginAtZero: true,
          grid: { color: this.gridColor + '33', offset: true },
          ticks: {
            color: this.textColor,
            callback: (value) => `₹${Number(value).toLocaleString()}`
          },
          max: Math.max(...data.map((d) => d.invoiceAmount)) * 1.1
        }
      }
    };
  }

  initChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--p-text-color');

      const activeCategory = this.categoryData.filter((x) => x.status === EStatus.ACTIVE);
      const inActiveCategory = this.categoryData.filter((x) => x.status === EStatus.DEACTIVE);
      this.categoryActiveInactive = {
        labels: ['Active', 'InActive'],
        datasets: [
          {
            data: [activeCategory.length, inActiveCategory.length],
            backgroundColor: [documentStyle.getPropertyValue('--p-cyan-500'), documentStyle.getPropertyValue('--p-orange-500'), documentStyle.getPropertyValue('--p-gray-500')],
            hoverBackgroundColor: [documentStyle.getPropertyValue('--p-cyan-400'), documentStyle.getPropertyValue('--p-orange-400'), documentStyle.getPropertyValue('--p-gray-400')]
          }
        ]
      };

      this.optionCategoryActiveInActive = {
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },

        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: this.textColor, usePointStyle: true }
          },
          datalabels: {
            color: this.textColor,
            font: { weight: 'bold' },
            formatter: (val: number) => `${val.toLocaleString()}` // show full amount
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ₹${ctx.raw?.toLocaleString()}` // full amount
            }
          }
        }
        // plugins: {
        //   legend: {
        //     labels: {
        //       color: textColor
        //     }
        //   }
        // }
      };
    }
  }
}

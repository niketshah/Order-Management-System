import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TableModule } from 'primeng/table';
import { ETableFieldType, IPageChange, ITableColumn } from '../../../../shared/models/common.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { FormBuilder, FormsModule } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { ObjectValueAccessorPipe } from '../../../../shared/pipes/nested-value.pipe';
import { TooltipModule } from 'primeng/tooltip';
import { SelectModule } from 'primeng/select';
import { StatusComponent } from '../../../../shared/components/status/status.component';

@Component({
  selector: 'app-table',
  imports: [TableModule, ButtonComponent, ObjectValueAccessorPipe, TooltipModule, FormsModule, SelectModule, StatusComponent],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss'
})
export class TableComponent {
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);
  @Input({ required: true }) value: any[] = [];
  @Input({ required: true }) totalRecords = 0;
  @Input({ required: true }) columns: ITableColumn[] = []; // [{ field: 'name', header: 'Name', editable: false, type: ETableFieldType, sortable:boolean, }]
  @Input() rows = this.appConfig.filterPage.limit;
  @Input() rowsPerPageOptions = [10, 50, 100, 200];
  @Input() dataKey = 'id';
  @Input() permissionEdit = false;
  @Input() buttonType: any;
  @Input() lazy: boolean = false;
  @Input() showSelectedRows: boolean = false;
  @Output() selectedRows = new EventEmitter<any>();
  @Output() onPage = new EventEmitter<any>();
  @Output() onSort = new EventEmitter<any>();
  @Output() onDropDownChange = new EventEmitter<any>();
  @Output() onAction = new EventEmitter<{ type: string; row: any }>();

  tableFieldType = ETableFieldType;

  filteredData: any[] = [];
  selectedRow: any[] = [];

  // Pagination for lazy load
  onPageChange(event: IPageChange) {
    if (this.lazy) {
      this.onPage.emit(event);
    } else {
      const pageIndex = event.first / event.rows;
      this.appConfig.filterPage.page = pageIndex + 1;
      this.appConfig.filterPage.limit = event.rows;
      this.preparePaginateData();
    }
  }

  preparePaginateData() {
    this.appConfig.filterPage.totalRecords = this.value.length;
    const start = this.appConfig.filterPage.limit * (this.appConfig.filterPage.page - 1);
    const end = start + this.appConfig.filterPage.limit > this.value.length ? this.value.length : start + this.appConfig.filterPage.limit;
    this.filteredData = this.value.slice(start, end);
  }

  get flatColumns(): ITableColumn[] {
    return this.columns.flatMap((col) => (col.children && col.children.length > 0 ? col.children : [col]));
  }

  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
  }

  setNestedValue(obj: any, path: string, value: any) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const nested = keys.reduce((acc, key) => acc?.[key], obj);
    if (nested && lastKey) {
      nested[lastKey] = value;
    }
  }

  handleDropDownChange(event: any, row: any, field: string) {
    this.onDropDownChange.emit({ event, row, field });
  }
}

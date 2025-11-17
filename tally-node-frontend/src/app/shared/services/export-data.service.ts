import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Injectable({
  providedIn: 'root'
})
export class ExportDataService {
  constructor() {}

  exportToCsvOrXlsx(data: any[], keys: string[], keyNames: string[], fileName: string, format: 'csv' | 'xlsx') {
    if (!data || data.length === 0) {
      console.error('No data to export');
      return;
    }

    // Transform data: Extract only the specified keys
    const exportData = data.map((item) => {
      let newObj: any = {};
      keys.forEach((key, index) => {
        newObj[keyNames[index]] = item[key] ?? ''; // Assign keyNames as column headers
      });
      return newObj;
    });

    // Convert to worksheet
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);

    // Create workbook
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    // Export based on format
    if (format === 'csv') {
      const csvData = XLSX.utils.sheet_to_csv(ws);
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      saveAs(blob, `${fileName}.csv`);
    } else {
      // Export as Excel file
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `${fileName}.xlsx`);
    }
  }
}

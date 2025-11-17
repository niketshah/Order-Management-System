/// <reference lib="webworker" />

import * as XLSX from 'xlsx';

addEventListener('message', async ({ data }) => {
  const fileBlob: Blob = data.file;

  try {
    const arrayBuffer = await fileBlob.arrayBuffer();

    const workbook = XLSX.read(new Uint8Array(arrayBuffer), {
      type: 'array',
      cellText: false,
      cellDates: true
    });

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    const allRows: any[] = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      raw: false,
      dateNF: 'dd-mm-yyyy'
    });
    const headerRowIndex = allRows.findIndex((row) => row.some((cell: string) => cell !== null && cell !== undefined && String(cell).trim() !== ''));
    const headers: string[] = (allRows[headerRowIndex] || []).map((h: string) => (h === undefined || h === null ? '' : String(h).trim()));
    const nonEmptyRows = allRows.filter((row) => row.some((cell: any) => cell !== null && cell !== undefined && cell !== ''));
    const dataRows = nonEmptyRows.slice(1, 6);

    const jsonSample = dataRows.map((row, rowIndex) => {
      const rowObj: Record<string, string | number> = {};

      headers.forEach((header, colIndex) => {
        let value = row[colIndex];
        const cellAddress = XLSX.utils.encode_cell({ r: rowIndex + 1, c: colIndex });
        const cell = worksheet[cellAddress];

        if (cell && cell.t === 'n' && isCellDateFormatted(cell)) {
          try {
            value = XLSX.SSF.format('dd-mm-yyyy', cell.v);
          } catch {
            value = new Date(Math.round((cell.v - 25569) * 86400 * 1000)).toISOString().split('T')[0];
          }
        }

        if (typeof value === 'string' && value.trim().endsWith('%')) {
          const num = parseFloat(value.replace('%', '').trim());
          if (!isNaN(num)) {
            value = num / 100;
          }
        }

        rowObj[header] = value ?? '';
      });

      return rowObj;
    });

    postMessage({ headers, jsonSample });
  } catch (err) {
    postMessage({ headers: [], jsonSample: [], error: (err as Error).message });
  }
});

function isCellDateFormatted(cell: XLSX.CellObject): boolean {
  const fmt = cell.z || '';
  return typeof fmt === 'string' && (fmt.toLowerCase().includes('yy') || fmt.includes('d'));
}

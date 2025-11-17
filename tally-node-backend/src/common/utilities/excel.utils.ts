import Excel from 'exceljs';
import { Response } from 'express';
import * as fs from 'fs';
import csvParser from 'csv-parser';

export class ExcelUtils {
  // Generate Excel file
  static generateExcel = async (data: any[], fileName: string, fileType: string, res: Response) => {
    if (!data.length) throw new Error('No data found to generate the file!');
    try {
      const workBook = new Excel.Workbook();
      const workSheet = workBook.addWorksheet('sheet');

      // Flatten data and handle nested arrays
      const transformedObject = data.flatMap(item => {
        let result = [item];
        for (const key in item) {
          if (Array.isArray(item[key])) {
            result = item[key].map(subItem => {
              const newItem = { ...item };
              newItem[key] = subItem;
              return newItem;
            });
          }
        }
        return result;
      });

      const keyData = ExcelUtils.flattenObj(transformedObject[ExcelUtils.findIndexParentWithMostKeys(transformedObject)]);

      const columns = Object.keys(keyData).map(key => ({
        header: key,
        key,
        width: 15,
      }));

      workSheet.columns = columns;

      transformedObject.forEach((element, index) => {
        const flatObj = ExcelUtils.flattenObj(element);
        const rowNum = index + 2;
        const row = workSheet.getRow(rowNum);

        Object.keys(flatObj).forEach(key => {
          const base64regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
          if (key.includes('image') && base64regex.test(flatObj[key])) {
            row.height = 100;
            const column = workSheet.getColumn(key);
            const imageId = workBook.addImage({
              base64: flatObj[key],
              extension: 'jpeg',
            });
            workSheet.addImage(imageId, `${column.letter}${rowNum}:${column.letter}${rowNum}`);
            delete flatObj[key];
          }
        });

        row.values = flatObj;
      });

      ExcelUtils.formatFirstRow(workSheet, 1);
      res.attachment(`${fileName}.${fileType}`);
      res.set({ 'Access-Control-Expose-Headers': '*' });

      if (fileType === 'csv') {
        workBook.csv.write(res);
      } else {
        workBook.xlsx.write(res);
      }
      // return demo;
    } catch (error) {
      throw new Error(error);
    }
  };

  static flattenObj = (obj, parent = null, res = {}) => {
    for (const [key, value] of Object.entries(obj)) {
      const propName = parent ? `${parent}_${key}` : key;

      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        ExcelUtils.flattenObj(value, propName, res);
      } else {
        res[propName] = value;
      }
    }
    return res;
  };

  // Format the first row
  static formatFirstRow = (workSheet, row) => {
    const firstRow = workSheet.getRow(row);
    firstRow.height = 20;
    firstRow.eachCell(cell => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '729fcf' },
      };
      cell.font = { bold: true, name: 'Calibri' };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    });
  };

  // Find the index of the parent object with the most keys
  static findIndexParentWithMostKeys = arr => {
    return arr.reduce((maxIndex, obj, index) => (ExcelUtils.countKeys(obj) > ExcelUtils.countKeys(arr[maxIndex]) ? index : maxIndex), 0);
  };

  // Count keys in an object
  static countKeys = obj => {
    return Object.keys(obj).reduce((count, key) => {
      if (Array.isArray(obj[key])) {
        return count + obj[key].reduce((c, o) => c + ExcelUtils.countKeys(o), 0);
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        return count + ExcelUtils.countKeys(obj[key]);
      }
      return count + 1;
    }, 0);
  };

  static async readCSVFile(filePath: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const results = [];

      fs.createReadStream(filePath)
        .pipe(csvParser())
        .on('data', data => results.push(data))
        .on('end', () => resolve(results))
        .on('error', error => reject(error));
    });
  }
}

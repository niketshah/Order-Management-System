import { formatDate } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'objectValueAccessor'
})
export class ObjectValueAccessorPipe implements PipeTransform {
  /**
   * @param obj The source object
   * @param path Dot notation path like 'organizationPlanHistory[0].endDate' or 'organizationPlanHistory.endDate'
   * @param formatType Optional, currently supports 'date'
   * @param arrayFilterFn Optional function to pick which array element to use if no index specified
   */
  transform(obj: any, path: string, formatType?: 'date' | 'datetime', arrayFilterFn?: (item: any) => boolean): any {
    if (!obj || !path) return '-';

    try {
      const segments = path.split('.');
      let result = obj;

      for (const segment of segments) {
        if (result === null || result === undefined) return '-';

        const match = segment.match(/^(\w+)(\[(\d+)\])?$/);
        if (!match) return '-';

        const [, key, , indexStr] = match;
        result = result[key];

        if (Array.isArray(result)) {
          if (indexStr !== undefined) {
            const idx = parseInt(indexStr, 10);
            result = result[idx];
          } else if (arrayFilterFn) {
            const filtered = result.find(arrayFilterFn);
            result = filtered ?? '-';
          } else {
            // No index or filter provided, fallback: pick first element
            result = result[0];
          }
        }
      }

      if (formatType === 'date' && result) {
        try {
          return formatDate(result, 'dd-MM-yyyy', 'en-IN');
        } catch {
          return '-';
        }
      }
      if (formatType === 'datetime' && result) {
        try {
          return formatDate(result, 'dd-MM-yyyy HH:mm:ss', 'en-IN');
        } catch {
          return '-';
        }
      }

      // Return final resolved value or '-' if null/undefined
      return result ?? '-';
    } catch {
      return '-';
    }
  }
}

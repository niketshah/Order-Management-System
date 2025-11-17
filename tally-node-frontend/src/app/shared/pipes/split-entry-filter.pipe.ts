import { Pipe, PipeTransform } from '@angular/core';
import { ISetOffEntry } from '../models/bank.model';

@Pipe({
  name: 'splitEntryFilter',
  pure: true
})
export class SplitEntryFilterPipe implements PipeTransform {
  transform(entries: any[] = [], filter: { isEmptyRecords?: boolean; isSelectedRecords?: boolean }): any[] {
    if (!filter || (!filter.isEmptyRecords && !filter.isSelectedRecords)) {
      return entries;
    }

    return entries.filter((item) => {
      const entry = item.value || item;
      if (filter.isEmptyRecords && entry.partyLedgerGUID) {
        return false;
      }
      if (filter.isSelectedRecords && !entry.partyLedgerGUID) {
        return false;
      }
      return true;
    });
  }
}

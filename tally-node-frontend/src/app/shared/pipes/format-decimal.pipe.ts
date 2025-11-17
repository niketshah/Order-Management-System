import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment';

@Pipe({
  name: 'formatDecimal'
})
export class FormatDecimalPipe implements PipeTransform {
  transform(value: number | null | undefined, showCurrency: boolean = false): string {
    const num = value ?? 0;
    const formatted = num.toLocaleString(environment.DEFAULT_VALUE, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return showCurrency ? `${environment.DEFAULT_CURRENCY_CODE}${formatted}` : formatted;
  }
}

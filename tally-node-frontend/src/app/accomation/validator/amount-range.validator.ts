import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function amountRangeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const fromAmount = control.get('fromAmount')?.value;
    const toAmount = control.get('toAmount')?.value;

    if (fromAmount !== null && toAmount !== null && fromAmount > toAmount) {
      return { amountRange: 'From Amount cannot be greater than To Amount' };
    }

    return null;
  };
}

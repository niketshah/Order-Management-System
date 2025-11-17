import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function dateRangeValidator(isBothDateRequired: boolean = true): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if(isBothDateRequired) {
      if (!value || (value && (!Array.isArray(value) || value.length !== 2 || !value[0] || !value[1]))) {
        return { rangeRequired: 'Both From and To dates are required' };
      }
    } else {
      if(value && (Array.isArray(value)) && value.length !== 0) {
        if(!value?.[0]) {
          return { rangeRequired: 'From date is required when you select to date' };
        } else if(!value?.[1]) {
          return { rangeRequired: 'To date is required when you select from date' };
        }
      }
    }

    return null;
  };
}

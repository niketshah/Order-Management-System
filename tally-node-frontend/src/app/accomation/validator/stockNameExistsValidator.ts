import { AbstractControl, ValidationErrors } from '@angular/forms';
import { Observable, of } from 'rxjs';

export function stockNameExistsValidator(data: any[]): (control: AbstractControl) => Observable<ValidationErrors | null> {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    if (data && Array.isArray(data) && typeof control.value === 'string') {
      const exists = data.some((item) => item && item.stockItem && item.stockItem.trim().toLowerCase() === control.value.trim().toLowerCase());
      return exists ? of({ nameExists: true }) : of(null);
    }
    return of(null);
  };
}

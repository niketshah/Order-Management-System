import { AbstractControl, ValidationErrors } from '@angular/forms';
import { Observable, of } from 'rxjs';

export function partyNameExistsValidator(data: any[]): (control: AbstractControl) => Observable<ValidationErrors | null> {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    // Ensure that 'data' is an array and control value is a string
    if (data && Array.isArray(data) && typeof control.value === 'string') {
      // Perform case-insensitive check to see if any item in 'data' matches the control value
      const itemExists = data.some((item) => {
        return item && item.ledger && item.ledger.toLowerCase() === control.value.trim().toLowerCase();
      });

      // Return the appropriate observable based on whether the item exists
      return itemExists ? of({ nameExists: true }) : of(null);
    }

    // Return null if no data or control value is not a string
    return of(null);
  };
}

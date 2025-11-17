import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  constructor() {}

  sortDropdown(array: any[], fieldName: string) {
    return array.sort((a, b) => a[fieldName].localeCompare(b[fieldName]));
  }
  static convertDecimalToString(num: number, fractionDigits: number = 2): string {
    return Number(num.toFixed(fractionDigits)).toString();
  }
  static vehicleNoValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      return /^[a-zA-Z0-9]{1,15}$/.test(control.value) ? null : { invalidVehicleNo: true };
    };
  }
  static applyIfValue(validator: ValidatorFn) {
    return (control: AbstractControl): { [key: string]: any } | null => {
      if (control.value) {
        return validator(control);
      }
      return null;
    };
  }
  static isObjectEmpty(obj: any): boolean {
    return obj && typeof obj === 'object' && Object.keys(obj).length === 0 && obj.constructor === Object;
  }

  countDays(fromDate: string | Date, toDate: string | Date): number {
    const start = new Date(fromDate);
    const end = new Date(toDate);

    // Clear the time part to ensure accurate day difference
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffTime = end.getTime() - start.getTime();

    // Calculate number of days (inclusive)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

    return diffDays;
  }
}

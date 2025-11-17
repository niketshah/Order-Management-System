import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AbstractControl, ValidatorFn } from '@angular/forms';
import moment from 'moment';
import { Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
declare var Razorpay: any;

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  constructor(private http: HttpClient) {}

  sortDropdown(array: any[], fieldName: string) {
    return array.sort((a, b) => a[fieldName].localeCompare(b[fieldName]));
  }

  static getFinancialYearRange(date: Date | null = null) {
    // Moment object for the given date
    const givenDate = date ? moment(date) : moment();

    // Define the financial year start month and day (April 1st)
    const financialYearStart = moment().month(3).date(1); // April 1st

    let financialYearStartDate, financialYearEndDate;

    // If the given date is before April 1st of the current year, the financial year will be the previous one
    if (givenDate.isBefore(financialYearStart)) {
      financialYearStartDate = financialYearStart.subtract(1, 'year');
      financialYearEndDate = financialYearStartDate.clone().endOf('year').add(3, 'months'); // Ends on March 31st
    } else {
      // If the given date is after or on April 1st, it's in the current financial year
      financialYearStartDate = financialYearStart;
      financialYearEndDate = financialYearStart.clone().add(1, 'year').subtract(1, 'day'); // Ends on March 31st next year
    }

    return {
      start: financialYearStartDate.toDate(),
      end: financialYearEndDate.toDate()
    };
  }

  static isObjectEmpty(obj: any): boolean {
    return obj && typeof obj === 'object' && Object.keys(obj).length === 0 && obj.constructor === Object;
  }

  static applyIfValue(validator: ValidatorFn) {
    return (control: AbstractControl): { [key: string]: any } | null => {
      if (control.value) {
        return validator(control);
      }
      return null;
    };
  }

  static vehicleNoValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: boolean } | null => {
      const value = control.value;
      if (value && (value.length > 14 || /\s/.test(value))) {
        return { invalidVehicleNo: true };
      }
      return null;
    };
  }

  static parseJson(value: string): any {
    try {
      return JSON.parse(value);
    } catch (error) {
      return value;
    }
  }

  static convertDecimalToString(num: number, fractionDigits: number = 2): string {
    return Number(num.toFixed(fractionDigits)).toString();
  }

  static openRazorPay(optionData: any, handler: Function) {
    // Initialize Razorpay checkout
    const options: any = {
      key: environment.RazorPayAppId,
      amount: optionData.amount, // Amount to be paid (in paise)
      currency: optionData.currency,
      order_id: optionData.id, // Order ID from Razorpay
      name: 'Accomation', // Your company name
      // image: 'https://your-company-logo-url.com/logo.png',
      handler: handler,
      // prefill: {
      //   name: 'Customer Name',
      //   email: 'customer@example.com',
      //   contact: '9876543210',
      // },
      // notes: {
      //   address: 'Your address',
      // },
      theme: {
        color: '#F37254'
      }
    };

    const rzp1 = new Razorpay(options);
    rzp1.open();
  }
}

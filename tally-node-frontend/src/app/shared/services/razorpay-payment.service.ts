import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
declare var Razorpay: any;

@Injectable({
  providedIn: 'root'
})
export class RazorpayPaymentService {
  constructor() {}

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

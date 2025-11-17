import Razorpay from 'razorpay';
import { validateWebhookSignature } from 'razorpay/dist/utils/razorpay-utils';

export class RazorPayUtils {
  static instance = new Razorpay({
    key_id: process.env.RAZORPAY_API_KEY,
    key_secret: process.env.RAZORPAY_API_SECRET,
  });

  static createRazorPayOrder = (amount: number, accoOrderId: string) => {
    return this.instance.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: accoOrderId,
      partial_payment: false,
    });
  };

  static fetchRazorpayOrderPayments = (orderId: string) => {
    return this.instance.orders.fetchPayments(orderId);
  };

  static validateRazorPayWebhookSignature = (body: string, signature: string) => {
    return validateWebhookSignature(JSON.stringify(body), signature, process.env.RAZORPAY_WEBHOOK_SECRET);
  };
}

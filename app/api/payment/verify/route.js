import { NextResponse } from 'next/server';
import { database } from '../../../lib/database';
import { currentCustomer } from '../../../lib/customer-auth';
import { verifyPaymentSignature } from '../../../lib/razorpay';
import { bookingReceipt, confirmPaidBooking } from '../../../lib/confirm-booking';

function json(body, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  const customer = await currentCustomer();
  if (!customer) return json({ message: 'Sign in to complete this payment.', login: true }, 401);
  const payload = await request.json().catch(() => null);
  const orderId = payload?.razorpay_order_id;
  const paymentId = payload?.razorpay_payment_id;
  const signature = payload?.razorpay_signature;
  if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
    return json({ message: 'Payment could not be verified. If money was deducted, contact the clinic with the payment ID.' }, 400);
  }

  try {
    const db = await database();
    const bookings = db.collection('bookings');
    const booking = await bookings.findOne({ razorpayOrderId: orderId });
    if (!booking) return json({ message: 'This payment does not match a clinic booking.' }, 404);
    if (booking.customerId && String(booking.customerId) !== String(customer._id) && booking.accountPhone !== customer.phone) {
      return json({ message: 'This payment belongs to another account.' }, 403);
    }
    const paid = await confirmPaidBooking(bookings, booking, { paymentId, signature, method: 'Razorpay' });
    return json(bookingReceipt(paid));
  } catch {
    return json({ message: 'Payment was received, but the booking could not be saved. Contact the clinic with your payment ID.' }, 503);
  }
}

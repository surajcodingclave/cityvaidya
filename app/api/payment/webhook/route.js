import { NextResponse } from 'next/server';
import { database } from '../../../lib/database';
import { verifyWebhookSignature } from '../../../lib/razorpay';
import { confirmPaidBooking } from '../../../lib/confirm-booking';

export async function POST(request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature') || '';
  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ message: 'Invalid webhook signature.' }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ message: 'Invalid webhook body.' }, { status: 400 });
  }
  const entity = event.payload?.payment?.entity;
  if (event.event !== 'payment.captured' || !entity?.order_id || !entity?.id) {
    return NextResponse.json({ received: true });
  }

  try {
    const db = await database();
    const bookings = db.collection('bookings');
    const booking = await bookings.findOne({ razorpayOrderId: entity.order_id });
    if (booking) await confirmPaidBooking(bookings, booking, { paymentId: entity.id, method: entity.method || 'Razorpay' });
  } catch {
    return NextResponse.json({ message: 'Webhook handling failed.' }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}

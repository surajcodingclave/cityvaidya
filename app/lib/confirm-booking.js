import { isPaidBooking } from './booking-slot';
import { bookingWhatsApp, sendBookingNotification } from './booking-whatsapp';

export function publicBooking(booking) {
  const { _id, requestId, razorpayOrderId, ...details } = booking;
  return details;
}

export function bookingReceipt(booking) {
  return {
    success: true,
    status: 'PAID',
    transactionId: booking.paymentId,
    booking: publicBooking(booking),
    whatsappUrl: bookingWhatsApp(booking),
  };
}

export async function confirmPaidBooking(bookings, booking, payment) {
  if (isPaidBooking(booking)) return booking;
  const paid = {
    ...booking,
    status: 'paid',
    paymentStatus: 'paid',
    paymentId: payment.paymentId,
    paymentMethod: payment.method || booking.paymentMethod || 'Razorpay',
    razorpayPaymentId: payment.paymentId,
    razorpaySignature: payment.signature || booking.razorpaySignature || '',
    paidAt: new Date().toISOString(),
    expiresAt: undefined,
  };
  paid.notification = await sendBookingNotification(paid);
  await bookings.updateOne({ _id: booking._id }, { $set: {
    status: paid.status,
    paymentStatus: paid.paymentStatus,
    paymentId: paid.paymentId,
    paymentMethod: paid.paymentMethod,
    razorpayPaymentId: paid.razorpayPaymentId,
    razorpaySignature: paid.razorpaySignature,
    paidAt: paid.paidAt,
    notification: paid.notification,
  } });
  return paid;
}

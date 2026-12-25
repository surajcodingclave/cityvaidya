const HOLD_MS = 12 * 60 * 1000;

export function isPaidBooking(booking) {
  return booking?.paymentStatus === 'paid' || booking?.status === 'paid' || booking?.status === 'test';
}

export function isPendingHold(booking) {
  return booking?.paymentStatus === 'pending' && booking?.expiresAt && Date.parse(booking.expiresAt) > Date.now();
}

export function isSlotTaken(booking) {
  return isPaidBooking(booking) || isPendingHold(booking);
}

export function holdExpiresAt() {
  return new Date(Date.now() + HOLD_MS).toISOString();
}

export async function occupyingBooking(bookings, slotKey) {
  const existing = await bookings.findOne({ _id: slotKey });
  if (!existing) return null;
  if (isSlotTaken(existing)) return existing;
  if (existing.paymentStatus === 'pending') await bookings.deleteOne({ _id: slotKey });
  return null;
}

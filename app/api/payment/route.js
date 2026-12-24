import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { database } from '../../lib/database';
import { availableTime, planTypes, validDate } from '../../lib/booking-config';
import { getPrices } from '../../lib/site-content';
import { bookingWhatsApp, sendBookingNotification } from '../../lib/booking-whatsapp';
import { currentCustomer } from '../../lib/customer-auth';

function json(body, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function receipt(booking) {
  const { _id, requestId, ...details } = booking;
  return json({ success: true, status: 'TEST_PAID', transactionId: booking.paymentId,
    booking: details, whatsappUrl: bookingWhatsApp(booking) });
}

export async function POST(request) {
  if (process.env.PAYMENT_MODE !== 'mock') return json({ message: 'Test checkout is disabled.' }, 503);
  const customer = await currentCustomer();
  if (!customer) return json({ message: 'Sign in to pay and book this slot.', login: true }, 401);
  const payload = await request.json().catch(() => null);
  const { planId, name, phone, price, date, timeSlot, paymentMethod, requestId, concern = '', message = '' } = payload || {};
  if (!Object.hasOwn(planTypes, planId) || typeof name !== 'string' || name.trim().length < 2 || name.length > 100 ||
      typeof phone !== 'string' || !/^\d{10}$/.test(phone) ||
      typeof requestId !== 'string' || !/^[0-9a-f-]{36}$/i.test(requestId) ||
      !['UPI', 'QR', 'Card'].includes(paymentMethod) || !Number.isSafeInteger(price) ||
      typeof date !== 'string' || typeof timeSlot !== 'string' ||
      typeof concern !== 'string' || concern.length > 120 || typeof message !== 'string' || message.length > 1000) {
    return json({ message: 'Please check your booking details.' }, 400);
  }

  try {
    const db = await database();
    const bookings = db.collection('bookings');
    const slotKey = date + '|' + timeSlot;
    const existing = await bookings.findOne({ _id: slotKey });
    if (existing?.requestId === requestId) return receipt(existing);
    if (!validDate(date) || !availableTime(date, timeSlot) || existing) {
      return json({ message: 'This slot is unavailable. Please choose another time.', slotUnavailable: true }, 409);
    }
    const prices = await getPrices(db);
    if (prices[planId] !== price) return json({ message: 'The consultation price has changed. Review the new amount.', prices }, 409);
    const booking = {
      _id: slotKey, requestId, id: 'BK-' + randomUUID(), name: name.trim(), phone, planId,
      consultationType: planTypes[planId], price, date, timeSlot, paymentMethod,
      paymentId: 'TEST_' + randomUUID(), status: 'paid', paymentStatus: 'paid', concern: concern.trim(), message: message.trim(),
      customerId: customer._id, accountPhone: customer.phone,
      createdAt: new Date().toISOString(), notification: 'pending',
    };
    try {
      await bookings.insertOne(booking);
    } catch (error) {
      if (error.code !== 11000) throw error;
      const winner = await bookings.findOne({ _id: slotKey });
      if (winner?.requestId === requestId) return receipt(winner);
      return json({ message: 'This slot has just been booked. Please choose another time.', slotUnavailable: true }, 409);
    }
    booking.notification = await sendBookingNotification(booking);
    await bookings.updateOne({ _id: slotKey }, { $set: { notification: booking.notification } }).catch(() => {});
    return receipt(booking);
  } catch {
    return json({ message: 'Booking is temporarily unavailable. Please try again.' }, 503);
  }
}

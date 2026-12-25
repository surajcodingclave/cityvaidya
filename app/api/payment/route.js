import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { database } from '../../lib/database';
import { availableTime, planTypes, validDate } from '../../lib/booking-config';
import { getPrices } from '../../lib/site-content';
import { currentCustomer } from '../../lib/customer-auth';
import { holdExpiresAt, occupyingBooking } from '../../lib/booking-slot';
import { createRazorpayOrder, razorpayConfigured, razorpayKeyId } from '../../lib/razorpay';
import { bookingReceipt } from '../../lib/confirm-booking';
import { sendBookingNotification } from '../../lib/booking-whatsapp';

function json(body, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function bookingFields({ requestId, planId, name, phone, price, date, timeSlot, concern, message, customer }) {
  return {
    requestId,
    id: 'BK-' + randomUUID(),
    name: name.trim(),
    phone,
    planId,
    consultationType: planTypes[planId],
    price,
    date,
    timeSlot,
    concern: concern.trim(),
    message: message.trim(),
    customerId: customer._id,
    accountPhone: customer.phone,
    createdAt: new Date().toISOString(),
    notification: 'pending',
  };
}

async function mockPay(bookings, fields, slotKey) {
  const booking = {
    _id: slotKey,
    ...fields,
    paymentMethod: 'TEST',
    paymentId: 'TEST_' + randomUUID(),
    status: 'paid',
    paymentStatus: 'paid',
  };
  await bookings.insertOne(booking);
  booking.notification = await sendBookingNotification(booking);
  await bookings.updateOne({ _id: slotKey }, { $set: { notification: booking.notification } }).catch(() => {});
  return json({ ...bookingReceipt(booking), status: 'TEST_PAID' });
}

export async function POST(request) {
  const customer = await currentCustomer();
  if (!customer) return json({ message: 'Sign in to pay and book this slot.', login: true }, 401);
  const payload = await request.json().catch(() => null);
  const { planId, name, phone, price, date, timeSlot, requestId, concern = '', message = '' } = payload || {};
  if (!Object.hasOwn(planTypes, planId) || typeof name !== 'string' || name.trim().length < 2 || name.length > 100 ||
      typeof phone !== 'string' || !/^\d{10}$/.test(phone) ||
      typeof requestId !== 'string' || !/^[0-9a-f-]{36}$/i.test(requestId) ||
      !Number.isSafeInteger(price) ||
      typeof date !== 'string' || typeof timeSlot !== 'string' ||
      typeof concern !== 'string' || concern.length > 120 || typeof message !== 'string' || message.length > 1000) {
    return json({ message: 'Please check your booking details.' }, 400);
  }

  try {
    const db = await database();
    const bookings = db.collection('bookings');
    const slotKey = date + '|' + timeSlot;
    const existing = await occupyingBooking(bookings, slotKey);
    if (existing?.requestId === requestId && existing.paymentStatus === 'pending' && existing.razorpayOrderId) {
      return json({
        orderId: existing.razorpayOrderId,
        amount: existing.price * 100,
        currency: 'INR',
        keyId: razorpayKeyId(),
        bookingId: existing.id,
      });
    }
    if (existing?.requestId === requestId && existing.paymentStatus === 'paid') return json(bookingReceipt(existing));
    if (!validDate(date) || !availableTime(date, timeSlot) || existing) {
      return json({ message: 'This slot is unavailable. Please choose another time.', slotUnavailable: true }, 409);
    }
    const prices = await getPrices(db);
    if (prices[planId] !== price) return json({ message: 'The consultation price has changed. Review the new amount.', prices }, 409);

    const fields = bookingFields({ requestId, planId, name, phone, price, date, timeSlot, concern, message, customer });
    if (process.env.PAYMENT_MODE === 'mock') {
      try {
        return await mockPay(bookings, fields, slotKey);
      } catch (error) {
        if (error.code !== 11000) throw error;
        return json({ message: 'This slot has just been booked. Please choose another time.', slotUnavailable: true }, 409);
      }
    }

    if (!razorpayConfigured() || !razorpayKeyId()) {
      return json({ message: 'Razorpay is not configured yet. Add the Key ID and Key Secret, then try again.' }, 503);
    }

    const hold = {
      _id: slotKey,
      ...fields,
      paymentMethod: 'Razorpay',
      paymentId: '',
      status: 'pending',
      paymentStatus: 'pending',
      expiresAt: holdExpiresAt(),
    };
    try {
      await bookings.insertOne(hold);
    } catch (error) {
      if (error.code !== 11000) throw error;
      return json({ message: 'This slot has just been booked. Please choose another time.', slotUnavailable: true }, 409);
    }

    try {
      const order = await createRazorpayOrder({
        amountPaise: price * 100,
        receipt: hold.id.slice(0, 40),
        notes: { bookingId: hold.id, slot: slotKey, customerId: String(customer._id) },
      });
      await bookings.updateOne({ _id: slotKey }, { $set: { razorpayOrderId: order.id } });
      return json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: razorpayKeyId(),
        bookingId: hold.id,
      });
    } catch (error) {
      await bookings.deleteOne({ _id: slotKey, paymentStatus: 'pending' }).catch(() => {});
      return json({ message: error.message || 'Payment could not be started. Please try again.' }, error.status || 502);
    }
  } catch {
    return json({ message: 'Booking is temporarily unavailable. Please try again.' }, 503);
  }
}

import { whatsapp } from '../clinic';

export function bookingWhatsApp(booking) {
  return whatsapp([
    'City Vaidya Clinic — test booking, no money collected',
    'Reference: ' + booking.id,
    'Patient: ' + booking.name,
    'Mobile: ' + booking.phone,
    'Consultation: ' + booking.consultationType,
    'Date: ' + booking.date,
    'Slot (IST): ' + booking.timeSlot,
    'Test total: INR ' + booking.price,
  ].join('\n'));
}

export async function sendBookingNotification(booking) {
  const { WHATSAPP_ACCESS_TOKEN: token, WHATSAPP_PHONE_NUMBER_ID: sender,
    WHATSAPP_ADMIN_NUMBER: recipient, WHATSAPP_BOOKING_TEMPLATE: template,
    WHATSAPP_GRAPH_VERSION: version, WHATSAPP_TEMPLATE_LANGUAGE: language } = process.env;
  if (!token || !sender || !recipient || !template || !/^v\d+\.\d+$/.test(version || '')) return 'manual';
  try {
    const response = await fetch('https://graph.facebook.com/' + version + '/' + sender + '/messages', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(4000),
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: template,
          language: { code: language || 'en' },
          components: [{ type: 'body', parameters: [
            booking.id, booking.name, booking.phone, booking.consultationType,
            booking.date, booking.timeSlot, 'INR ' + booking.price,
          ].map(text => ({ type: 'text', text })) }],
        },
      }),
    });
    return response.ok ? 'accepted' : 'failed';
  } catch {
    return 'failed';
  }
}

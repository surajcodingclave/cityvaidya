export const defaultPrices = { audio: 399, video: 599, opd: 799 };

export const planTypes = {
  audio: 'Calling / Audio Consultation',
  video: 'Video Calling Consultation',
  opd: 'In-Person / OPD Consultation',
};

export const timeSlots = [
  '10:00 AM - 10:30 AM', '10:30 AM - 11:00 AM', '11:00 AM - 11:30 AM',
  '11:30 AM - 12:00 PM', '12:00 PM - 12:30 PM', '04:00 PM - 04:30 PM',
  '04:30 PM - 05:00 PM', '05:00 PM - 05:30 PM', '05:30 PM - 06:00 PM',
  '06:00 PM - 06:30 PM', '06:30 PM - 07:00 PM', '07:00 PM - 07:30 PM',
];

export function clinicDateTime(now = new Date()) {
  return new Date(now.valueOf() + 330 * 60_000).toISOString();
}

export function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + 'T00:00:00Z');
  const now = new Date();
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().startsWith(date) &&
    date >= clinicDateTime(now).slice(0, 10) && date <= clinicDateTime(new Date(now.valueOf() + 90 * 86400_000)).slice(0, 10);
}

export function availableTime(date, slot) {
  if (!timeSlots.includes(slot)) return false;
  const [hour, minute] = slot.slice(0, 5).split(':').map(Number);
  const start = String(hour % 12 + (slot.slice(6, 8) === 'PM' ? 12 : 0)).padStart(2, '0');
  return date + 'T' + start + ':' + String(minute).padStart(2, '0') > clinicDateTime().slice(0, 16);
}

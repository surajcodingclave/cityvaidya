function statusLabel(booking) {
  if (booking.paymentStatus === 'paid' || booking.status === 'paid' || booking.status === 'test') return 'Payment done';
  return 'Pending payment';
}

export default function AccountBookings({ bookings }) {
  return <section className="account-panel account-history">
    <div className="account-panel-head">
      <h2>Appointment history</h2>
      <p>Slots appear here only after payment is complete.</p>
    </div>
    {bookings.length ? <ul className="account-booking-list">
      {bookings.map(booking => <li key={booking.id}>
        <div>
          <strong>{booking.consultationType}</strong>
          <small>{booking.date} · {booking.timeSlot}</small>
          <small>{booking.id}</small>
        </div>
        <div>
          <em className="order-status is-accepted">{statusLabel(booking)}</em>
          <small>₹{booking.price}</small>
        </div>
      </li>)}
    </ul> : <p className="account-empty">No paid appointments yet. <a className="text-link" href="/about-us?book=1">Book an appointment</a>.</p>}
  </section>;
}

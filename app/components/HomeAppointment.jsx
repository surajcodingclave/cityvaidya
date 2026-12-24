'use client';

import { useEffect, useState } from 'react';
import { useClinicPrices } from '../lib/use-clinic-prices';
import dynamic from 'next/dynamic';
import { whatsapp } from '../clinic';
import { Icon, WhatsAppIcon } from './UI';

const AppointmentBookingModal = dynamic(() => import('./AppointmentBookingModal'), { ssr: false });

const problems = ['Hair Problem', 'Insomnia (Neend ki samasya)', 'Weight / Medohar', 'Immunity', "Purush Shakti / Men's Health", 'Other'];
const consultationTypes = [['Video Consultation', 'calendar'], ['Audio Consultation', 'phone'], ['OPD Consultation', 'pin']];

export default function HomeAppointment({ showError, source = 'home#2aab288', selectedConcern = '', messageProps }) {
  const [prices] = useClinicPrices();
  const [modalOpen, setModalOpen] = useState(false);
  const [customer, setCustomer] = useState(null);
  const problem = { Insomnia: problems[1], Obesity: problems[2] }[selectedConcern] || (selectedConcern ? 'Other' : problems[0]);

  async function openBooking() {
    const response = await fetch('/api/account', { cache: 'no-store' });
    const data = await response.json().catch(() => ({}));
    if (!data.customer) {
      const next = encodeURIComponent(window.location.pathname + '?book=1');
      window.location.assign('/login?next=' + next);
      return;
    }
    setCustomer(data.customer);
    setModalOpen(true);
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('book') === '1') openBooking();
  }, []);

  return (
    <>
      <section className="section appointment" id="appointment" aria-labelledby="home-appointment-title">
        <div className="shell appointment-grid">
          <div>
            <h2 id="home-appointment-title">Book an Appointment</h2>
            <ul className="home-consultations">
              {consultationTypes.map(([label, icon]) => (
                <li key={label}>
                  <Icon name={icon} /> {label}
                </li>
              ))}
            </ul>

            <div className="appointment-pricing-cards">
              <div className="mini-price-pill">
                <span>Audio Call</span>
                <strong>₹{prices.audio}</strong>
              </div>
              <div className="mini-price-pill popular">
                <span>Video Call</span>
                <strong>₹{prices.video}</strong>
              </div>
              <div className="mini-price-pill">
                <span>In-Clinic OPD</span>
                <strong>₹{prices.opd}</strong>
              </div>
            </div>
          </div>

          <div className="form-card appointment-launch-card">
            <div className="launch-card-header">
              <span className="launch-tag">Appointment booking · Test mode</span>
              <h3>Consult Dr. Sanjay Singh</h3>
              <p>
                Sign in, choose a slot, and pay for <strong>Audio Calling (₹{prices.audio})</strong>, <strong>Video Calling (₹{prices.video})</strong>, or <strong>In-Clinic OPD (₹{prices.opd})</strong>. The slot is booked only after payment.
              </p>
            </div>

            <div className="launch-features-list">
              <div className="launch-feat">
                <span className="feat-check">✓</span>
                <div>
                  <strong>Login required</strong>
                  <small>Sign in first, then pay. The slot is reserved only after payment is done.</small>
                </div>
              </div>
              <div className="launch-feat">
                <span className="feat-check">✓</span>
                <div>
                  <strong>No Double Booking</strong>
                  <small>Same day and time slot cannot be booked by two persons</small>
                </div>
              </div>
              <div className="launch-feat">
                <span className="feat-check">✓</span>
                <div>
                  <strong>WhatsApp receipt</strong>
                  <small>Share your booking details with the clinic after checkout</small>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="button button-accent launch-booking-btn"
              onClick={openBooking}
            >
              <Icon name="calendar" />
              <span>Book appointment</span>
            </button>

            <div className="home-quick-whatsapp-wrap">
              <span className="or-text">or enquiry via WhatsApp</span>
              <a
                className="button button-secondary full-width"
                href={whatsapp('Namaste, mujhe City Vaidya Clinic se consultation chahiye' + (selectedConcern ? ' (' + selectedConcern + ')' : ''))}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon /> Direct WhatsApp Chat
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Booking & Payment Modal */}
      {modalOpen && <AppointmentBookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultConcern={selectedConcern}
        customer={customer}
      />}
    </>
  );
}

'use client';

import { useState } from 'react';
import { useClinicPrices } from '../lib/use-clinic-prices';
import dynamic from 'next/dynamic';
import { Icon, WhatsAppIcon } from './UI';
import { maps, phone, phoneLabel } from '../clinic';

const AppointmentBookingModal = dynamic(() => import('./AppointmentBookingModal'), { ssr: false });

export default function Appointment({ concern = '' }) {
  const [prices] = useClinicPrices();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section className="section appointment" id="appointment" aria-labelledby="appointment-title">
        <div className="shell appointment-grid">
          <div>
            <p className="eyebrow">
              <Icon name="calendar" /> Appointments
            </p>
            <h2 id="appointment-title">Book a Consultation</h2>
            <p>
              Speak with our team by audio call, video consultation, or visit City Vaidya Clinic in Lucknow. Call for the current visit address.
            </p>
            <a className="appointment-link" href={`tel:${phone}`}>
              <Icon name="phone" /> {phoneLabel}
            </a>
            <a className="appointment-link" href={maps} target="_blank" rel="noopener noreferrer">
              <Icon name="pin" /> Get directions
            </a>

            {/* Quick Pricing Highlight Box */}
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
              <h3>Schedule Your Appointment</h3>
              <p>
                Select your preferred date & time slot. Our system ensures strict <strong>1-on-1 slot reservation</strong> with a simulated checkout.
              </p>
            </div>

            <div className="launch-features-list">
              <div className="launch-feat">
                <span className="feat-check">✓</span>
                <div>
                  <strong>Calling & Video Consultation</strong>
                  <small>Transparent pricing for Audio (₹{prices.audio}) & Video (₹{prices.video})</small>
                </div>
              </div>
              <div className="launch-feat">
                <span className="feat-check">✓</span>
                <div>
                  <strong>Conflict-Free Slot Guarantee</strong>
                  <small>Two persons cannot book the same date and time slot</small>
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
              onClick={() => setModalOpen(true)}
            >
              <Icon name="calendar" />
              <span>Book a test appointment</span>
            </button>

            <small className="launch-card-hint">
              Secure dummy payment gateway simulation with instant slot confirmation.
            </small>
          </div>
        </div>
      </section>

      {/* The Interactive Booking & Payment Modal */}
      {modalOpen && <AppointmentBookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultConcern={concern}
      />}
    </>
  );
}

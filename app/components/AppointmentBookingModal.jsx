'use client';

import { useEffect, useRef, useState } from 'react';
import { phone, phoneLabel } from '../clinic';
import { clinicDateTime, planTypes, timeSlots } from '../lib/booking-config';
import { useClinicPrices } from '../lib/use-clinic-prices';
import { Icon, WhatsAppIcon } from './UI';

export const CONSULTATION_PLANS = [
  {
    id: 'audio',
    type: planTypes.audio,
    shortName: 'Audio Call',
    icon: 'phone',
    duration: '20-25 mins',
    desc: 'Direct tele-consultation with doctor over audio call. Prescriptions shared on WhatsApp.',
    tag: 'Quick Consult',
  },
  {
    id: 'video',
    type: planTypes.video,
    shortName: 'Video Call',
    icon: 'calendar',
    duration: '30 mins',
    desc: 'Face-to-face visual examination, tongue / skin inspection, and holistic lifestyle plan.',
    tag: 'Most Popular',
    popular: true,
  },
  {
    id: 'opd',
    type: planTypes.opd,
    shortName: 'In-Clinic (OPD)',
    icon: 'pin',
    duration: '30 mins',
    desc: 'Full Nadi Pariksha (Pulse Diagnosis) at City Vaidya Clinic, House No. 252, Sector 9C, Vrindavan Yojna, Lucknow.',
    tag: 'Complete Checkup',
  },
];

export default function AppointmentBookingModal({ isOpen, onClose, defaultConcern = '', customer = null }) {
  const [prices, setPrices] = useClinicPrices();
  const [plan, setSelectedPlan] = useState(CONSULTATION_PLANS[1]);
  const selectedPlan = { ...plan, price: prices[plan.id] };
  const requestId = useRef(null);
  const [bookingDate, setBookingDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  // Form inputs
  const [patientName, setPatientName] = useState(customer?.name || '');
  const [patientPhone, setPatientPhone] = useState(customer?.phone || '');
  const [healthConcern, setHealthConcern] = useState(defaultConcern);
  const [patientMessage, setPatientMessage] = useState('');

  // Payment & Booking state
  const [step, setStep] = useState(1); // 1: Details & Slot, 2: Payment, 3: Confirmation
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const todayStr = clinicDateTime().slice(0, 10);
  const lastBookableDate = clinicDateTime(new Date(Date.now() + 90 * 86400_000)).slice(0, 10);

  // Set default date to tomorrow or today if not set
  useEffect(() => {
    if (!bookingDate) {
      setBookingDate(todayStr);
    }
  }, [todayStr, bookingDate]);

  // Update concern when prop changes
  useEffect(() => {
    if (defaultConcern) {
      setHealthConcern(defaultConcern);
    }
  }, [defaultConcern]);

  useEffect(() => {
    if (!customer) return;
    setPatientName(current => current || customer.name || '');
    setPatientPhone(current => current || customer.phone || '');
  }, [customer]);

  // Fetch booked slots whenever the date changes
  useEffect(() => {
    if (!bookingDate) return;

    let isMounted = true;
    setIsLoadingSlots(true);
    setBookedSlots(timeSlots);
    setSelectedSlot('');
    setErrorMessage('');

    const controller = new AbortController();
    fetch(`/api/appointments?date=${encodeURIComponent(bookingDate)}`, { signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Unable to check appointment availability.');
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setBookedSlots(data.bookedSlots || []);
          setIsLoadingSlots(false);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setErrorMessage(err.message);
        if (isMounted) setIsLoadingSlots(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [bookingDate]);

  useEffect(() => {
    if (isOpen && !customer) window.location.assign('/login?next=' + encodeURIComponent(window.location.pathname + '?book=1'));
  }, [isOpen, customer]);

  if (!isOpen || !customer) return null;

  // Handle Step 1 -> Continue to payment
  function handleProceedToPayment(e) {
    e.preventDefault();
    setErrorMessage('');

    if (patientName.trim().length < 2) {
      setErrorMessage('Please enter patient name.');
      return;
    }
    if (!/^[0-9]{10}$/.test(patientPhone.trim())) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!bookingDate) {
      setErrorMessage('Please select an appointment date.');
      return;
    }
    if (!selectedSlot) {
      setErrorMessage('Please select a time slot.');
      return;
    }

    // Check if slot is already booked locally
    if (bookedSlots.includes(selectedSlot)) {
      setErrorMessage(`The slot "${selectedSlot}" is already booked by another patient. Please pick another slot.`);
      return;
    }

    requestId.current = crypto.randomUUID();
    setStep(2);
  }

  function loadRazorpay() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Razorpay checkout could not load. Check your connection and try again.'));
      document.body.appendChild(script);
    });
  }

  async function confirmRazorpayPayment(payment) {
    const response = await fetch('/api/payment/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment),
    });
    const result = await response.json();
    if (result.login) {
      window.location.assign('/login?next=' + encodeURIComponent(window.location.pathname + '?book=1'));
      return;
    }
    if (!response.ok || !result.success) throw new Error(result.message || 'Payment could not be confirmed.');
    setPaymentResult(result);
    setConfirmedBooking(result.booking);
    setStep(3);
  }

  // Handle Step 2 -> Razorpay checkout, then book only after payment succeeds
  async function handleCompletePayment() {
    setIsProcessingPayment(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: requestId.current,
          planId: selectedPlan.id,
          price: selectedPlan.price,
          name: patientName.trim(),
          phone: patientPhone.trim(),
          date: bookingDate,
          timeSlot: selectedSlot,
          concern: healthConcern.trim(),
          message: patientMessage.trim(),
        }),
      });
      const result = await response.json();
      if (result.prices) setPrices(result.prices);
      if (result.slotUnavailable) {
        setStep(1);
        setSelectedSlot('');
        setBookedSlots(current => [...current, selectedSlot]);
      }
      if (result.login) {
        window.location.assign('/login?next=' + encodeURIComponent(window.location.pathname + '?book=1'));
        return;
      }
      if (!response.ok) throw new Error(result.message || 'Checkout could not be completed.');
      if (result.success && result.booking) {
        setPaymentResult(result);
        setConfirmedBooking(result.booking);
        setStep(3);
        return;
      }
      if (!result.orderId || !result.keyId) throw new Error(result.message || 'Payment could not be started.');
      await loadRazorpay();
      await new Promise((resolve, reject) => {
        const checkout = new window.Razorpay({
          key: result.keyId,
          amount: result.amount,
          currency: result.currency || 'INR',
          name: 'City Vaidya Clinic',
          description: selectedPlan.type + ' · ' + bookingDate + ' ' + selectedSlot,
          order_id: result.orderId,
          prefill: { name: patientName.trim(), contact: '+91' + patientPhone.trim() },
          notes: { bookingId: result.bookingId },
          theme: { color: '#194a39' },
          handler: async (payment) => {
            try {
              await confirmRazorpayPayment(payment);
              resolve();
            } catch (error) {
              reject(error);
            }
          },
          modal: {
            ondismiss: () => reject(new Error('Payment was cancelled. The slot is held for a few minutes if you want to try again.')),
          },
        });
        checkout.on('payment.failed', (response) => {
          reject(new Error(response.error?.description || 'Payment failed. The slot is not booked.'));
        });
        checkout.open();
      });
    } catch (error) {
      setErrorMessage(error.message || 'Checkout could not be completed.');
    } finally {
      setIsProcessingPayment(false);
    }
  }

  function handleReset() {
    setStep(1);
    setSelectedSlot('');
    setPaymentResult(null);
    setConfirmedBooking(null);
    setErrorMessage('');
    onClose();
  }

  return (
    <div className="appointment-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-booking-title">
      <div className="appointment-modal-card">
        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <span className="modal-badge">
              <Icon name="calendar" /> Appointment booking
            </span>
            <h2 id="modal-booking-title">Book Doctor Consultation</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        {/* Multi-step progress indicator */}
        <div className="modal-progress-bar">
          <div className={`progress-step ${step >= 1 ? 'active' : ''}`}>
            <span>1</span>
            <small>Select Slot & Details</small>
          </div>
          <div className="progress-line" />
          <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
            <span>2</span>
            <small>Pay Charges</small>
          </div>
          <div className="progress-line" />
          <div className={`progress-step ${step === 3 ? 'active' : ''}`}>
            <span>3</span>
            <small>Confirmed & WhatsApp</small>
          </div>
        </div>

        {errorMessage && (
          <div className="modal-error-alert" role="alert">
            <span className="alert-icon">!</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: Plan, Slot & Patient Form */}
        {step === 1 && (
          <form className="modal-form-content" onSubmit={handleProceedToPayment}>
            {/* Consultation Type Selection with Charges */}
            <div className="modal-section-group">
              <label className="section-title-label">1. Choose Consultation Type & Charges</label>
              <div className="consultation-plans-grid">
                {CONSULTATION_PLANS.map((plan) => {
                  const isSelected = selectedPlan.id === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className={`plan-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedPlan(plan)}
                      onKeyDown={event => {
                        if (event.key !== 'Enter' && event.key !== ' ') return;
                        event.preventDefault();
                        setSelectedPlan(plan);
                      }}
                      tabIndex={0}
                      role="radio"
                      aria-checked={isSelected}
                    >
                      {plan.tag && <span className="plan-tag-badge">{plan.tag}</span>}
                      <div className="plan-icon-wrap">
                        <Icon name={plan.icon} />
                      </div>
                      <h3 className="plan-name">{plan.shortName}</h3>
                      <div className="plan-price-tag">
                        <strong>₹{prices[plan.id]}</strong>
                        <small>/{plan.duration}</small>
                      </div>
                      <p className="plan-desc">{plan.desc}</p>
                      <div className="plan-radio-indicator">
                        <span>{isSelected ? 'Selected ✓' : 'Select'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Date and Time Slot Picker with Condition: No 2 Persons on Same Day & Time */}
            <div className="modal-section-group">
              <div className="date-slot-header">
                <label className="section-title-label">2. Select Consultation Date & Time Slot</label>
                <div className="slot-condition-hint">
                  <span> Strict 1-on-1: Same slot cannot be booked by two patients</span>
                </div>
              </div>

              <div className="date-picker-row">
                <div className="form-field date-field">
                  <label htmlFor="appointment-date-input">Appointment date (IST) *</label>
                  <input
                    id="appointment-date-input"
                    type="date"
                    min={todayStr}
                    max={lastBookableDate}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                  />
                </div>
                <div className="date-legend">
                  <span className="legend-item"><span className="legend-box available" /> Available</span>
                  <span className="legend-item"><span className="legend-box booked" /> Already Booked</span>
                  <span className="legend-item"><span className="legend-box selected" /> Selected</span>
                </div>
              </div>

              {/* Time Slots Grid */}
              <div className="slots-grid-wrapper">
                {isLoadingSlots ? (
                  <div className="slots-loading">
                    <span>Checking available slots for {bookingDate}...</span>
                  </div>
                ) : (
                  <div className="time-slots-grid">
                    {timeSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          className={`time-slot-btn ${isBooked ? 'slot-booked' : ''} ${isSelected ? 'slot-selected' : ''}`}
                          onClick={() => {
                            if (!isBooked) {
                              setSelectedSlot(slot);
                              setErrorMessage('');
                            }
                          }}
                        >
                          <span className="slot-time">{slot}</span>
                          <span className="slot-status-text">
                            {isBooked ? 'Unavailable' : isSelected ? 'Selected' : 'Available'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Patient Information Form */}
            <div className="modal-section-group">
              <label className="section-title-label">3. Patient Information</label>
              <div className="patient-fields-grid">
                <div className="form-field">
                  <label htmlFor="patient-name">Patient Full Name *</label>
                  <input
                    id="patient-name"
                    type="text"
                    required
                    maxLength={100}
                    placeholder="e.g. Ramesh Sharma"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="patient-phone">Mobile Number (WhatsApp) *</label>
                  <input
                    id="patient-phone"
                    type="tel"
                    required
                    maxLength={10}
                    pattern="[0-9]{10}"
                    placeholder="10-digit mobile number"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                  />
                </div>

                <div className="form-field full-col">
                  <label htmlFor="patient-concern">Health Concern / Illness</label>
                  <input
                    id="patient-concern"
                    type="text"
                    maxLength={120}
                    placeholder="e.g. Asthma, Knee Pain, Acidity, Sciatica..."
                    value={healthConcern}
                    onChange={(e) => setHealthConcern(e.target.value)}
                  />
                </div>

                <div className="form-field full-col">
                  <label htmlFor="patient-msg">Message / Medical History (Optional)</label>
                  <textarea
                    id="patient-msg"
                    rows={2}
                    maxLength={1000}
                    placeholder="Any specific symptoms or current medications you want to mention..."
                    value={patientMessage}
                    onChange={(e) => setPatientMessage(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Step 1 Footer CTA */}
            <div className="modal-footer-cta">
              <div className="footer-price-summary">
                <span>Total Consultation Fee:</span>
                <strong>₹{selectedPlan.price}</strong>
                <small>({selectedPlan.shortName})</small>
              </div>
              <button type="submit" className="button button-accent proceed-btn">
                <span>Proceed to Payment</span>
                <Icon name="calendar" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Payment Provider */}
        {step === 2 && (
          <div className="modal-payment-view">
            <div className="payment-gateway-banner">
              <div className="gateway-logo">
                <span className="gateway-shield">✓</span>
                <div>
                  <h4>Razorpay checkout</h4>
                  <small>UPI, cards, netbanking and wallets. The slot is booked only after payment succeeds.</small>
                </div>
              </div>
              <span className="gateway-test-badge">RAZORPAY</span>
            </div>

            <div className="payment-summary-box">
              <div className="summary-row">
                <span>Patient:</span>
                <strong>{patientName} ({patientPhone})</strong>
              </div>
              <div className="summary-row">
                <span>Consultation Type:</span>
                <strong>{selectedPlan.type}</strong>
              </div>
              <div className="summary-row">
                <span>Appointment Date:</span>
                <strong>{bookingDate}</strong>
              </div>
              <div className="summary-row">
                <span>Selected Time Slot:</span>
                <strong className="highlight-slot">{selectedSlot}</strong>
              </div>
              <div className="summary-divider" />
              <div className="summary-row total-row">
                <span>Amount to Pay:</span>
                <span className="pay-amount">₹{selectedPlan.price}</span>
              </div>
            </div>

            <div className="modal-payment-actions">
              <button
                type="button"
                className="button button-outline"
                disabled={isProcessingPayment}
                onClick={() => setStep(1)}
              >
                ← Back & Change Slot
              </button>
              <button
                type="button"
                className="button button-accent pay-submit-btn"
                disabled={isProcessingPayment}
                onClick={handleCompletePayment}
              >
                {isProcessingPayment ? (
                  <span>Opening Razorpay...</span>
                ) : (
                  <span>Pay ₹{selectedPlan.price} with Razorpay</span>
                )}
              </button>
            </div>
            <p className="payment-security-note">
              Razorpay collects the fee. If you close checkout without paying, the slot is not booked.
            </p>
          </div>
        )}

        {/* STEP 3: Success & Admin WhatsApp Dispatch */}
        {step === 3 && confirmedBooking && (
          <div className="modal-success-view">
            <div className="success-icon-wrap">
              <span>✓</span>
            </div>
            <h3 className="success-title">Payment done. Slot booked.</h3>
            <p className="success-subtitle">
              Your paid appointment is saved and sent to the clinic admin panel.
            </p>

            <div className="booking-receipt-card">
              <div className="receipt-header">
                <div>
                  <small>BOOKING ID</small>
                  <strong>{confirmedBooking.id}</strong>
                </div>
                <span className="receipt-status-badge">PAYMENT DONE</span>
              </div>
              <div className="receipt-body">
                <div className="receipt-item">
                  <span>Patient:</span>
                  <strong>{confirmedBooking.name}</strong>
                </div>
                <div className="receipt-item">
                  <span>Phone:</span>
                  <strong>{confirmedBooking.phone}</strong>
                </div>
                <div className="receipt-item">
                  <span>Type:</span>
                  <strong>{confirmedBooking.consultationType}</strong>
                </div>
                <div className="receipt-item">
                  <span>Date & Slot:</span>
                  <strong className="text-green">{confirmedBooking.date} at {confirmedBooking.timeSlot}</strong>
                </div>
                <div className="receipt-item">
                  <span>Amount paid:</span>
                  <strong>₹{confirmedBooking.price}</strong>
                </div>
                <div className="receipt-item">
                  <span>Transaction ID:</span>
                  <small>{paymentResult?.transactionId || confirmedBooking.paymentId}</small>
                </div>
              </div>
            </div>

            <div className="whatsapp-dispatch-card">
              <div className="dispatch-icon">
                <WhatsAppIcon />
              </div>
              <div className="dispatch-text">
                <h4>Share booking via WhatsApp</h4>
                <p>{confirmedBooking.notification === 'accepted'
                  ? 'WhatsApp accepted the notification for delivery to the clinic.'
                  : 'Open WhatsApp and tap Send to share your booking receipt with the clinic.'}</p>
              </div>
            </div>

            <div className="success-actions">
              <a className="button" href={paymentResult.whatsappUrl} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Open WhatsApp</a>
              <a className="button button-secondary" href="/account">View my bookings</a>
              <button
                type="button"
                className="button button-secondary"
                onClick={handleReset}
              >
                Close & Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


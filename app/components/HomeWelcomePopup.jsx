'use client';

import { useEffect, useRef } from 'react';
import { consultations, whatsapp } from '../clinic';
import { Icon, WhatsAppIcon } from './UI';

const consultationIcons = ['calendar', 'phone', 'pin'];

export default function HomeWelcomePopup() {
  const dialog = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const element = dialog.current;
      if (!element || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      element.show();
    }, 1200);
    function closeOnEscape(event) {
      if (event.key === 'Escape' && !event.defaultPrevented && dialog.current?.open
        && !document.querySelector('dialog:modal, [aria-modal="true"]')) {
        dialog.current.close();
      }
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = fields.get('name').trim();
    if (!name) {
      const input = form.elements.namedItem('name');
      input.setCustomValidity('Please enter your name.');
      input.reportValidity();
      return;
    }

    const message = [
      'Hello City Vaidya Clinic, I would like to request a consultation.',
      `Name: ${name}`,
      `Mobile: ${fields.get('phone')}`,
      `Consultation: ${fields.get('method')}`,
    ].join('\n');
    dialog.current.close();
    form.reset();
    window.location.assign(whatsapp(message));
  }

  return (
    <dialog ref={dialog} className="welcome-popup" aria-labelledby="welcome-title" aria-describedby="welcome-intro">
      <header className="welcome-popup-header">
        <button type="button" className="welcome-popup-close" aria-label="Close consultation popup"
          onClick={() => dialog.current.close()}>×</button>
        <p>City Vaidya Clinic</p>
        <h2 id="welcome-title">Request a consultation</h2>
        <p id="welcome-intro">Choose how you’d like to speak with the clinic.</p>
      </header>
      <form className="welcome-popup-form" onSubmit={submit}>
        <fieldset>
          <legend>Consultation type</legend>
          <div className="welcome-popup-options">
            {consultations.map((method, index) => (
              <label key={method}>
                <input type="radio" name="method" value={method} defaultChecked={index === 0} required />
                <span><Icon name={consultationIcons[index]} />{method}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="welcome-popup-fields">
          <label>Your name
            <input name="name" autoComplete="name" required maxLength={80} placeholder="Full name"
              onInput={event => event.currentTarget.setCustomValidity('')} />
          </label>
          <label>Mobile number
            <input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national"
              required pattern="[0-9]{10}" maxLength={10} placeholder="10-digit mobile number" title="Enter a 10-digit mobile number" />
          </label>
        </div>
        <p className="welcome-popup-note">Review your details in WhatsApp, then tap Send to share them with the clinic.</p>
        <div className="welcome-popup-actions">
          <button type="submit" className="button"><WhatsAppIcon /> Continue to WhatsApp</button>
          <button type="button" className="button button-secondary" onClick={() => dialog.current.close()}>Skip for now</button>
        </div>
      </form>
    </dialog>
  );
}

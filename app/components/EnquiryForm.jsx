'use client';

import { useState } from 'react';
import { consultations, whatsapp } from '../clinic';
import { WhatsAppIcon } from './UI';

export default function EnquiryForm({ concern = '' }) {
  const [method, setMethod] = useState(consultations[0]);
  const [nameError, setNameError] = useState('');

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = fields.get('name').trim();
    if (!name) {
      setNameError('Please enter your name.');
      event.currentTarget.elements.namedItem('name').focus();
      return;
    }

    const lines = [
      'Hello City Vaidya Clinic, I would like to request a consultation.',
      'Name: ' + name,
      'Phone: ' + fields.get('phone'),
      'Consultation: ' + method,
      fields.get('problem').trim() && 'Concern: ' + fields.get('problem').trim(),
      fields.get('message').trim() && 'Message: ' + fields.get('message').trim(),
    ];
    window.location.assign(whatsapp(lines.filter(Boolean).join('\n')));
  }

  return <form className="form" onSubmit={submit}>
    <fieldset className="full">
      <legend>Consultation type</legend>
      <div className="method-list">{consultations.map((option) => <label key={option}>
        <input type="radio" name="method" value={option} checked={method === option} onChange={() => setMethod(option)} />
        <span>{option}</span>
      </label>)}</div>
    </fieldset>
    <label>Your name <input name="name" required maxLength={80} autoComplete="name" placeholder="Full name" aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? 'name-error' : undefined} onChange={() => setNameError('')} />{nameError && <span id="name-error" className="field-error">{nameError}</span>}</label>
    <label>Mobile number <input type="tel" name="phone" inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" maxLength={10} title="Enter a 10-digit mobile number" placeholder="10-digit mobile number" required /></label>
    <label className="full">Health concern <span className="optional">(optional)</span><input key={concern} name="problem" defaultValue={concern} maxLength={100} placeholder="What would you like to discuss?" /></label>
    <label className="full">Message <span className="optional">(optional)</span><textarea name="message" maxLength={500} rows={3} placeholder="Add a short note" /></label>
    <button className="button full" type="submit"><WhatsAppIcon /> Continue to WhatsApp</button>
    <small className="full form-hint">Review and send your request in WhatsApp. The clinic will confirm availability.</small>
  </form>;
}

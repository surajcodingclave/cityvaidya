'use client';

import { useEffect, useState } from 'react';
import { defaultPrices } from './booking-config';

export function useClinicPrices() {
  const [prices, setPrices] = useState(defaultPrices);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/prices', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(value => { if (value) setPrices(value); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return [prices, setPrices];
}

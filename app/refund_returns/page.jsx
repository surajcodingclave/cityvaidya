import { PageHero } from '../components/UI';
import { email } from '../clinic';

import { pageMeta } from '../lib/seo';

export const metadata = pageMeta({
  title: 'Refund and returns',
  description: 'Refund, exchange and return information for orders placed with City Vaidya Clinic.',
  path: '/refund_returns',
});

export default function Page() {
  return <><PageHero title="Refund and returns" desc="Information for orders placed with City Vaidya Clinic." path="/refund_returns" /><article className="section shell policy">
    <h2>30-day return window</h2><p>Contact the clinic within 30 days of purchase to request a full refund or exchange. Eligible items must be unused, in their original condition and packaging, with proof of purchase. Some health and personal care items are excluded.</p>
    <h2>Refunds and sale items</h2><p>After inspecting the return, the clinic will email you with its decision. Approved refunds are issued to the original payment method. Sale items are excluded from refunds.</p>
    <h2>Exchanges</h2><p>The clinic replaces defective or damaged items. Email the clinic with your order details to request a replacement of the same item.</p>
    <h2>Return shipping</h2><p>Get the return address from the clinic before posting an item. Customers cover return shipping. Shipping costs are non-refundable.</p>
    <h2>Contact the clinic</h2><p>For refunds, exchanges or return instructions, email <a href={`mailto:${email}`}>{email}</a>.</p>
    <p>This page is the clinic website returns policy.</p>
  </article></>;
}

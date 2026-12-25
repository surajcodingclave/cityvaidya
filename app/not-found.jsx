import Link from 'next/link';
import { PageHero } from './components/UI';

export const metadata = { title: 'Page not found', robots: { index: false, follow: false } };

export default function NotFound() {
  return <><PageHero title="Page not found" desc="We couldn’t find the page you requested." /><section className="section shell"><Link className="button" href="/">Back to home</Link></section></>;
}

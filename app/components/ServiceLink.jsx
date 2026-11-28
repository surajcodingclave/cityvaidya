'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ServiceLink({ href, children, ...props }) {
  const router = useRouter();
  function prefetch() {
    if (process.env.NODE_ENV === 'production') router.prefetch(href);
  }

  return <Link {...props} href={href} prefetch={false} onMouseEnter={prefetch} onFocus={prefetch}>
    {children}
  </Link>;
}

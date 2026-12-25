import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://www.google-analytics.com https://www.googletagmanager.com https://razorpay.com https://cdn.razorpay.com",
  "frame-src https://www.google.com https://maps.google.com https://www.googletagmanager.com https://api.razorpay.com https://checkout.razorpay.com",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://checkout.razorpay.com https://cdn.razorpay.com",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://api.razorpay.com https://lumberjack.razorpay.com https://checkout.razorpay.com",
].join('; ');

const wordpressRedirects = [
  ['/about', '/about-us'],
  ['/about-us/', '/about-us'],
  ['/gallery/', '/gallery'],
  ['/shop/', '/shop'],
  ['/privacy-policy/', '/privacy-policy'],
  ['/refund_returns/', '/refund_returns'],
  ['/phone-consultation', '/'],
  ['/phone-consultation/', '/'],
  ['/product/hair-rejuvenating-kit-for-men-and-women', '/product/hair-rejuvenating-kit-for-men-and-women'],
  ['/product/hair-rejuvenating-kit-for-men-and-women/', '/product/hair-rejuvenating-kit-for-men-and-women'],
  ['/product/immunity-booster-kit-protect-your-body-from-infections', '/product/immunity-booster-kit-protect-your-body-from-infections'],
  ['/product/immunity-booster-kit-protect-your-body-from-infections/', '/product/immunity-booster-kit-protect-your-body-from-infections'],
  ['/product/insomnia-kit-sleep-management', '/product/insomnia-kit-sleep-management'],
  ['/product/insomnia-kit-sleep-management/', '/product/insomnia-kit-sleep-management'],
  ['/product/medohar-kit-obesity-killer', '/product/medohar-kit-obesity-killer'],
  ['/product/medohar-kit-obesity-killer/', '/product/medohar-kit-obesity-killer'],
  ['/product/purush-shakti-vandhak-kit-male-potency-booster', '/product/purush-shakti-vandhak-kit-male-potency-booster'],
  ['/product/purush-shakti-vandhak-kit-male-potency-booster/', '/product/purush-shakti-vandhak-kit-male-potency-booster'],
];

export default function config(phase) {
  return {
    images: { remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/*/image/upload/**' }] },
    experimental: { serverActions: { bodySizeLimit: '4300kb' } },
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    poweredByHeader: false,
    devIndicators: false,
    reactStrictMode: true,
    async redirects() {
      return wordpressRedirects
        .filter(([source, destination]) => source !== destination)
        .map(([source, destination]) => ({ source, destination, permanent: true }));
    },
    async headers() {
      return [{
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      }];
    },
  };
}

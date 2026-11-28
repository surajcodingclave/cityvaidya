# City Vaidya Clinic

Next.js website for City Vaidya Clinic in Kanpur, with MongoDB appointments, consultation prices, gallery photos, and services.

## Local setup

Use Node.js 24 and a running MongoDB instance. Copy .env.example to .env.local. Set MONGODB_URI, choose a random CLINIC_ADMIN_PASSWORD of at least 16 characters, and set CLINIC_ADMIN_SECURE_COOKIE=false for local HTTP. Enable the simulated checkout with PAYMENT_MODE=mock. Keep the admin cookie secure for HTTPS deployments.

```bash
npm ci
npm run build
npm start
```

Open http://localhost:3000 and visit /admin to sign in. Use npm run dev when editing the site.

## Admin and booking

- Update audio, video and OPD charges, review total bookings and receipts, and manage gallery photos.
- Add a service with a description and photo or replace an existing service photo. New gallery and service photos are converted to WebP and uploaded to Cloudinary. MongoDB stores the URL and Cloudinary public ID. Images already in MongoDB continue to work. Accepted source formats are JPEG, PNG, WebP and AVIF up to 4 MB.
- Appointments use Kanpur time and shared 30-minute slots. The database accepts at most one booking per slot. The test checkout uses server-side prices, saves a test receipt and collects no money.

## Cloudinary uploads

Set CLOUDINARY_URL in .env.local to the API environment variable from the Cloudinary console. Restart Next.js after updating it. Keep the API secret on the server.

## WhatsApp notifications

After a successful test checkout, the browser opens WhatsApp with the booking details filled in. The receipt also has an **Open WhatsApp** link. The visitor taps **Send** in WhatsApp.

To enable automatic clinic notifications, configure the WhatsApp settings in .env.local using your Business sender and the clinic's recipient number. Use an approved positional template that clearly labels the notification as a test booking. Provide seven body placeholders in this order: booking reference, name, mobile, consultation type, date, IST slot, and test total. The admin dashboard records whether Meta accepted the message, the attempt failed, or manual sharing is available. Acceptance is the API response, and delivery is reported by WhatsApp separately.

Payment, administrator, and WhatsApp credentials belong in server-side environment settings.

## Deploy on Vercel

Import the project as Next.js. Add production variables in the project dashboard before deployment. Use a hosted MongoDB URI with a database user that has access to the application database, and allow networking from the hosting environment. Set CLINIC_ADMIN_SECURE_COOKIE=true and use a unique admin password of at least 16 characters. Add CLOUDINARY_URL from the intended Cloudinary environment. Keep PAYMENT_MODE=disabled on the public site unless you intentionally want to accept test bookings. Use an isolated database and PAYMENT_MODE=mock for preview tests.

The secure admin cookie requires HTTPS. Local data, credentials, logs, and build output stay out of deployment uploads. After the first preview deploy, open the home page, sign in at /admin, and confirm the hosted database and image upload work.

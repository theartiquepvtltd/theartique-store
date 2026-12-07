# theartique-store

A Next.js App Router storefront for IT services. Checkout records an order for
follow-up; it does not collect payment.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `AUTH_SECRET` to a unique random
   secret and `NEXT_PUBLIC_SITE_URL` to the canonical site origin. Keep `.env`
   private. Add a Resend API key and a verified `RESEND_FROM_EMAIL` sender to
   enable inquiry and order notifications. `NOTIFY_EMAIL` defaults to the
   support email in `lib/site-config.ts`.
3. Run `npm run db:setup` to create the SQLite database, generate the Prisma
   client, and load the five example services.
4. Start the app with `npm run dev`.

The SQLite database is `prisma/dev.db`. To apply later schema
changes, run `npm run db:migrate`; to refresh the service catalog, run
`npm run db:seed`.

## Included flows

- Credentials sign-in and registration with bcrypt password hashes.
- Password reset links use one-hour tokens stored only as hashes; until reset
  email delivery is enabled, generated links are written to server logs.
- Login, registration, contact, and recovery actions have per-IP in-memory
  throttling. Use a shared rate-limit store before deploying multiple instances.
- Registration creates a private cart for the new user.
- Service listings and details use Next.js Cache Components with an hourly
  cache lifetime.
- Cart changes and order creation are protected server actions.
- Server action payloads are validated with Zod before database writes.
- Checkout stores a pending-payment order and snapshotted order items, then
  clears the cart. No payment gateway is configured.
- Inquiry and order notifications are sent through Resend when configured.
  Notification failures are logged and do not undo a saved inquiry or order.

SQLite does not enforce Prisma enum fields, so category, delivery, billing,
and order-status values are stored as strings and represented by TypeScript
literal unions in `lib/domain.ts`.

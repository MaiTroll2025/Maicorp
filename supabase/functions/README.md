# PayPal Edge Functions

Three Deno functions live under `supabase/functions/`:

- `paypal-create` — server-authoritative PayPal order creation (uses the amount stored in `public.orders`)
- `paypal-capture` — captures an approved order, marks `orders.status='PAID'`
- `paypal-webhook` — async webhook receiver for refunds / reversals / disputes; idempotent

## Deploy

```bash
supabase functions deploy paypal-create --no-verify-jwt
supabase functions deploy paypal-capture --no-verify-jwt
supabase functions deploy paypal-webhook --no-verify-jwt
```

## Required secrets (set with `supabase secrets set`)

```
PAYPAL_CLIENT_ID=your-live-paypal-client-id
PAYPAL_CLIENT_SECRET=your-live-paypal-client-secret
PAYPAL_WEBHOOK_ID=   # required; obtain from the PayPal live dashboard after registering the webhook URL
```

## Configure the webhook URL in PayPal

Webhook URL:

```
https://jkavykrzaygeiwjjmlma.supabase.co/functions/v1/paypal-webhook
```

Events to subscribe to:

- `CHECKOUT.ORDER.APPROVED`
- `CHECKOUT.ORDER.COMPLETED`
- `PAYMENT.CAPTURE.COMPLETED`
- `PAYMENT.CAPTURE.REFUNDED`
- `PAYMENT.CAPTURE.REVERSED`
- `PAYMENT.CAPTURE.DENIED`

## Frontend env (already set in `.env` / `.env.local`)

```
VITE_PAYPAL_CLIENT_ID=your-live-paypal-client-id
```

The browser only sees the client_id. The secret never leaves the edge function.

## Order-created SMS alerts

`send-order-alert` sends an SMS to the configured MAI Corp phone when an authenticated customer creates an order. It verifies order ownership and records send state to prevent duplicate alerts. Failed sends can be retried by invoking the function again for the same order.

Configure these Supabase Edge Function secrets from the Twilio Console. `.env.example` documents the names only; set actual values in Supabase and do not put them in frontend code or source control:

```
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_FROM_NUMBER=+1...
ORDER_ALERT_PHONE=+1...
```

For Twilio trial accounts, verify the destination phone number first and use the Twilio-provided SMS-capable sender. Apply `supabase/migrations/101_order_sms_alerts.sql`, set the secrets, then deploy:

```bash
supabase functions deploy send-order-alert
```

Order creation invokes this function from both the cart checkout and product “buy now” flow. An SMS failure is logged and does not prevent the customer from continuing to checkout.
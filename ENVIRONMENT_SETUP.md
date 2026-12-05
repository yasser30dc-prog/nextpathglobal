# Environment Setup for Next Path Global Website

## Required Environment Variables

To enable email functionality for the appointment booking system, you need to configure the Resend API.

### Steps to Configure:

1. **Get a Resend API Key:**
   - Visit [https://resend.com](https://resend.com)
   - Sign up for a free account
   - Navigate to API Keys section
   - Create a new API key

2. **Create `.env.local` file:**
   - In the root directory of the project, create a file named `.env.local`
   - Add the following line:
   ```
   RESEND_API_KEY=re_your_actual_api_key_here
   ```
   - Replace `re_your_actual_api_key_here` with your actual Resend API key

3. **Restart the development server:**
   ```bash
   npm run dev
   ```

## Verifying the Setup

After setting up the environment variables:
1. Navigate to `/book-appointment` on your website
2. Fill out the appointment form
3. Submit the form
4. You should receive a confirmation email if everything is configured correctly

## Troubleshooting

If you see the error "Email service is not configured":
- Make sure `.env.local` exists in the root directory
- Verify that `RESEND_API_KEY` is spelled correctly
- Ensure there are no extra spaces in the `.env.local` file
- Restart your development server after making changes

## Note

The `.env.local` file is gitignored and should never be committed to version control for security reasons.

---

## Stripe Payments & Invoicing Configuration

Add the following variables to `.env.local` (for local development) and to **Vercel → Project Settings → Environment Variables** (for production):

```bash
# Stripe Secret Key (use sk_test_... for Sandbox / Test Mode, sk_live_... for Live Mode)
STRIPE_SECRET_KEY=sk_test_your_key_here

# Stripe Publishable Key (pk_test_... or pk_live_...)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here

# Stripe Webhook Signing Secret (from Stripe Dashboard -> Developers -> Webhooks, or `stripe listen`)
STRIPE_WEBHOOK_SECRET=whsec_your_signing_secret_here

# Public site URL used for Checkout success/cancel redirects
NEXT_PUBLIC_SITE_URL=https://nextpathglobal.my
```

### Stripe Webhook Endpoint Setup
1. In your **Stripe Dashboard → Developers → Webhooks**, add an endpoint pointing to:
   `https://nextpathglobal.my/api/stripe/webhook`
2. Subscribe to these events:
   - `checkout.session.completed`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `charge.refunded`
3. Copy the signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET` in Vercel and `.env.local`.
4. (Recommended) In **Stripe Dashboard → Settings → Branding**, upload the NextPath Global logo and brand color so all Checkout pages and Hosted Invoices reflect your branding.
5. (Recommended) In **Stripe Dashboard → Settings → Payments → Payment methods**, ensure **Link**, **Cards**, **FPX**, **GrabPay**, **Apple Pay**, and **Google Pay** are enabled, and enable **Adaptive Pricing** under **Currencies** for international clients.

---

## PayPal Checkout (Orders v2) Configuration

Add the following variables to `.env.local` and **Vercel → Project Settings → Environment Variables**:

```bash
# PayPal REST API Credentials from https://developer.paypal.com/dashboard/applications
PAYPAL_CLIENT_ID=your_paypal_client_id_here
PAYPAL_CLIENT_SECRET=your_paypal_client_secret_here

# Set to "sandbox" for testing or "live" for real production payments
PAYPAL_ENV=sandbox
```

### PayPal Setup Steps
1. Open [https://developer.paypal.com/dashboard/applications](https://developer.paypal.com/dashboard/applications) and sign in with your PayPal Business account.
2. Under **Sandbox** (for testing) or **Live** (for production), click **Create App** → name it `NextPath Global Website` → select **Merchant**.
3. Copy the **Client ID** into `PAYPAL_CLIENT_ID` and the **Secret** into `PAYPAL_CLIENT_SECRET` in Vercel (mark Secret as Sensitive) and `.env.local`.
4. Set `PAYPAL_ENV=sandbox` while testing, and switch to `PAYPAL_ENV=live` with your Live Client ID & Secret when ready for real payments.
5. Note on currency: PayPal supports `MYR` for Malaysia-registered PayPal accounts; international buyers with non-Malaysian PayPal accounts should switch the portal currency toggle to **USD ($)**.

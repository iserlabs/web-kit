# guesty-booking

Charge the card at booking, with Guesty's instant-charge. One tested flow for every
Guesty booking site, so a fake or declined card never ends up as a confirmed booking.

Two entries:

| Import | What it is | Runs in |
| --- | --- | --- |
| `@iserlabs/web-kit/guesty-booking` | The core: reading Guesty's answers, the two money calls, the error mapping, the payment lock, the card-field payload. No Next.js, no `process.env`, no React. | Node, Next route handlers, Cloudflare functions |
| `@iserlabs/web-kit/guesty-booking/react` | `GuestyCardFields` (Guesty's hosted card iframe) and `runBankCheck` (the 3DS helper). | Browser |

## How a charge works

1. The browser tokenizes the card inside Guesty's own iframe (`GuestyCardFields`). The card
   number never touches the page's code or our server. The submit uses `verify_no_3ds` with the
   stay's amount and currency, and never `skip3DS`.
2. The server calls `chargeAndReserve`: `POST /reservations/quotes/{quoteId}/instant-charge`
   with `ratePlanId`, `initialPaymentMethodId`, `reuse: true` and the guest. Guesty takes the money
   first. A charge that fails creates no booking.
3. `interpretCharge` reads the answer into one of five outcomes: `confirmed`, `pending_auth`,
   `paid_unconfirmed`, `failed`, `unknown`. Only `confirmed` means booked.
4. A frictionless card is one call, no verify call. When the bank wants its extra check the answer is
   `pending_auth` with a `challenge`. The browser runs it with `runBankCheck`, then the server calls
   `finishBankCheck` (`POST /reservations/{id}/verify-payment`), read by `interpretVerify`.

## What an error means (`classifyChargeError`)

| Guesty answered | Verdict | Tell the guest |
| --- | --- | --- |
| 404 (a made-up or unchargeable card: "NOT_FOUND: Error processing request, reservation was not created") | `refused`, `declined` | Card not accepted, nothing booked, nothing taken |
| 404 whose detail names the quote, or 410 | `refused`, `quote_expired` | The price is no longer held |
| 400, 402 | `refused`, `declined` | Card not accepted |
| 401, 403, 429, or the call was never sent (no token) | `not_processed` | Busy, try again (safe to retry) |
| 409, 422, 5xx, a timeout, a dropped connection | `unclear` | Nothing about money. Read the booking back, never say "declined" |

## Time budgets

| Step | Budget | On timeout |
| --- | --- | --- |
| Token getter | 10 s (`TOKEN_MINT_TIMEOUT_MS`) | Not sent, safe to retry |
| Money call | 30 s (`MONEY_CALL_TIMEOUT_MS`) | Unclear, never declined |
| Read-back | 12 s (`READ_BACK_TIMEOUT_MS`), applied by the caller | Treat as unclear |

## What it never does

- It never logs. Card data, tokens, payment method ids and 3DS results are not written anywhere.
  Guesty's error detail is cut to 200 characters and any run of six or more digits is masked.
- It never reads the environment. The site hands everything in.
- It does not store bookings, send email or report errors. Those stay in the site.

## The two proofs (Columbus Hotel, 2026-12-21)

1. A made-up card: Guesty answered 404, the site showed "Your card was not accepted. No booking was
   made and no money was taken." (HTTP 402 to the browser), and no reservation existed.
2. One real card was charged for a stay and then refunded: one `instant-charge` call, a confirmed
   reservation with its confirmation code, and the money read back from Guesty.

## Wiring a site

Server (a route handler, a Cloudflare function, anything with `fetch`):

```ts
import {
  chargeAndReserve,
  classifyChargeError,
  claimPaymentLock,
  releasePaymentLock,
} from "@iserlabs/web-kit/guesty-booking";

const guesty = {
  baseUrl: "https://booking.guesty.com/api", // the site passes it, the kit never reads env
  getToken: () => getMyCachedBearerToken(), // token caching and its rate limits stay in the site
};

if (!(await claimPaymentLock(attemptId, 120, myStore))) return busy(); // double-press guard
try {
  const outcome = await chargeAndReserve(guesty, { quoteId, ratePlanId, paymentMethodId, guest });
  // outcome.kind: confirmed | pending_auth (outcome.challenge) | failed | paid_unconfirmed | unknown
} catch (error) {
  const verdict = classifyChargeError(error);
  // refused -> decline or expired price, not_processed -> retry, unclear -> read back, alert a person
} finally {
  await releasePaymentLock(attemptId, myStore);
}
```

`myStore` is anything with `setIfAbsent(key, value, ttlSeconds)` and `delete(key)` (an Upstash
or KV wrapper). Leave it out and the lock holds within one server instance only.

Browser (React):

```tsx
import { GuestyCardFields } from "@iserlabs/web-kit/guesty-booking/react";

<GuestyCardFields
  providerId={providerId}
  onValidityChange={setValid}
  onReady={(tokenize, runCheck) => { /* tokenize({ listingId, quoteId, amount, currency, guest }) */ }}
  onUnavailable={showFallback}
  onError={(error, context) => reportToMySentry(error, context)}
  styles={myBrandTokens}
/>
```

Content Security Policy must allow `https://pay.guesty.com` (`TOKENIZATION_ORIGIN`). Load the
SDK only from Guesty (`TOKENIZATION_SDK_URL`); it cannot be bundled or self-hosted.

## Left in each site

The token cache and mint limits, the booking record (attempt store), rate limiting, the
confirmation email, the read-back of the money in the reservation (`READ_BACK_TIMEOUT_MS` is the budget
to use), and the guest-facing wording for each verdict.

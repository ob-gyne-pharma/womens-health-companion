# Anonymous aggregate measurement

What is counted, in total only, grouped by day + source + language:
app opens, share-button clicks, installs. Nothing else.

Never collected: identifiers, accounts, cookies, IP addresses (not stored),
health content, guides/topics read, routes, free text, per-person records.
The browser sends one same-origin `POST /api/count` with `{e, src, lang}`
from fixed allowlists (`avenues|clinic|share|web`, `ar|en`,
`open|share|install`). Do Not Track / Global Privacy Control are respected.
Disclosed on the privacy page in English and Arabic.

Event link/QR: `https://public.ob-gyn-pharma.com/ar-home.html?src=avenues`
so Avenues opens are separable from clinic/share/web totals.

## One-time Cloudflare setup (Ahmed, ~5 minutes)

Until this is done the site works normally and counts are simply not stored.

1. Cloudflare dashboard → Workers & Pages → `womens-health-companion` →
   Settings → Bindings → Add → KV namespace. Create a namespace
   (e.g. `wf-counts`) and bind it with variable name exactly `COUNTS`.
2. Settings → Variables and Secrets → add secret `COUNT_READ_KEY` with a
   long random value only Ahmed keeps.
3. Redeploy (retry the latest production deployment, or merge any change).
4. Read totals:
   `curl -H "Authorization: Bearer <COUNT_READ_KEY>" https://public.ob-gyn-pharma.com/api/counts`
   Keys look like `2026-12-24|avenues|ar|open`.

## Honest limits

- KV increments are not atomic; under heavy simultaneous traffic a small
  number of counts can be lost. Treat totals as a close floor, not exact.
- "Opens" counts page loads (once per load), not unique women. There is
  deliberately no way to tell people apart.
- Installs count only where the browser fires `appinstalled`
  (mainly Android/Chrome); iPhone installs are not observable this way.
- Anyone who knows the endpoint could inflate totals with fake posts;
  allowlists limit shape, not volume. Fine for a small supervised event,
  not an audited metric.


## Anonymous feedback

The in-app feedback form posts to same-origin `POST /api/feedback` with
category, message (max 1000 chars), language and optional page name only.
No account, email or identifier. Stored under `feedback|` keys in the same
`COUNTS` KV for 180 days, with honeypot, minimum-fill-time and global rate
caps (10/minute, 200/day). Read newest 100 with the same key as counts:

`curl -H "Authorization: Bearer <COUNT_READ_KEY>" https://public.ob-gyn-pharma.com/api/feedback`

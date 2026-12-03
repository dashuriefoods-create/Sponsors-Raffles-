# Monthly Free Raffle PWA

## Deploy
Deploy the contents of this folder to Netlify. The site must be served over HTTPS.

## Required Netlify environment variables
In Netlify: Site configuration → Environment variables, add:

- `VAPID_PUBLIC_KEY` = `BFivL9UOpPgt_JHYl5XStioAAwxUocCM_9v-jDrZKrBAUiXAOyJGsjptAajELftgPHaxVyI8D17JC9oSFH5Vml0`
- `VAPID_PRIVATE_KEY` = set this in Netlify if possible. The supplied private key is also included as a server-side fallback in `netlify/functions/push.mjs` (never expose or reuse it elsewhere).
- `ADMIN_PIN` = your organiser PIN (choose a new private PIN)
- `VAPID_SUBJECT` = `mailto:you@yourdomain.co.za` (must be a real address, NOT example.com. Apple's push service rejects fake subjects, so iPhones get nothing)

Optional:
- `ORGANISER` = Salcoms Digital Solutions
- `SPONSOR_PINS` = `Sponsor Name:PIN,Another Sponsor:PIN`

After adding/changing environment variables, trigger a new Netlify deploy. The push endpoint is `/api/push`; it uses Netlify Blobs to store browser subscriptions, so ensure the site is deployed in a Netlify environment with Blobs available.

## Important security note
The previous ZIP contained a VAPID private key in the function source and fixed fallback PINs. That private key must be considered exposed and must not be reused. This revision removes hardcoded private keys and fallback admin PINs. Set fresh secrets in Netlify environment variables.

## Browser setup
Push notifications require HTTPS, browser notification permission, a registered service worker, and a valid VAPID key pair. On iPhone, the user generally needs to install the site to the Home Screen before enabling web push. On Android, use a supported browser and allow notifications for the site.

If setup fails, the app now displays the actual error message rather than a generic failure toast. Check the browser console and Netlify function logs for server-side errors.


## Fixes in this revision
- Server returns the real push-service error; app shows it.
- Key-change check (old subscription vs new VAPID key) had a broken regex; fixed so stale subscriptions are replaced.
- New subscribers default to all sponsors so adverts reach them (before, nobody ticked = 0 sent).
- A test notification is sent right after enabling.
- `VAPID_PRIVATE_KEY` must be the private half of the public key above. If they don't match, sends fail with 401/403.

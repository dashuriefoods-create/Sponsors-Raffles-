# Free Raffle PWA (Springbok edition)

Deploy with **Netlify Git or CLI deploy** (drag-and-drop does not build functions).

## Netlify environment variables
| Name | Value |
|---|---|
| ADMIN_PIN | optional override; default 700506 is set in netlify/functions/push.mjs |
| ORGANISER | Salcoms Digital Solutions |
| SPONSOR_PINS | Nandos:4821,Checkers:7730  (name:pin, comma separated) |

VAPID keys are set at the top of netlify/functions/push.mjs (no env vars needed). Keep the private key secret. If you change keys, subscribers must re-enable notifications.

## Shared data
Entries, coupons and chat are stored in Firestore. Firebase config (project stayco-38f76) is set in FB_CONFIG in index.html. Make sure Firestore is created and rules allow the raffle collections.

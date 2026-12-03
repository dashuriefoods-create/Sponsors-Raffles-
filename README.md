# Free Raffle PWA (Springbok edition)

Deploy with **Netlify Git or CLI deploy** (drag-and-drop does not build functions).

## Netlify environment variables
| Name | Value |
|---|---|
| VAPID_PUBLIC | BHc52cw95Nuh6jrN-5jiRhEvndT-kaNT1vW1shbya24smk35HZPBXnv1wcjx7xTvOEzAlwN1YNDjSe_6vzTDDQk |
| VAPID_PRIVATE | PQfaK9bLlCTqh76xQ0XpFdZ6lqmXVXN1nSJd-YemS7M |
| VAPID_SUBJECT | mailto:you@yourdomain.co.za |
| ADMIN_PIN | your organiser PIN (also set ADMIN_PIN in index.html) |
| ORGANISER | Salcoms Digital Solutions |
| SPONSOR_PINS | Nandos:4821,Checkers:7730  (name:pin, comma separated) |

Keep VAPID_PRIVATE secret. Generate new keys any time; subscribers must then re-enable notifications.

## Shared data
Entries, coupons and chat are stored in Firestore. Paste your Firebase web config into FB_CONFIG in index.html, otherwise everything stays on one device (demo mode).

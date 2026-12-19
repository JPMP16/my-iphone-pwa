# my-iphone-pwa

## Salita ng Araw web push

The PWA can subscribe a device to personalized **Salita ng Araw** notifications. The sender chooses randomly from the words at the current profile's lowest card level, includes the word and its Tagalog description, and opens that flashcard when the notification is clicked.

### Required services

- A Vercel Redis integration powered by Upstash. Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in the Vercel project environment.
- A VAPID key pair generated locally with the `web-push` package. Set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` in Vercel. The private key must never be committed or exposed in the browser.
- A strong random `CRON_SECRET` in Vercel. It protects the scheduled sender endpoint.

The Redis store contains the push endpoint, subscription keys, selected frequency, profile identifier, and the word/level data needed for personalization. It does not contain VAPID private keys.

### Deployment

`vercel.json` builds the static files into `dist` and schedules `/api/notifications/send` daily at `12:00 UTC` (midday UTC). Each subscription has its own frequency: daily, every two days, every seven days, or disabled. Vercel plan requirements for Cron and Redis should be confirmed in the project dashboard.

On iOS 16.4 or later, add the PWA to the Home Screen before enabling notifications. Push support and permission are controlled by the device and browser.

### Debugging notifications

Check **Vercel → Functions → `/api/notifications/send`** for `word-of-day-send-started` and `word-of-day-send-completed` logs. The logs contain subscription/due counts and safe error names/status codes, not credentials or subscription endpoints. `GET /api/notifications?action=config` also returns boolean configuration checks for Redis, VAPID, and cron.

Common causes are missing `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` (a `REDIS_URL` alone is not sufficient), incomplete VAPID settings, a missing `CRON_SECRET`, a disabled frequency, or testing a preview rather than the production deployment. A `MODULE_NOT_FOUND` log code means the function could not load a backend dependency; confirm the locked dependencies are included and redeploy.

### Local checks

```sh
npm ci
npm test
npm run check
npm run build
```

## Online Tagalog speech and offline audio

The app checks its on-device audio cache first. While online, missing word and example clips are requested from `/api/speech` and successful MP3 responses are saved in Cache Storage for later offline playback. If a clip is not saved, the device is offline, or the request fails, the app uses the browser's `speechSynthesis` voice at a learner-friendly rate. Saved audio remains available when the service worker updates.

To enable the generated Filipino voice, create an Azure AI Speech resource and configure these environment variables in Vercel:

- `AZURE_SPEECH_KEY`: the Speech resource key; keep it server-only.
- `AZURE_SPEECH_REGION`: the Speech resource region, such as `eastus`.
- `AZURE_SPEECH_VOICE`: optional; defaults to `fil-PH-AngeloNeural`.

The endpoint uses the Filipino neural voice and returns MP3 audio. Without these settings it returns a safe configuration error and the app continues to use the device voice. Do not commit the key or expose it in browser code. The browser's `speechSynthesis` API cannot create a missing Tagalog voice by itself.

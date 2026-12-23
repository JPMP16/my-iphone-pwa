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

## Bundled Tagalog speech and offline audio

The repository includes 600 MP3 files: 300 word clips in `audio/words` and 300 example clips in `audio/examples`. `audio-manifest.js` lists every file for offline precaching. Playback uses the bundled clip first, then the device audio cache, then `/api/speech` if a clip is unavailable, and finally the browser's `speechSynthesis` voice. The service worker precaches the complete audio bundle so it remains available offline even after the browser cache is cleared.

To regenerate the clips, run `npm run generate:speech`. Set either `SPEECH_API_URL` to an existing speech endpoint or `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` for direct Azure generation; `AZURE_SPEECH_VOICE` is optional and defaults to `fil-PH-AngeloNeural`. The script skips existing nonempty files, retries failures, and writes `audio-manifest.js` after all 600 clips succeed. Commit the generated MP3 files and manifest, but never commit credentials.

The optional `/api/speech` fallback uses the Filipino neural voice and returns MP3 audio. To configure it in Vercel, set `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, and optionally `AZURE_SPEECH_VOICE`. Without these settings it returns a safe configuration error and the app continues to use bundled audio or the device voice. Do not expose the key in browser code.

## Offline dictionary

The **Diksyunaryo** section bundles 1,029 base entries and mappings for all 1,109 clickable forms in the app, including grammar and definition text. Search works offline before any network request. Results show the Tagalog definition first; **Isalin sa Ingles** toggles the English headword meaning, and **Ipakita ang Kahulugan** returns to the Tagalog definition. Missing Tagalog definitions use synonym or grammar fallback where available and remain blank otherwise. The back button restores the previous section, including its scroll, filters, open lessons, collection state, and current quiz question.

The generated data and its sources are documented in [DICTIONARY_DATA_SOURCES.md](DICTIONARY_DATA_SOURCES.md). Regenerate it with `node scripts/generate-dictionary-data.js /path/tgl_dictionary.json /path/tagalog-words.csv`.

## Balarila and card reports

The section switcher is a single dropdown instead of a row of tabs. The **Balarila** section contains 50 offline lesson panels covering sentence order, markers, pronouns, questions, negation, aspects, verb focus and affixes, particles, existence, nouns and plurals, adjectives and comparison, requests, connectors, adverbs, demonstratives, clause types, reported speech, nominalization, relative clauses, word formation, pronunciation, numbers and dates, politeness, obligation, ability, and suggestions. Lessons are ordered by level and related topic, labeled **Batayan**, **Katamtaman**, or **Mabigat**, and can be filtered by level. They use original Tagalog explanations, examples, and text diagrams. `grammar.js` also lists the literature used to choose the topics. Words in grammar explanations, examples, and diagrams open dictionary search, as do collection word titles and definitions. The flashcard learned counter and button have been removed; **Koleksyon** now shows quiz-level progress, and both flashcard faces use the word's collection-level border color.

The **Mga Ulat** section keeps card reports on the current device in `localStorage` under `tagalog-kard-reports-v1`. Use **Iulat ang Kard** on a flashcard or collection word page to choose whether the image or description needs attention and add an optional note. Saving a report with **Itabi at Buksan ang GitHub** creates a pre-filled new-issue page for `JPMP16/my-iphone-pwa` on GitHub; the issue is not created until you submit that GitHub form. The local copy remains available even if the new tab is blocked or you do not finish the GitHub form. Reports contain card metadata and the note, not credentials or subscription data.

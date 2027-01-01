# OpenInvest Guide — mobile beta 0.3

**Public beta:** https://openinvest-guide.plumpdandelion1024.chatgpt.site

Install through Chrome → menu → Install app / Add to Home Screen. The mobile app is an original responsive PWA, not a Play Store APK. Production is hosted by ChatGPT Sites; this folder mirrors the authored application logic and assets, not the platform's infrastructure or deployment secrets.

## Architecture
- React + Vinext mobile UI, five tabs, saved news/preferences in local storage.
- GET /api/briefing retrieves the scheduled official-source JSON from this repository; falls back to a dated snapshot. Prices for virtual trading are explicitly synthetic.
- Optional ChatGPT identity for account activation, D1 database (Drizzle migration). Email stored after consent; public posts use pseudonyms. Read-only news and market reference observations do not require authentication.
- Account route validates trades server-side, uses a version check for concurrent writes, and supports full account deletion. Community discussion supports posting, topic filters, rate limits and reports; no fabricated users.
- The PWA caches static assets only and displays an offline page when navigation fails.
- This is beta; authenticated portfolio and discussion workflows require real-device/account testing, comprehensive moderation, fuller privacy documents, broader translated financial briefs, licensed/permissioned market quote sources, and Android distribution testing.

For self-hosting, use a compatible full-stack Cloudflare/Vinext setup, bind a D1 database as DB, apply the included migration, and replace the hosting-provided authentication with a trusted identity provider. The deployed Site uses platform-controlled authentication; do not emulate trusted headers from the public Internet. This mirror is not a standalone production installer.

## Google Play roadmap

Validate the PWA with real users; prepare a signed Android App Bundle (TWA or native shell, with domain verification); implement independently accessible account deletion, privacy policy and robust moderation; complete financial features and Data Safety declarations; conduct closed testing under applicable Play Console rules; submit for review. No store approval is assumed.

See the root project for source feed collection, tests, and source documentation.

# OpenInvest Guide — mobile beta 0.9

**Public beta:** https://openinvest-guide.plumpdandelion1024.chatgpt.site

Install through Chrome → menu → Install app / Add to Home Screen. The mobile app is an original responsive PWA, not a Play Store APK. Production is hosted by ChatGPT Sites; this folder mirrors the authored application logic and assets, not the platform's infrastructure or deployment secrets.

## Architecture
- React + Vinext mobile UI, five tabs, saved news/preferences in local storage.
- GET /api/briefing retrieves the scheduled official-source JSON from this repository; falls back to a dated snapshot. Prices for virtual trading are explicitly synthetic.
- Independent email/password registration for the demo account, using PBKDF2-HMAC-SHA256 with a unique salt, 600,000 iterations, rate limits, secure HTTP-only session cookies and hashed session tokens in D1. No ChatGPT login is required. Confirmation emails and password recovery are not implemented yet; use a unique test password. Email stored after consent; public posts use pseudonyms. Read-only news and market reference observations do not require authentication.
- Account route validates trades server-side, uses a version check for concurrent writes, and supports full account deletion. Community discussion supports posting, topic filters, rate limits and reports; no fabricated users.
- The PWA caches static assets only and displays an offline page when navigation fails.
- This is beta; authenticated portfolio and discussion workflows require real-device/account testing, comprehensive moderation, fuller privacy documents, broader translated financial briefs, licensed/permissioned market quote sources, and Android distribution testing.

For self-hosting, use a compatible full-stack Cloudflare/Vinext setup, bind a D1 database as DB and apply the included migrations. The independent email/password flow does not use platform identity headers. This mirror is not a standalone production installer. The mobile beta includes thematic AI-generated news illustrations (not documentary photographs), richer dashboard modules, instrument symbols and a floating bottom navigation. Before wider launch: verified email delivery, account recovery, independent hosting and regional access tests. The test Worker verified registration, virtual trade, logout, login, persistence and deletion against an isolated D1 database.

## Google Play roadmap

Validate the PWA with real users; prepare a signed Android App Bundle (TWA or native shell, with domain verification); implement independently accessible account deletion, privacy policy and robust moderation; complete financial features and Data Safety declarations; conduct closed testing under applicable Play Console rules; submit for review. No store approval is assumed.

See the root project for source feed collection, tests, and source documentation.

Version 0.8 preserves the charging silver bull and adds a restrained rising line graph behind it. The news filter, edition labeling, navigation and virtual trade settlement were also improved. See [design notes](design/README.md) and run `node scripts/qa-launcher.mjs` to validate icon assets, cache migration and PWA identity.

See [release 0.8 QA](design/QA-08.md). Run `node scripts/qa-regression-08.mjs`, `node scripts/qa-launcher.mjs` and the existing isolated D1 integration suite after building.

Version 0.9 gives featured news one fresh item per region, Japan-specific country artwork and accurate region labels. See [visual editorial QA](design/QA-09.md); run `node scripts/qa-news-presentation.mjs`.

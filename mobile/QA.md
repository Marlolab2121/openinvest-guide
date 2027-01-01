# OpenInvest Guide — QA v0.9

January 1, 2027. TypeScript check, production build and isolated Miniflare D1 integration suite passed. Run `node scripts/qa-openinvest.mjs` after building the mobile Worker. The nine tested groups are article localization/manifest, public guest access, registration/consent/security cookies, virtual trading validation and concurrency, model portfolios/reset, community validation and privacy, origin/logout/login, account deletion, and bundled Russian news when upstream DNS is unavailable. No real account or financial transaction was used.

## Product decisions
- News opens inside the app. Russian editorial paraphrases reflect official RSS headlines/excerpts; contextual explanation is distinct from verified news. External source is optional. Unknown foreign headlines are flagged pending, not mistranslated or fabricated.
- Market rows open internal detail; watchlist and saved articles persist locally, with original data timestamp and demo/official distinction. Source availability is labelled.
- Bull icon retains the realistic charging silver bull on black with one restrained ascending market line behind it; no candlestick clutter. Compared before/after at 32 and 48 px, circle and rounded-square masks, on dark and light backgrounds. Safe zone and PWA identity verified, cache migration scoped to OpenInvest.

## External feedback reviewed
- Google Play Investing.com: users complained about inaccurate data, unclear paywalls/links and settings that don't persist (https://play.google.com/store/apps/details?id=com.fusionmedia.investing). Keep guest access and explicitly separate reference data from simulated quotes.
- App Store TradingView: users value chart/watchlist features; individual reviews report order, display and mobile navigation problems (https://apps.apple.com/gb/app/tradingview-track-all-markets/id1205990992?platform=ipad&see-all=reviews). Prioritize reliable order validation and readable mobile navigation.
- Ghostfolio GitHub: delayed data and missing graph values (https://github.com/ghostfolio/ghostfolio/issues/6302), undiscoverable controls/documentation (https://github.com/ghostfolio/ghostfolio/issues/4349). Avoid unlabelled stale data and obscure actions.

## Open limitations
- Native Android launcher/splash and network access from Russia require a physical device test. Site remains a PWA, not Play Store APK.
- No guaranteed universal VPN-free access; publisher domain and networks may restrict it.
- RSS does not always contain full articles; editorial summaries are not verbatim republished articles. New translations require editorial updating.
- No real-time equity/crypto market data, email ownership confirmation, password recovery, or SMS yet. No financial recommendation.

## Release 0.6 verification
- Production build and all nine isolated D1 integration groups passed.
- Launcher regression checks passed: dimensions and opaque PNGs, cache version, manifest identity and old-cache cleanup.
- Browser preview: news opened in Russian, saved-news filter and watchlist functioned, theme switched; all five tabs opened. Published 0.6 home, portfolio form and guest community loaded successfully.
- Physical Android WebAPK refresh timing and access from Russia remain unverified. Visual size comparison is not a representative user survey.

## Release 0.7 verification
- Restored the original pre-chart full-body artwork; enlarged the maskable rendering within the Android safe zone.
- Verified opaque assets, 32/48 px visual masks, unchanged manifest ID, cache migration, successful production build and all nine isolated D1 integration groups.

## Release 0.8 verification
See [five user journeys, competitor feedback and regression checks](design/QA-08.md). Build, TypeScript, launcher QA, two new regression groups and nine isolated D1 integration groups passed. Browser preview confirmed Russian article modal, ready filter, saved-news count, saved bookmark and current section after reload, and Back navigation from markets to news.

## Release 0.9 verification
[Visual editorial QA](design/QA-09.md): distinct US/Japan/Russia/Europe featured news, country-specific images reviewed visually and 60 data-to-artwork mappings verified. Build, TypeScript, previous regression groups and nine isolated integration groups passed.

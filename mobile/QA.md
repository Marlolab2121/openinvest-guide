# OpenInvest Guide — QA v0.5

January 1, 2027. TypeScript check, production build and isolated Miniflare D1 integration suite passed. Run `node scripts/qa-openinvest.mjs` after building the mobile Worker. The nine tested groups are article localization/manifest, public guest access, registration/consent/security cookies, virtual trading validation and concurrency, model portfolios/reset, community validation and privacy, origin/logout/login, account deletion, and bundled Russian news when upstream DNS is unavailable. No real account or financial transaction was used.

## Product decisions
- News opens inside the app. Russian editorial paraphrases reflect official RSS headlines/excerpts; contextual explanation is distinct from verified news. External source is optional. Unknown foreign headlines are flagged pending, not mistranslated or fabricated.
- Market rows open internal detail; watchlist and saved articles persist locally, with original data timestamp and demo/official distinction. Source availability is labelled.
- Bull logo is original, silver on full black candlestick background; separate maskable Android icon; new cache version.

## External feedback reviewed
- Google Play Investing.com: users complained about inaccurate data, unclear paywalls/links and settings that don't persist (https://play.google.com/store/apps/details?id=com.fusionmedia.investing). Keep guest access and explicitly separate reference data from simulated quotes.
- App Store TradingView: users value chart/watchlist features; individual reviews report order, display and mobile navigation problems (https://apps.apple.com/gb/app/tradingview-track-all-markets/id1205990992?platform=ipad&see-all=reviews). Prioritize reliable order validation and readable mobile navigation.
- Ghostfolio GitHub: delayed data and missing graph values (https://github.com/ghostfolio/ghostfolio/issues/6302), undiscoverable controls/documentation (https://github.com/ghostfolio/ghostfolio/issues/4349). Avoid unlabelled stale data and obscure actions.

## Open limitations
- Native Android launcher/splash and network access from Russia require a physical device test. Site remains a PWA, not Play Store APK.
- No guaranteed universal VPN-free access; publisher domain and networks may restrict it.
- RSS does not always contain full articles; editorial summaries are not verbatim republished articles. New translations require editorial updating.
- No real-time equity/crypto market data, email ownership confirmation, password recovery, or SMS yet. No financial recommendation.

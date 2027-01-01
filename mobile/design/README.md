# OpenInvest Guide 0.6 · launcher icon

The icon replaces the detailed bull and candlestick chart with one broad silver bull mark on matte black. The normal icon is cropped modestly closer; the opaque maskable icon preserves Android's central safe zone. No candles, text, glow or arrows. Keep the SVG as the artwork source.

Files: public/icon-192.png, public/icon-512.png, public/icon-maskable-512.png, public/favicon.ico. Reference version 7 in the manifest, app layout, brand header and service worker. Keep the installed PWA identity (`id`, `start_url`, `scope`) unchanged.

QA: compare old and new artwork at 32 and 48 px in circular and rounded-square masks, on light and dark backgrounds. This is a visual readability check, not a population survey. Real installed Android upgrade latency and network reachability from Russia still require physical-device checks.

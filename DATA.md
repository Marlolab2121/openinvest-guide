# Data contract (v0.2)

Snapshot object:
- `mode`: "demo" for synthetic fixtures, "imported" for user-supplied data.
- `asOf`: ISO date/time with timezone; one snapshot timestamp.
- `assets`: array of unique instrument objects. Required fields: symbol (upper-case ticker, 1–20 chars), name, category (stock/bond/crypto/fx/commodity/index), positive finite price in USD, finite percentage change, source.
- `news`: array of headline objects with category, title, summary and source; optional HTTPS url.

A source label is mandatory but not an endorsement. Obtain appropriate data licenses before importing or publicly redistributing data; summarize rather than copy protected news articles. In production record the source and timestamp per instrument and headline, market timezone, exchange, currency, quote delay, and data usage permissions. Never put API keys in the browser or commit them to source control.

Paper orders execute against the displayed snapshot and do not simulate order books. Importing any snapshot resets the demo account. Missing position quotes result in unavailable equity rather than a misleading zero valuation.

A future scheduled pipeline should ingest approved sources, validate data, flag stale/missing prices, generate the digest and publish it only on successful validation. It should not fabricate prices, headlines or investment recommendations.

The official-source briefing uses a separate schema in data/briefing.json. Reference FX rates and yields are never passed to the simulator as execution prices. Each source carries status, original URL and observation date; absent values remain absent. News titles refer to the official publication. See SOURCES.md.

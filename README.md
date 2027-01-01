# OpenInvest Guide

Open-source market literacy dashboard and paper-trading simulator.

**Status:** v0.9 mobile beta — [installable OpenInvest Guide](https://openinvest-guide.plumpdandelion1024.chatgpt.site). The deployed PWA is documented in [mobile/](mobile/README.md); the root static prototype remains available. The latest source briefing is published by a scheduled GitHub Actions workflow. Trading prices are synthetic; no live stock or cryptocurrency execution prices are claimed.

## Why this project exists

Financial information is often fragmented across market feeds, news services and proprietary trading platforms. OpenInvest Guide aims to make market data, news context, and practical investing education accessible in a single transparent, multilingual learning tool.

## Root static prototype features

- Market monitor with stocks, bonds, cryptocurrencies, FX, indices and commodity proxies; search and asset-class filters.
- Paper-trading account with USD 100,000 of virtual cash, fractional simulated orders (up to six decimal places), portfolio valuation and order history.
- Market digest with ranked price movers and educational news scenarios; Markdown download and command-line generation.
- Import an explicitly marked USD snapshot in JSON from a permitted data source.
- Local browser persistence, no account, tracking, paid API, dependencies or real-money connection.
- Automated tests covering simulation accounting, allocation models, data parsing, source failures and validation.

## Run the root static prototype locally

Requires Python 3 for the static web server; Node.js 20+ for tests and the CLI.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Or serve the repository as static files via GitHub Pages or another static host.

```sh
npm test
npm run digest
node src/digest.js path/to/snapshot.json
```

The training digest is generated on demand from the simulator snapshot. The official briefing is separate: [latest official-source briefing](data/briefing.md). It is designed to refresh daily at 06:17 UTC via GitHub Actions. Source failures are explicitly marked. The workflow retains the previous report if every source fails and does not invent observations.

## Official briefings and news

Currency reference rates from the European Central Bank and Bank of Russia, US Treasury par yields (not bond prices), official headlines from the Federal Reserve, Bank of Russia, ECB, Bank of Japan and SEC. Every observation carries a source and date. The news feed selects and classifies headlines using simple topic rules, then offers a short attributed feed-description excerpt (when available), educational context and a link to the original source, not a purported summary of the full article. Region filters: Russia, United States, Europe, Japan (initial Asia coverage, not comprehensive). See [SOURCES.md](SOURCES.md).

## Strategy lab and community

Seven educational model allocations: defensive, balanced, aggressive, quality/value style, multi-asset style, a historical selected-holdings Berkshire 13F model, and a 60/40 proxy model based on the published iShares AOR target. They can be applied to a fresh synthetic portfolio, with fractional orders and a cash allocation. They are not complete or current manager holdings, are not personalized, and may lose value. Sources and calculation limitations are documented in [STRATEGIES.md](STRATEGIES.md).

[Community discussion](https://github.com/Marlolab2121/openinvest-guide/issues/1) is a real public GitHub comment thread (GitHub login required). It is not a real-time in-app chat. The hosted mobile beta additionally includes an authenticated server-backed discussion board with topic filters and reporting. No users or activity levels are claimed.

## Data policy

The included `data/demo.json` is a synthetic fixture. Tickers of familiar instruments are used for educational demonstration only. Imported data is user-supplied, may be stale, and is not independently verified. All displayed prices are denominated in USD (FX is USD per unit). Index, commodity and bond demo instruments are simplified proxies, not executable financial products.

To import a snapshot, use the JSON layout in `data/demo.json` with `mode: "imported"`, a real ISO timestamp, individual source labels and HTTPS links when provided. See [DATA.md](DATA.md). Do not redistribute proprietary market or news data without permission.

## Scope and limitations

Educational software only; not financial advice or a broker. The simulator is long-only, fractional-unit, no leverage, with no spreads, fees, tax, liquidity, slippage, dividends or coupon accounting. Imports reset the account to avoid mixing unrelated datasets. All state is stored in the user's browser; resetting is irreversible. No personal financial account information should be included.

## Roadmap

1. Licensed and traceable financial-data adapters for multiple asset classes; timestamps, currencies and exchange calendars.
2. Expand official news to exchanges, regional regulators and issuer investor-relations releases; original event summaries with source verification.
3. Opt-in digest subscriptions and personalized filters; clear distinction between facts and model interpretation.
4. Verified public portfolio disclosure import, transaction fees, corporate actions, risk metrics and historical scenarios.
5. Russian localization, accessibility improvements, and contributor documentation.
6. Community feedback, security reviews and reproducible tests.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and the [MIT license](LICENSE).

## Русский

OpenInvest Guide — открытый образовательный инвестиционный помощник. Первая версия включает демонстрационный обзор акций, облигаций, валют, криптовалют, сырья и индексов, виртуальный портфель с 100 000 USD, историю сделок и выгрузку дайджеста. Все встроенные котировки и новости вымышленные: это обучающий режим, а не текущий финансовый обзор. Загрузка разрешённых рыночных данных предусмотрена через JSON. Отдельный официальный ежедневный дайджест обновляется через GitHub Actions при доступности источников; рассылка, полная русская локализация и чат внутри приложения запланированы.

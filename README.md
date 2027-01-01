# OpenInvest Guide

Open-source market literacy dashboard and paper-trading simulator.

**Status:** v0.1.0 early prototype. No live market feeds, user community, or production service are claimed. All included prices and headlines are synthetic training fixtures, not historical or real-time market information.

## Why this project exists

Financial information is often fragmented across market feeds, news services and proprietary trading platforms. OpenInvest Guide aims to make market data, news context, and practical investing education accessible in a single transparent, multilingual learning tool.

## Working features

- Market monitor with stocks, bonds, cryptocurrencies, FX, indices and commodity proxies; search and asset-class filters.
- Paper-trading account with USD 100,000 of virtual cash, whole-unit simulated orders, portfolio valuation and order history.
- Market digest with ranked price movers and educational news scenarios; Markdown download and command-line generation.
- Import an explicitly marked USD snapshot in JSON from a permitted data source.
- Local browser persistence, no account, tracking, paid API, dependencies or real-money connection.
- Six automated tests covering balance and position accounting, losses/gains, invalid orders, missing quotes, snapshot validation and digest ordering.

## Run locally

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

The digest is generated on demand from the selected snapshot; the planned daily scheduler and delivery channel are not implemented yet.

## Data policy

The included `data/demo.json` is a synthetic fixture. Tickers of familiar instruments are used for educational demonstration only. Imported data is user-supplied, may be stale, and is not independently verified. All displayed prices are denominated in USD (FX is USD per unit). Index, commodity and bond demo instruments are simplified proxies, not executable financial products.

To import a snapshot, use the JSON layout in `data/demo.json` with `mode: "imported"`, a real ISO timestamp, individual source labels and HTTPS links when provided. See [DATA.md](DATA.md). Do not redistribute proprietary market or news data without permission.

## Scope and limitations

Educational software only; not financial advice or a broker. The simulator is long-only, whole-unit, no leverage, with no spreads, fees, tax, liquidity, slippage, dividends or coupon accounting. Imports reset the account to avoid mixing unrelated datasets. All state is stored in the user's browser; resetting is irreversible. No personal financial account information should be included.

## Roadmap

1. Licensed and traceable financial-data adapters for multiple asset classes; timestamps, currencies and exchange calendars.
2. News aggregation from authorized sources with links, deduplication and source attribution.
3. Scheduled daily digest generation and optional subscription delivery; clear distinction between facts and model interpretation.
4. Fractional simulated orders, fees, corporate actions, risk metrics and historical scenarios.
5. Russian localization, accessibility improvements, and contributor documentation.
6. Community feedback, security reviews and reproducible tests.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and the [MIT license](LICENSE).

## Русский

OpenInvest Guide — открытый образовательный инвестиционный помощник. Первая версия включает демонстрационный обзор акций, облигаций, валют, криптовалют, сырья и индексов, виртуальный портфель с 100 000 USD, историю сделок и выгрузку дайджеста. Все встроенные котировки и новости вымышленные: это обучающий режим, а не текущий финансовый обзор. Загрузка разрешённых рыночных данных предусмотрена через JSON. Автоматические обновления, рассылка и русский интерфейс запланированы.

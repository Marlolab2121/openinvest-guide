# Strategy methodology

All executable positions in the training models use synthetic demonstration prices. No trades, fees, live orders, manager endorsements or expected returns are implied.

## Original educational models

Defensive, balanced, aggressive, quality/value style and multi-asset style are original illustrative allocations. The risk labels are comparative descriptions, not risk measurements or suitability assessments. They do not purport to represent the actual holdings of any investor.

## Source-derived historical Berkshire model

Report period: 2026-09-30. Filed: 2026-11-16.
[Official Form 13F filing](https://www.sec.gov/Archives/edgar/data/1067983/0001193125-26-463399-index.html).
[Information table](https://www.sec.gov/Archives/edgar/data/1067983/000119312526463399/xslForm13F_X02/60471.xml).
[Cover and total](https://www.sec.gov/Archives/edgar/data/1067983/000119312526463399/xslForm13F_X02/primary_doc.xml).

The total disclosed value is USD 304,196,581,325. Values below sum rows for the selected share classes and divide by this total, rounded to two decimal places. They represent five selected issuers, not every holding.

| Symbol | Aggregated disclosed value (USD) | Model weight (%) |
|---|---:|---:|
| AAPL | 75,901,188,420 | 24.95 |
| AXP | 46,104,813,870 | 15.16 |
| GOOG | 9,264,186,660 | 3.05 |
| GOOGL | 27,110,464,741 | 8.91 |
| KO | 34,432,000,000 | 11.32 |
| BAC | 24,812,509,222 | 8.16 |
| Unmodeled remainder (virtual cash) | — | 28.45 |

The remainder is kept as simulation cash for simplicity. It is **not the cash held by Berkshire Hathaway**, and the model is not a complete or timely portfolio. The filing itself is historical, reports a limited category of positions and has not necessarily been reviewed by the SEC for completeness.

## iShares AOR 60/40 proxy model

The [official iShares product description](https://www.ishares.com/us/products/239756/) identifies the Core 60/40 Balanced Allocation ETF. A [published allocation methodology](https://www.ishares.com/us/literature/product-brief/ishares-core-esg-allocation-brief.pdf) gives a 60% equity and 40% bond target. The learning model uses a synthetic equity index proxy and a synthetic bond proxy in those proportions. This is not the fund's actual underlying holdings, geographic exposure, performance, or management-company-wide portfolio. No commercial relationship is implied.

## User experience and scope

Applying a template starts a new virtual account after explicit confirmation. Fractional units allow smaller positions; cent rounding can create minor residual differences. Models are static and not automatically rebalanced. Future work: user-defined allocation templates, verified point-in-time filings, corporate actions, benchmark comparison, position limits and realistic transaction costs.

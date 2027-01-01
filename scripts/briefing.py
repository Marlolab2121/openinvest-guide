"""Generate a traceable official-source briefing. No external dependencies."""
from __future__ import annotations

import argparse
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urlparse, urljoin
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ECB = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml"
ECB_PAGE = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html"
CBR = "https://www.cbr.ru/scripts/XML_daily.asp"
CBR_PAGE = "https://www.cbr.ru/currency_base/daily/"
TREASURY = "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml"
TREASURY_PAGE = "https://home.treasury.gov/resource-center/data-chart-center/interest-rates"
FED = "https://www.federalreserve.gov/feeds/press_monetary.xml"
FED_PAGE = "https://www.federalreserve.gov/feeds/feeds.htm"
NEWS_FEEDS = (
    ("ru_news", "Bank of Russia", "Russia", "https://www.cbr.ru/rss/RssPress", "https://www.cbr.ru/development/RSS/"),
    ("eu_news", "European Central Bank", "Europe", "https://www.ecb.europa.eu/rss/press.html", "https://www.ecb.europa.eu/home/html/rss.en.html"),
    ("asia_news", "Bank of Japan", "Asia — Japan", "https://www.boj.or.jp/en/rss/whatsnew.xml", "https://www.boj.or.jp/en/tips.htm"),
    ("us_regulation", "U.S. Securities and Exchange Commission", "United States", "https://www.sec.gov/news/pressreleases.rss", "https://www.sec.gov/newsroom/press-releases"),
)
MAX_BYTES = 2_000_000
ALLOWED_HOSTS = {urlparse(x).hostname for x in (ECB, CBR, TREASURY, FED, *(e[3] for e in NEWS_FEEDS))}


def download(url: str) -> bytes:
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
        raise ValueError("Unexpected source URL")
    request = Request(url, headers={"User-Agent": "OpenInvestGuide/0.2 (+https://github.com/Marlolab2121/openinvest-guide; educational reference data)"})
    with urlopen(request, timeout=20) as response:
        final = urlparse(response.geturl())
        if final.scheme != "https" or final.hostname != parsed.hostname:
            raise ValueError("Unexpected redirect")
        raw = response.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("Source response too large")
    return raw


def local_name(tag: str) -> str:
    return tag.split("}")[-1]


def xml(raw: bytes) -> ET.Element:
    if len(raw) > MAX_BYTES or re.search(br"<!\s*(DOCTYPE|ENTITY)", raw, re.I):
        raise ValueError("Unsupported XML")
    return ET.fromstring(raw)


def decimal(text: str | None, *, positive=False) -> Decimal:
    try:
        n = Decimal((text or "").strip().replace(",", "."))
    except InvalidOperation as exc:
        raise ValueError("Missing or invalid number") from exc
    if not n.is_finite() or abs(n) > Decimal("1000000000") or (positive and n <= 0):
        raise ValueError("Invalid number")
    return n


def iso_date(value: str) -> date:
    return date.fromisoformat(value[:10])


def number(n: Decimal, digits=6) -> float:
    return float(round(n, digits))


def freshness(observed: date, today: date, allowed_future=0) -> str:
    days = (today - observed).days
    if days < -allowed_future:
        raise ValueError("Unexpected future observation")
    return "stale" if days > 7 else "available"


def parse_ecb(raw: bytes, today: date) -> dict:
    by_day = {}
    for node in xml(raw).iter():
        if "time" not in node.attrib:
            continue
        observed = iso_date(node.attrib["time"])
        if observed > today:
            continue
        rates = {}
        for item in node:
            currency = item.get("currency")
            if currency and item.get("rate"):
                rates[currency] = decimal(item.get("rate"), positive=True)
        if rates:
            by_day[observed] = rates
    if not by_day:
        raise ValueError("No ECB observations")
    dates = sorted(by_day, reverse=True)
    latest = dates[0]
    prev = dates[1] if len(dates) > 1 else None
    values = []
    for code in ("USD", "GBP", "JPY", "CHF", "CNY"):
        current = by_day[latest].get(code)
        if current is None:
            continue
        old = by_day[prev].get(code) if prev else None
        values.append({"symbol": f"EUR/{code}", "value": number(current),
                       "unit": f"{code} per EUR", "change": number((current / old - 1) * 100, 4) if old else None,
                       "changeUnit": "%", "date": latest.isoformat(),
                       "previousDate": prev.isoformat() if old else None})
    if not values:
        raise ValueError("No selected ECB rates")
    return {"name": "European Central Bank", "url": ECB_PAGE,
            "status": freshness(latest, today), "date": latest.isoformat(), "values": values,
            "note": "Official reference rates; percentage changes calculated by OpenInvest Guide between two published dates. Not execution quotes."}


def parse_cbr(raw: bytes, today: date) -> dict:
    root = xml(raw)
    observed = datetime.strptime(root.attrib["Date"], "%d.%m.%Y").date()
    selected = {}
    for item in root:
        item_values = {local_name(child.tag): child.text for child in item}
        code = item_values.get("CharCode")
        if code in ("USD", "EUR", "CNY"):
            value = decimal(item_values.get("Value"), positive=True)
            nominal = decimal(item_values.get("Nominal"), positive=True)
            selected[code] = {"symbol": f"{code}/RUB", "value": number(value / nominal), "unit": f"RUB per {code}",
                              "change": None, "changeUnit": "%", "date": observed.isoformat(), "previousDate": None}
    if not selected:
        raise ValueError("No selected Bank of Russia rates")
    return {"name": "Bank of Russia", "url": CBR_PAGE, "status": freshness(observed, today, allowed_future=2),
            "date": observed.isoformat(), "values": [selected[k] for k in ("USD", "EUR", "CNY") if k in selected],
            "note": "Official rates in RUB per one unit (normalized by OpenInvest Guide). The date is the effective date, which may be ahead of the generation date. Not executable exchange prices."}


def parse_treasury(raw_documents: list[bytes], today: date) -> dict:
    observations = {}
    for raw in raw_documents:
        for node in xml(raw).iter():
            if local_name(node.tag) != "properties":
                continue
            fields = {local_name(child.tag): child.text for child in node}
            value = fields.get("NEW_DATE")
            if not value:
                continue
            observed = iso_date(value)
            if observed > today:
                continue
            rates = {}
            for code in ("BC_2YEAR", "BC_10YEAR", "BC_30YEAR"):
                if fields.get(code) not in (None, ""):
                    rates[code] = decimal(fields[code])
            if rates:
                observations[observed] = rates
    if not observations:
        raise ValueError("No Treasury yield observations")
    dates = sorted(observations, reverse=True)
    latest = dates[0]
    prev = dates[1] if len(dates) > 1 else None
    values = []
    for code, label in (("BC_2YEAR", "US 2Y"), ("BC_10YEAR", "US 10Y"), ("BC_30YEAR", "US 30Y")):
        current = observations[latest].get(code)
        if current is None:
            continue
        old = observations[prev].get(code) if prev else None
        values.append({"symbol": label, "value": number(current, 4), "unit": "% yield",
                       "change": number((current-old)*100, 4) if old is not None else None,
                       "changeUnit": "bp", "date": latest.isoformat(), "previousDate": prev.isoformat() if old is not None else None})
    return {"name": "U.S. Treasury", "url": TREASURY_PAGE, "status": freshness(latest, today),
            "date": latest.isoformat(), "values": values,
            "note": "Daily Treasury par yield curve. These are annualized yields, not bond prices. Basis-point changes calculated between published observations."}


def topic_context(title: str) -> tuple[str, str, int]:
    """Explain possible relevance, not predict a market move or claim to summarize unseen content."""
    text = title.casefold()
    checks = [
        (("interest rate", "policy rate", "monetary policy", "fomc", "ключев", "денежно-кредит", "policy decision"), "Monetary policy", "Rate decisions can affect borrowing costs, bond yields and currency valuations.", 3),
        (("inflation", "consumer price", "инфляц", "price index"), "Inflation", "Inflation data can change expectations for policy rates and purchasing power.", 3),
        (("earnings", "capital raising", "dividend", "financial results", "дивиденд", "прибыл", "отчетност"), "Corporate finance", "Check the reported figures, reporting period and implications for cash flows.", 3),
        (("enforcement", "fraud", "charges", "regulation", "rules", "регулирован", "мошеннич", "лиценз"), "Market regulation", "Regulatory actions can alter investor protections and listing or compliance requirements.", 2),
        (("bond", "yield", "treasury", "облигац", "доходност"), "Fixed income", "Changes in bond yields can affect financing costs and interest-rate-sensitive assets.", 2),
        (("exchange rate", "currency", "foreign exchange", "валют", "курс"), "Currencies", "Currency moves influence import prices and foreign-asset returns.", 2),
        (("crypto", "digital asset", "крипто", "цифров"), "Digital assets", "Check the applicable jurisdictions, scope and effective date of the announcement.", 2),
    ]
    for words, topic, context, rank in checks:
        if any(word in text for word in words):
            return topic, context, rank
    return "Official update", "Read the original announcement to determine whether it is market-relevant.", 1


def news_date(value: str) -> datetime:
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except ValueError:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None:
            raise ValueError("Feed timestamp does not include timezone")
        return dt


class _PlainText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.hidden += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.hidden:
            self.hidden -= 1

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)


def short_excerpt(raw: str, title: str) -> str:
    """Only a short attributed extract of the feed description, never an article mirror."""
    if not raw:
        return ""
    parser = _PlainText()
    parser.feed(raw[:16000])
    clean = " ".join(" ".join(parser.parts).split())
    if not clean or clean.casefold() == title.casefold():
        return ""
    words = clean.split()
    excerpt = " ".join(words[:18])
    return excerpt + ("…" if len(words) > 18 else "")


def parse_news(raw: bytes, now: datetime, name: str, region: str, source_url: str, page_url: str) -> dict:
    items = {}
    official_host = urlparse(source_url).hostname
    for node in xml(raw).iter():
        if local_name(node.tag) not in ("item", "entry"):
            continue
        fields = {local_name(child.tag): child.text or "" for child in node}
        title = " ".join(fields.get("title", "").split())[:300]
        link = fields.get("link", "").strip()
        if not link:
            for child in node:
                if local_name(child.tag) == "link" and child.get("rel", "alternate") == "alternate":
                    link = child.get("href", "")
                    break
        if not link:
            continue
        link = urljoin(source_url, link)
        address = urlparse(link)
        if address.scheme == "http" and address.hostname in (official_host, official_host.removeprefix("www.")):
            link = "https://" + address.netloc + address.path + ("?" + address.query if address.query else "")
            address = urlparse(link)
        if not title or re.search(r"[\s()<>]", link) or address.scheme != "https" or address.hostname not in (official_host, official_host.removeprefix("www.")):
            continue
        try:
            published = news_date(fields.get("pubDate") or fields.get("date") or fields.get("published") or fields.get("updated") or "").astimezone(timezone.utc)
        except (ValueError, TypeError):
            continue
        if published > now + timedelta(hours=1):
            continue
        topic, relevance, priority = topic_context(title)
        items[link] = {"title": title, "url": link, "publishedAt": published.isoformat(), "source": name,
                       "region": region, "topic": topic, "context": relevance, "priority": priority,
                       "sourceExcerpt": short_excerpt(fields.get("description") or fields.get("summary") or "", title)}
    recent = sorted(items.values(), key=lambda item: item["publishedAt"], reverse=True)
    if not recent:
        raise ValueError("No valid official headlines")
    latest = iso_date(recent[0]["publishedAt"])
    return {"name": name, "url": page_url, "status": "available", "region": region,
            "date": latest.isoformat(), "news": recent[:12],
            "note": "Recent official headlines and links. Market context is rule-based educational commentary, not an article summary or forecast."}


def parse_fed(raw: bytes, now: datetime) -> dict:
    return parse_news(raw, now, "Federal Reserve Board", "United States", FED, FED_PAGE)


def fetch_treasury(fetch, today):
    previous = today.replace(day=1) - timedelta(days=1)
    months = (previous.strftime("%Y%m"), today.strftime("%Y%m"))
    documents = []
    for month in months:
        try:
            documents.append(fetch(f"{TREASURY}?data=daily_treasury_yield_curve&field_tdr_date_value_month={month}"))
        except (OSError, ValueError):
            continue
    return parse_treasury(documents, today)


def build_briefing(now: datetime, fetch=download) -> dict:
    today = now.astimezone(timezone.utc).date()
    jobs = (
        ("ecb", "European Central Bank", ECB_PAGE, lambda: parse_ecb(fetch(ECB), today)),
        ("cbr", "Bank of Russia", CBR_PAGE, lambda: parse_cbr(fetch(CBR), today)),
        ("treasury", "U.S. Treasury", TREASURY_PAGE, lambda: fetch_treasury(fetch, today)),
        ("fed", "Federal Reserve Board", FED_PAGE, lambda: parse_fed(fetch(FED), now)),
        *((key, name, page, lambda name=name, region=region, url=url, page=page: parse_news(fetch(url), now, name, region, url, page))
          for key, name, region, url, page in NEWS_FEEDS),
    )
    sources = {}
    for key, name, url, job in jobs:
        try:
            sources[key] = job()
        except (OSError, ValueError, KeyError, ET.ParseError, TypeError) as error:
            sources[key] = {"name": name, "url": url, "status": "unavailable", "date": None,
                            "note": f"Source unavailable ({type(error).__name__}). No estimate substituted."}
    return {"schema": 1, "generatedAt": now.isoformat(), "sources": sources,
            "disclaimer": "Official reference observations for education only. Not live quotes or investment advice. Equity and crypto market prices are not included yet."}


def markdown_text(value: str) -> str:
    return re.sub(r"([\\`*_{}\[\]<>|])", r"\\\1", value.replace("\n", " "))


def render_markdown(briefing: dict) -> str:
    lines = ["# OpenInvest Guide — official-source daily briefing", "", f"Generated: {briefing['generatedAt']}", "",
             briefing["disclaimer"], ""]
    for source in briefing["sources"].values():
        lines.extend([f"## {source['name']}", "", f"Status: **{source['status']}** | Observation: {source['date'] or 'unavailable'}",
                      "", source["note"], "", f"[Original source]({source['url']})", ""])
        if source.get("values"):
            lines.extend(["| Instrument | Value | Unit | Change | Previous date |", "|---|---:|---|---:|---|"])
            for row in source["values"]:
                change = "—" if row["change"] is None else f"{row['change']:+g} {row['changeUnit']}"
                lines.append(f"| {row['symbol']} | {row['value']:g} | {row['unit']} | {change} | {row['previousDate'] or '—'} |")
            lines.append("")
        for news in source.get("news", []):
            lines.append(f"- {news['publishedAt'][:10]} — [{markdown_text(news['title'])}]({news['url']}) · {news.get('region', '')} / {news.get('topic', '')}")
            if news.get("sourceExcerpt"):
                lines.append(f"  - Source excerpt: {markdown_text(news['sourceExcerpt'])}")
            lines.append(f"  - Context: {news.get('context', '')}")
        lines.append("")
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default="data", type=Path)
    args = parser.parse_args()
    briefing = build_briefing(datetime.now(timezone.utc))
    if all(value["status"] == "unavailable" for value in briefing["sources"].values()):
        raise SystemExit("All official sources unavailable; preserve previous published briefing.")
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "briefing.json").write_text(json.dumps(briefing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (args.out / "briefing.md").write_text(render_markdown(briefing), encoding="utf-8")
    print("Source status:", ", ".join(f"{key}={value['status']}" for key, value in briefing["sources"].items()))


if __name__ == "__main__":
    main()

from datetime import date, datetime, timezone
from unittest import TestCase

from scripts.briefing import build_briefing, parse_ecb, parse_cbr, parse_treasury, parse_fed, parse_news, render_markdown, short_excerpt

TODAY = date(2027, 1, 4)
NOW = datetime(2027, 1, 4, 13, tzinfo=timezone.utc)
ECB = b"""<Envelope><Cube><Cube time="2027-01-04"><Cube currency="USD" rate="1.10"/><Cube currency="GBP" rate="0.84"/></Cube><Cube time="2026-12-31"><Cube currency="USD" rate="1.05"/><Cube currency="GBP" rate="0.80"/></Cube></Cube></Envelope>"""
CBR = b"""<ValCurs Date="05.01.2027"><Valute><CharCode>USD</CharCode><Nominal>1</Nominal><Value>90,2500</Value></Valute><Valute><CharCode>CNY</CharCode><Nominal>10</Nominal><Value>123,0000</Value></Valute></ValCurs>"""
TSY = b"""<feed xmlns:m="http://example.test/m" xmlns:d="http://example.test/d"><entry><m:properties><d:NEW_DATE>2027-01-04T00:00:00</d:NEW_DATE><d:BC_10YEAR>4.35</d:BC_10YEAR></m:properties></entry><entry><m:properties><d:NEW_DATE>2026-12-31T00:00:00</d:NEW_DATE><d:BC_10YEAR>4.25</d:BC_10YEAR></m:properties></entry></feed>"""
FED = b"""<rss><channel><item><title>Test monetary policy headline</title><link>https://www.federalreserve.gov/newsevents/test.htm</link><pubDate>Mon, 04 Jan 2027 10:00:00 GMT</pubDate></item><item><title>Untrusted</title><link>https://example.test/</link><pubDate>Mon, 04 Jan 2027 10:00:00 GMT</pubDate></item></channel></rss>"""


class BriefingTests(TestCase):
    def test_ecb_percent_change_and_dates(self):
        row = parse_ecb(ECB, TODAY)["values"][0]
        self.assertEqual(row["symbol"], "EUR/USD")
        self.assertAlmostEqual(row["change"], 4.7619)
        self.assertEqual(row["previousDate"], "2026-12-31")

    def test_cbr_nominal_and_effective_date(self):
        report = parse_cbr(CBR, TODAY)
        self.assertEqual(report["date"], "2027-01-05")
        self.assertEqual(report["values"][1]["value"], 12.3)

    def test_treasury_bps_not_percent_change(self):
        row = parse_treasury([TSY], TODAY)["values"][0]
        self.assertEqual(row["value"], 4.35)
        self.assertEqual(row["change"], 10)
        self.assertEqual(row["changeUnit"], "bp")

    def test_fed_filters_external_links(self):
        report = parse_fed(FED, NOW)
        self.assertEqual(len(report["news"]), 1)

    def test_partial_failure_does_not_invent_data(self):
        def fetch(url):
            if "ecb.europa.eu" in url:
                return ECB
            raise OSError("offline")
        report = build_briefing(NOW, fetch)
        self.assertEqual(report["sources"]["ecb"]["status"], "available")
        self.assertEqual(report["sources"]["cbr"]["status"], "unavailable")
        self.assertNotIn("values", report["sources"]["cbr"])
        self.assertIn("Original source", render_markdown(report))

    def test_stale_data_is_marked(self):
        self.assertEqual(parse_ecb(ECB, date(2027, 1, 20))["status"], "stale")

    def test_invalid_xml_rejected(self):
        with self.assertRaises(ValueError):
            parse_ecb(b'<!DOCTYPE x [<!ENTITY x "x">]><x/>', TODAY)

    def test_atom_news_supports_region_and_topic(self):
        atom = b"""<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Monetary policy decision</title><link href="/news/test"/><updated>2027-01-04T10:00:00Z</updated><summary>Test summary for this release</summary></entry></feed>"""
        report = parse_news(atom, NOW, "Test official source", "Europe", "https://www.ecb.europa.eu/rss/press.html", "https://www.ecb.europa.eu/")
        article = report["news"][0]
        self.assertEqual(article["region"], "Europe")
        self.assertEqual(article["topic"], "Monetary policy")
        self.assertEqual(article["sourceExcerpt"], "Test summary for this release")

    def test_short_excerpt_limits_content(self):
        raw = "<p>" + " ".join(str(i) for i in range(35)) + "</p><script>hidden</script>"
        excerpt = short_excerpt(raw, "Example")
        self.assertEqual(len(excerpt.split()), 18)
        self.assertNotIn("hidden", excerpt)
        self.assertTrue(excerpt.endswith("…"))

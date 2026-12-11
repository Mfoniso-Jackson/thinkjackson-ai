# Market research: UK AI merch and creator commerce

*Desk research, December 2026. Every figure is from public web sources, linked at the end. Many
of them are vendor or affiliate pages, so treat them as directional and check supplier prices in
the Printify catalogue before setting retail prices. Confidence: **H** = official or primary
source, **M** = reputable secondary source, **L** = marketing, affiliate or unverified.*

## 1. Summary

1. **AI design is no longer a differentiator on its own.** Printify already has a free AI image
   generator built into its product creator. Kittl, Canva and Printful offer similar tools. Our
   edge has to be the *outcome*: a print-ready product in a live UK shop within minutes, for
   people who can't design.
2. **The creator-merch field is crowded, but it has openings.** Fourthwall takes 0% on POD, and
   UK specialists Teemill and Everpress are strong. Redbubble, the largest marketplace, raised
   seller fees in 2025, which created creator frustration that a transparent, fair offer can
   win.
3. **UK-native operation is a real advantage, not a slogan.** GBP pricing, UK production with
   2–3 day delivery, no customs, and handling of UK VAT and product rules are friction points
   for US-centric rivals.
4. **Unit economics work for apparel at about £25+ retail. Mugs and totes are thinner.** See
   §4. The £5 contribution-per-order target in the PRD looks achievable on T-shirts and hoodies
   if acquisition is creator-led, so the creator's audience is the marketing channel.
5. **Three regulatory points shape the business model:**
   - who is the seller for VAT
   - weakening UK copyright protection for purely AI-generated art
   - new online-marketplace product-safety duties

   None blocks the MVP. All three belong in the terms and the seller-model decision (PRD Q-02).
6. **Biggest product risk (unchanged):** AI output resolution vs print size (DECISIONS.md Q-01).
   Competitors that produce blurry prints get bad reviews, so getting this right is part of the
   differentiation.

## 2. Market size

| Measure | Figure | Confidence |
| --- | --- | --- |
| Global print-on-demand, 2025 | $8.1bn–12.2bn depending on the analyst, about 20–25% CAGR | M (analysts disagree) |
| Global print-on-demand, 2026 forecast | $10bn–15bn | M |
| UK print-on-demand revenue, 2025 | $705.5m, about 23% CAGR claimed | **L** (vendor blog, no method given) |
| UK custom printing market, 2025 | $0.88bn, with POD named as the main trend | M |
| UK creator *partnership* (brand-deal) spend | £966m in 2025, £1.2bn forecast for 2026 (IAB UK) | H |
| UK creator economy GDP contribution | £2bn+, 45,000 jobs (YouTube-commissioned survey of about 10,000 creators) | M |

**Reading:** there is no credible UK-only POD figure. The money UK creators earn today is
mostly brand deals, not merch, which means merch is an under-used revenue line for them.
That supports a "second income for creators" pitch. For investors, use the global POD figure
with a clear method, or build a bottom-up estimate (number of UK creators with 10k+ followers ×
assumed merch adoption × average order value) rather than quoting the vendor figure.

## 3. Competitive landscape

| Player | What it is | Economics for the seller | UK angle | Threat to us |
| --- | --- | --- | --- | --- |
| **Printify** (our supplier) | POD fulfilment and catalogue, plus a free built-in AI generator | Seller sets the margin. T-shirts from $7.95 ($5.92 on Premium) | UK providers exist. About £6.95 tee + £4.50 UK shipping (one snapshot, L) | Medium: needs your own shop (Shopify, Etsy), so it isn't a one-step product |
| **Printful** | POD fulfilment | Free; makes money on base prices | **Birmingham fulfilment centre**, GBP billing, 2–5 day production, Royal Mail delivery. Tee £8.10–17.94 (H) | Medium: same "bring your own shop" gap |
| **Fourthwall** | All-in-one creator store | **0% on POD**, 5% on digital; card fees extra; Pro $19/mo | US-centric | **High** for creators with an existing audience |
| **Spring** (ex-Teespring) | Creator merch store | Unclear; reports of slow payouts; valuation collapsed after 2022 (L/M) | US-centric | Low–medium: declining |
| **Teemill** | UK eco POD + free stores, organic and circular | Free tier, Pro about £8.25/mo; higher base costs (L/M) | **UK-made (Isle of Wight)**, strong sustainability story | **High** for UK, eco-minded buyers |
| **Everpress** | UK campaign-based creator merch | No upfront cost; creator fee paid after the campaign; UK shipping about £3.95 (2023, L) | UK-based, strong with bands and artists | Medium: campaign model, not always-on |
| **Redbubble / TeePublic** (Articore) | Marketplaces | 2025: new tiered account fees (up to 50% of margin on Standard) and an "excess markup" fee, capped at £150/mo (H) | Global | Low as a product; **an opportunity** to win frustrated sellers |
| **Kittl, Canva** | Design tools with AI; Kittl pushes designs to Printify | Subscription | n/a | Medium: they own "design", not "sell" |
| **Zazzle** | Marketplace with light AI | Royalty model | Global | Low |

**White space:** none of these combines all four of the following:
1. non-designer-friendly AI creation
2. guaranteed print-ready output
3. an instant, UK-native storefront
4. transparent, fixed creator earnings

That is our proposed position.

## 4. Unit economics (illustrative, to validate)

Assumptions:
- Retail prices include VAT where the platform is VAT-registered.
- Shipping is charged to the customer at cost.
- Stripe takes 1.5% + 20p on standard UK cards (H; premium cards cost 1.9% + 20p).
- AI cost is about 4p per image, with roughly 12 images generated per sale.

| Per unit | T-shirt | Hoodie | Mug (11oz) | Tote |
| --- | --- | --- | --- | --- |
| Retail price (example) | £25.00 | £42.00 | £16.00 | £18.00 |
| Supplier base cost | about £6.95 (L) | about £15.60 (L, UK provider proxy, not Printify) | about £8.44 (L) | about £7.20 (L, proxy) |
| Stripe fee on retail + shipping | about £0.64 | about £0.90 | about £0.50 | about £0.53 |
| AI allocation | £0.50 | £0.50 | £0.50 | £0.50 |
| **Margin before VAT and creator share** | **about £16.91** | **about £25.00** | **about £6.56** | **about £9.77** |
| Same, if VAT-registered (÷1.2 on retail; ignores reclaiming VAT on supplier invoices) | about £12.74 | about £18.00 | about £3.89 | about £6.77 |

What this means:
- **Below the £90k VAT registration threshold (H), the platform likely won't need to
  register.** 100 orders at £30 is about £3,000 turnover. Margins stay at the higher row until
  real scale. Confirm with an accountant, including how Printify's own VAT on supplier invoices
  is treated.
- On a 50/50 split of distributable margin, a T-shirt yields about **£6–8 platform contribution**
  and a hoodie about **£9–12**. That beats the PRD's £5 target before acquisition costs.
- **Mugs and totes don't support a 50/50 split at these prices.** Either price them higher
  (£18–20 and £20–22), use a smaller fixed creator royalty, or treat them as add-ons to
  apparel orders.
- Every supplier price above must be replaced with actual Printify UK provider costs in
  Sprint 2. Printify notes that 20+ unit orders can cut shipping costs substantially, which
  matters for creator "drops".

**Pricing model recommendation:** copy what works for Fourthwall and Spring. Mark up the base
cost into a platform price, and let the creator set retail above it. The creator's earnings are
retail minus platform price. This is simpler to explain than a percentage of distributable
margin, and it makes the PRD's versioned commercial rule straightforward.

## 5. Regulatory factors that affect the model

| Topic | Status | Implication |
| --- | --- | --- |
| **VAT online-marketplace rules** | Marketplaces are already the deemed supplier for goods in the UK sold by *overseas* sellers (s.5A VATA 1994, H). Government has **proposed extending this to UK sellers**; consultation responses were filed in 2026, but I couldn't confirm the change has taken effect. | Supports the PRD recommendation: **the platform is seller of record, and creators earn a royalty.** It avoids being dragged into deemed-supplier rules later. Accountant sign-off is still needed. |
| **Copyright in AI-generated art** | s.9(3) CDPA still protects "computer-generated works", but the March 2026 government report **proposes removing protection for wholly AI-generated works**, while keeping it for AI-assisted works (H). No Bill yet. | Creators may not be able to stop copycats of pure-prompt designs. Terms must not promise exclusive ownership. Encourage human editing (text, composition) through the editor, which also strengthens the AI-assisted claim. |
| **Product safety and marketplaces** | Product Regulation and Metrology Act 2025 is law. Marketplace duties will follow through secondary legislation, with a consultation possibly from 2026 (H/M). | Build traceability now: supplier, provider and batch on every order (already in the schema), and a takedown path. Also tracked as the PRD admin moderation item. |
| **IP infringement** | Common POD risk: brand, character and celebrity designs. | Prompt screening exists (Sprint 1). Add pre-publication review and a notice-and-takedown process before launch. |

## 6. Recommended positioning (hypothesis to test)

> **"Your idea on a product in your own UK shop in ten minutes. Print-ready, delivered in
> days, and you see exactly what you earn on every sale."**

Initial target segments, in order of hypothesised fit:
1. **Small UK creators (5k–100k followers)** with no merch yet. They are poorly served by
   design-heavy tools and are the PRD's primary persona.
2. **Communities with a built-in audience:** podcasts, clubs, local events, schools and
   charities. These are high intent, the designs are simple, and buyers are often first-time
   shop owners.
3. **Personal gift buyers (Journey C):** one-off personalised mugs and tees. This is
   high-volume, but acquisition is expensive, so treat it as secondary.

## 7. Validation plan (2–3 weeks, low cost)

1. **Interview 15 UK creators** (5k–100k followers): what stopped them launching merch, how
   they view Fourthwall, Teemill and Redbubble, and their acceptable earnings per tee.
2. **Run a landing-page test with two value propositions:** "AI designs it for you" vs "Shop
   live in 10 minutes, UK delivery". Measure waitlist conversion.
3. **Get real Printify UK provider quotes** for all four categories, including shipping and
   VAT, and replace the estimates in §4.
4. **Order physical samples** of AI-generated designs at the actual print size, to settle the
   resolution question (Q-01) with evidence.
5. **Signal from Redbubble sellers:** gauge interest from sellers affected by the 2025 fee
   changes in creator communities.

## Sources

- Market size: [Research and Markets](https://www.researchandmarkets.com/reports/6075379/print-on-demand-market-report) · [Grand View Research](https://www.grandviewresearch.com/industry-analysis/print-on-demand-market-report) · [Business Research Company](https://www.thebusinessresearchcompany.com/report/print-on-demand-global-market-report) · [PrintKK UK POD blog](https://www.printkk.com/blog/articles/print-on-demand-uk) · [Reports Insights UK custom printing](https://www.reportsinsights.com/quants/research/custom-printing-market/uk) · [IBISWorld UK printing](https://www.ibisworld.com/united-kingdom/market-size/printing/985)
- Creator economy: [IAB UK](https://www.iabuk.com/value-uk-creator-partnership) · [NetInfluencer on YouTube report](https://www.netinfluencer.com/uk-creator-economy-valued-at-2-billion-but-faces-significant-hurdles-youtube-report-finds/) · [MHA](https://www.mha.co.uk/insights/creation-creator-economy) · [Grand View UK creator economy](https://www.grandviewresearch.com/horizon/outlook/creator-economy-market/uk)
- Competitors: [Printify shirts](https://printify.com/make-your-own-shirt/) · [Printify AI generators](https://printify.com/knowledge-hub/ai-tshirt-generators-for-pod/) · [Printify UK totes](https://printify.com/custom-tote-bags/uk/) · [SME Compare UK POD](https://smecompare.co.uk/compare/print-on-demand) · [Printful UK t-shirt printing](https://www.printful.com/uk/t-shirt-printing) · [Printful UK pricing](https://www.printful.com/uk/pricing) · [businessprices.co.uk](https://www.businessprices.co.uk/?p=1325) · [Fourthwall vs Printful](https://fourthwall.com/compare/fourthwall-vs-printful) · [Fourthwall vs Spring](https://fourthwall.com/compare/fourthwall-vs-spring-teespring) · [Fourthwall vs Spring (review)](https://ecommerce-platforms.com/articles/fourthwall-vs-spring) · [Teemill on Shopify](https://apps.shopify.com/teemill?locale=nb) · [Teemill (Listicler)](https://listicler.com/tools/teemill) · [Teemill (European Stack)](https://europeanstack.pages.dev/software/teemill) · [Everpress how it works](https://everpress.com/how-it-works) · [Everpress on Shopify](https://apps.shopify.com/everpress) · [Redbubble excess markup fee](https://blog.redbubble.com/2025/08/excess-markup-fee-explained/) · [Redbubble payment help](https://help.redbubble.com/hc/en-us/articles/202270799) · [Redbubble/TeePublic FAQ](https://help.redbubble.com/hc/en-us/articles/360018630251-Redbubble-and-TeePublic-FAQs) · [Kittl](https://www.kittl.com/create/t-shirts) · [Inkedjoy UK POD prices](https://inkedjoy.com/blog/best-uk-print-on-demand-companies) · [PODProfitCheck](https://podprofitcheck.org/articles/printify-profit-calculator.html)
- Payments: [Stripe UK pricing](https://stripe.com/gb/payments/pricing)
- VAT: [HMRC: marketplace operators](https://www.gov.uk/guidance/charging-vat-when-goods-are-sold-if-youre-an-online-marketplace-operator) · [Extending marketplace liability (consultation)](https://gov.uk/government/consultations/extending-online-marketplace-liability-to-combat-non-compliance/extending-vat-online-marketplace-liability-to-combat-non-compliance) · [ICAEW response 2026](https://www.icaew.com/-/media/corporate/files/technical/icaew-representations/2026/icaew-rep-057-26-extending-vat-online-marketplace-liability-to-combat-non-compliance.ashx) · [VATA 1994 s.5A](https://legislation.gov.uk/ukpga/1994/23/section/5A/data.html) · [VAT threshold (ICAEW, 2026)](https://www.icaew.com/insights/tax-news/2026/may-2026/hmrc-reminds-businesses-to-register-for-vat) · [Xero VAT thresholds](https://www.xero.com/uk/guides/vat-registration-thresholds/)
- Copyright: [GOV.UK report on copyright and AI](https://www.gov.uk/government/publications/report-and-impact-assessment-on-copyright-and-artificial-intelligence/report-on-copyright-and-artificial-intelligence) · [HSF Kramer](https://www.hsfkramer.com/notes/ip/2026-03/uk-government-report-on-copyright-and-ai-concludes-more-evidence-is-needed-although-s9-3-cdpa-could-go) · [Bird & Bird](https://www.twobirds.com/en/insights/2026/uk/copyright-,-a-,-aiin-the-uk-the-debate-rolls-on) · [CREATe](https://www.create.ac.uk/blog/2026/06/12/copyright-protection-of-prompted-generative-ai-outputs-in-the-united-kingdom-a-preliminary-taxonomy/)
- Product safety: [Product Regulation and Metrology Act 2025](https://www.legislation.gov.uk/ukpga/2025/20) · [Browne Jacobson](https://www.brownejacobson.com/insights/retail-law-roundup-august-2025/product-regulation-and-metrology-act-2025-online-marketplace-retailers) · [Lewis Silkin](https://www.lewissilkin.com/en/insights/2025/07/22/product-regulation-and-metrology-act-2025-becomes-law-102kuyo)

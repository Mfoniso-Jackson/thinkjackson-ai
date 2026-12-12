# Differentiation playbook

*How the platform becomes distinctive, valuable and worth pursuing, and how to find out cheaply
whether it is. Builds on MARKET-RESEARCH.md. Numbers marked **(assumption)** are starting
hypotheses to calibrate in the pilot, not forecasts.*

---

## 1. The thesis

On their own, AI design, creator stores and UK print-on-demand are commodities. Printify,
Fourthwall, Teemill and Printful each cover one or more of them, so a combination of them is
easy to copy. The platform has to own something they don't:

> **Fan-designed merch drops.** A creator sets a theme. Their fans submit ideas, AI turns them
> into print-ready designs, the community votes, and the winners go on sale as a time-limited
> drop, printed and shipped in the UK.

**One-line pitch:** *"Your fans design it, AI makes it print-ready, and it ships from the UK in
days."*

Why this rather than "AI merch, but easier":

| Creator problem | How drops solve it |
| --- | --- |
| "I don't know what merch to make" (the blank-page problem) | The audience suggests ideas and votes; the creator only curates |
| "My merch doesn't sell" | Demand is tested before launch: voters are pre-qualified buyers |
| "Promoting merch feels salesy" | The drop is content: weeks of posts, votes, reveals and a countdown |
| "Fans want a closer relationship" | Contributors are credited, and the winners are rewarded |
| "Generic POD merch looks cheap" | Print quality is guaranteed (§3.2), and limited editions feel collectible |

**Why now:**
- AI image costs are pennies per image.
- UK creators earn mostly from brand deals (£966m in 2025) and want income that doesn't depend
  on advertisers.
- Redbubble's 2025 fee changes pushed sellers to look elsewhere.
- The large incumbents (Printify, Fourthwall, Teemill) are built around the seller designing
  alone. Smaller players already run community design, though. See §1a.

## 1a. Prior art: this concept is not new

Checked December 2026. Fan-designed merch already exists in several forms:

| Player | What it does | Overlap |
| --- | --- | --- |
| [Threadless](https://en.wikipedia.org/wiki/Threadless) (since 2000) | Community submits designs, votes, winners printed; designer royalties. Moved towards artist shops in 2015; brought design challenges back in 2025 | The original submit, vote and print model |
| [FanMerch](https://www.fanmerch.app/) | Creator posts a brief, fans submit and rate, creator picks the winner; 75/25 creator/fan split | **Very close:** the creator-specific fan design loop |
| [PimpMyDrop](https://pimpmydrop.com/) | Communities submit, vote and buy; top designs produced in the next drop; AI allowed | **Very close:** the community drop loop |
| [Crowd Collabs](https://www.crowdcollabs.com/) | Fans design official artist merch, artists approve, profits are split | Close (music artists) |
| [Catawampus](https://www.catawampus.io/for-brands) | Fans type a prompt, AI generates in the brand's style, fans compete on a leaderboard | **The AI prompt mechanic,** aimed at brands |
| [Man City × PUMA AI Creator](https://www.mancity.com/news/club/man-city-launch-fan-vote-for-202627-third-kit-with-puma-ai-creator-63873309) | Fans designed a kit with AI; shortlist of ten, then a public vote | Shows the mechanic works at brand scale |

**What this means:**
- The concept is **validated** (others run it) but **not novel**, and not defensible on its own.
- Differentiation has to come from execution:
  - UK-native operations
  - print quality guaranteed
  - better economics and payouts for creators
  - small-creator and grassroots-community focus
  - a best-in-class drop experience
- Before Gate G1, study these players: traction, pricing, reviews, and why creators leave.
  Interview creators who have tried them. Not verified: their size, UK presence, current terms,
  and whether they are still active.

## 2. The drop loop

```
Theme  ──►  Fan submissions  ──►  AI turns them into  ──►  Creator      ──►  Fan vote
(creator)   (prompts, sketches,   print-ready designs      curates           (shareable:
            phrases)              (§3.2)                   a shortlist        "vote for mine")
                                                                               │
   ┌───────────────────────────────────────────────────────────────────────────┘
   ▼
Timed drop  ──►  Orders  ──►  Production and   ──►  Credits and   ──►  Encore
(72h–7 days,                  UK delivery           rewards            (reissue the best;
 countdown)                   (Printify)            (winners,          next theme)
                                                     top voters)
```

Each step is designed to bring in people and data:
- **Submissions and votes bring in new visitors.** A fan who submits a design shares it to get
  votes, so every participant becomes a promoter.
- **Voters become a warm launch list.** They get the "your pick won, the drop is live" message.
- **Every drop produces data:** which themes, styles and products convert for which audiences.
  That feeds §3.3.
- **Encores make use of proven designs.** Winning designs return as evergreen catalogue items or
  reissued limited runs.

**Rules that keep it safe and fair:**
- Every submission goes through the existing content and IP screen. The creator approves the
  shortlist, so nothing is published without a human check.
- Contributors accept a licence when they submit. Because UK copyright for purely AI-generated
  work may be removed (MARKET-RESEARCH §5), rights are handled by **contract, not by relying on
  copyright**. The contributor grants the platform and the creator a licence and is credited.
- Rewards for winners, such as a free item or a small fixed bonus per sale, go through the
  earnings ledger.
- Voting is free and needs no purchase, so drops are not lotteries or paid prize promotions.
  Have the contributor terms and any prize mechanics checked by a lawyer before the public beta.

## 3. Five layers that make it harder to copy

Any one layer can be copied. Together, and reinforcing each other, they are much harder to
replicate.

### 3.1 Community engagement (primary)
The participation history (who submitted, voted and bought, and in which drops) builds up for
each creator over time. A competitor can copy the voting *feature* but not a creator's
participation history. Creators can always export their own buyer and contributor lists. Being
trustworthy matters more than lock-in.

### 3.2 Guaranteed print quality
This answers the biggest weakness of AI merch, blurry prints (DECISIONS.md Q-01). The pipeline:
- AI upscaling to the target pixel size
- a background-removal and clean-edge pass
- the resolution and placement check (built in Sprint 1)
- a mockup reviewed before publication

Then make the **public promise**: *"If it doesn't print sharp, we reprint it free."* Measure
reprint rates per pipeline version so the promise stays affordable.

### 3.3 Knowing which designs sell
Every theme, submission, vote and sale is labelled data that no generic AI tool has. Use it to:
- suggest themes ("music creators' summer themes convert 2× on tees")
- rank submissions before the vote
- steer generation towards styles that sell

This only becomes valuable at scale, but start collecting it from the first drop (§8).

### 3.4 UK operations
- GBP throughout
- UK production and 2–3 day delivery
- VAT handled by the platform as seller of record
- traceability ready for the new marketplace product-safety duties
- local support

These count for most with UK communities (clubs, schools, charities), who distrust slow
overseas shipping.

### 3.5 Creator trust
- **Earnings shown upfront.** Before launching, the creator sees "you earn £X per tee".
- **Weekly payouts once the structure is approved.** That is a direct contrast with the slow
  payouts and fee surprises reported for Spring and Redbubble.
- **A public, versioned fee schedule.** Never change creators' earnings without notice.
  Redbubble's 2025 changes show what happens when you do.

## 4. How the platform makes money

| Revenue line | Mechanism | When |
| --- | --- | --- |
| **Product margin** (core) | Platform price = supplier cost + platform margin. The creator sets retail above it and keeps the difference | MVP |
| **Drops Pro** subscription | Unlimited drops, custom domain, analytics, early access to themes. About £9–15/mo **(assumption)** | After 20+ active creators |
| **Sponsored drops** | A brand sponsors a creator's community drop (a branded theme, the brand covers prizes) and pays a fee. This taps the £966m UK creator-partnership market with something new, not banner ads | After a proven case study |
| **Community and group orders** | Clubs, schools and charities run drops to raise funds; bulk orders get volume pricing | Second segment |
| **AI credits** (consumer journey) | Personal one-off designs beyond a free allowance | Release 1.1, per PRD |
| **Encore and evergreen catalogue** | Winning designs stay on sale, and earn more each time they sell | Automatic once there is catalogue |

**Illustrative drop economics (assumptions to test):** a creator with 20,000 followers →
2% take part (400 people) → 10% of them buy → **40 orders** × £30 average order = £1,200
revenue. At about £7 platform contribution per order, that is **about £280 per drop**. Three
average drops hit the PRD's 100-order target. The model works when creators run drops
**repeatedly** (monthly or quarterly), so how often creators repeat a drop is the metric to
watch most closely.

## 5. Go-to-market

**Beachhead:** UK creators with 5,000–100,000 followers and an engaged community: podcasts,
YouTubers, Twitch streamers, niche Instagram and TikTok accounts. Pick 2–3 niches with strong
in-jokes and identity, for example football fan channels, running and cycling clubs, book and
music podcasts, and gaming. **(Assumption: validate in the interviews.)**

**Second segment:** clubs, schools, charities and local events. Fundraising drops, simple
designs, clear deadlines.

**Tactics:**
1. **Founding creator programme.** Ten hand-picked creators, with each drop set up personally,
   a better earnings rate locked in for 12 months, and their names on the launch.
2. **Every drop is a launch event.** Provide ready-made social assets: "submit your idea",
   "vote now", the winner reveal, the countdown, and the "it's here" unboxing.
3. **Fans recruit for us.** Contributors share their entries for votes, and the voting page
   shows how the platform works with a "start your own drop" link.
4. **Case studies over ads.** Publish real numbers from each successful pilot drop (with
   permission). Paid acquisition comes later, if at all.
5. **Win over Redbubble sellers.** Offer an easy way to move their existing designs into an
   evergreen shop, which gives them a reason to try drops.

## 6. Test gates and kill criteria

Prove the drop loop **manually before building it**. Each gate must pass before the next one
is funded.

| Gate | Test | Pass | Kill or pivot if |
| --- | --- | --- | --- |
| **G1: Problem** (weeks 1–2) | 15 creator interviews, with landing-page A/B: "fan-designed drops" vs "AI merch shop" | 8+ of 15 would run a drop. Drops page converts 1.5× the other | Fewer than 5 of 15, or no difference between the pages: fall back to positioning #2 (guaranteed quality) or #3 (communities) from the earlier analysis |
| **G2: Loop** (weeks 3–8) | **Concierge pilot:** 3 creators run one drop each, with submissions via form, AI and curation done by the team, voting via a simple page, and orders through a basic checkout and Printify | Average **≥ 2% participation** and **≥ 25 orders per drop**, and **2 of 3 creators want another drop** | Participation under 1%, or under 10 orders per drop |
| **G3: Repeat** (months 3–4) | 10 founding creators, second drops | **≥ 60%** run a second drop; contribution ≥ £5 per order; reprint rate ≤ 3% | Under 30% repeat (drops don't recur, so the economics don't work) |
| **G4: Scale signal** (months 5–6) | Self-serve drops on the product | Creators launch drops without help; at least one sponsored drop sold | No self-serve uptake |

The "pass" thresholds are **(assumptions)**. Set them before the pilot and don't move them
afterwards.

**Is it worth pursuing?** The downside is small and the information is valuable. G1 and G2 cost
weeks and a few hundred pounds in samples and supplier costs, and most of the platform built in
Sprints 0–1 is reused whichever way the gates go. Pursue it **if G2 passes**. If G1 or G2 fails
clearly, the same platform can switch to positioning #2 or #3 without starting again.

## 7. Roadmap changes

| Sprint | Original plan | Revised plan |
| --- | --- | --- |
| 2 | Product studio and mockups | Product studio and mockups, **plus the print-quality pipeline** (upscaling, background clean-up, check) |
| 3 | Storefronts and collections | Storefronts, **plus Drops**: themes, submissions, moderation queue, creator shortlist, voting, countdown, contributor credits |
| 4 | Checkout and fulfilment | Same, **plus drop close** (stop orders at the deadline, release winner rewards to the ledger) |
| 5 | Admin and reliability | Same, **plus drop analytics** (participation, conversion, repeat rate) and the reprint-guarantee workflow |

**Run the G2 concierge pilot in parallel with Sprint 2, before building Sprint 3's drop
features.** The pilot sets their requirements.

**New data model** (Sprint 3 migration, sketch):
- `drops` (creator, theme, status: draft → submissions → voting → live → closed, deadlines)
- `drop_submissions` (contributor, prompt or upload, generated design, moderation state,
  licence accepted at)
- `drop_votes` (one per voter per drop; requires an account, with rate limits)
- `drop_entries` (shortlisted designs → products)
- `contributor_rewards` (linked to `earnings_ledger`)

**New functional requirements** (to add to the PRD as FR-090+):
- creators open and close a drop with themes and deadlines
- fans submit ideas, screened by the content policy
- creators shortlist the submissions
- signed-in fans vote once per drop
- the storefront shows a countdown and closes on time
- winners are credited and rewarded
- drop analytics

## 8. Instrument from day one

Even before Drops exist, record these on every relevant event, so the data in §3.3 starts
building:
- **Generation:** prompt, style, accepted or rejected, saved or discarded (partly done: the
  `generations` and `designs` tables)
- **Product:** category, colour, price, mockups viewed
- **Storefront:** views, add-to-basket, purchases by design and style
- **Drops (from the pilot):** participants, submissions, votes, conversion by design
- **Quality:** reprint requests linked to the pipeline version and design

## 9. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Fans don't take part | Gate G2. Fall back to quality-led or community-group positioning |
| IP infringement in fan submissions | Content screen, creator shortlist and admin review before publication; notice-and-takedown process; contributor licence terms |
| Moderation load grows with volume | Automated screening first, then creator curation; human review only on the shortlist |
| Direct competitors already exist (§1a), and a large player (for example Fourthwall) could add voting | Compete on execution in UK niches: the participation history (§3.1), the quality promise (§3.2) and UK operations; learn from competitors' reviews; drop the idea if G1 shows creators are happy with existing tools |
| Low-cost reprints get expensive | Pipeline quality gates; track reprint rate per version; limit the guarantee to manufacturing and print issues |
| Legal setup of prizes and promotions | Free voting with no purchase needed; legal review of the terms before the public beta |
| Creators run one drop and stop | Encore and evergreen catalogue, suggested themes, a planned drop calendar, and Drops Pro pricing that rewards consistency |

## 10. The next 30 days

- [ ] Confirm the positioning (this document) and record it in DECISIONS.md
- [ ] Write the interview script and landing-page variants; recruit 15 creators (G1)
- [ ] Get real Printify UK quotes for 4 products; order prints of upscaled AI designs (Q-01)
- [ ] Choose 3 pilot creators; design the concierge drop flow (form, curation, voting page)
- [ ] Draft the contributor licence and drop terms for legal review
- [ ] Start Sprint 2 with the print-quality pipeline in scope

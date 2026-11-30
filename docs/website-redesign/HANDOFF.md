# QuoFast website redesign — "A+ Blueprint Pro+" — handoff for Claude Code

Rebuild **quofast.app** (repo `dncfwork/quofast-site`) to match this design. Every page, every button
destination and every state is in `source/`. Read this file fully first, then open the matching
`source/*.dc.html` for each page you build.

## 0. What's in this folder

| Path | What it is |
|---|---|
| `HANDOFF.md` | This spec: rules, design system, page inventory, every interaction, copy rules |
| `source/*.dc.html` | Design source of every page and state (HTML + inline CSS + a small JS class with the state logic). **Source of truth** for spacing, sizes, colours, copy and animation timings |
| `source/State_*.dc.html` | "What happens when you click" states. Each one imports a page with an initial state (e.g. `init-dl`, `init-lang="bm"`, `init-scene`) — they are not pages to build, they show the target look of a modal/state |
| `source/canvas.json` | Board list and titles (index only) |
| `assets/badge-app-store.png`, `assets/badge-google-play.png` | Official store badges (use as-is, do not redraw or recolour) |
| `assets/qr-app-store.svg`, `assets/qr-google-play.svg` | QR codes pointing to the two store listings (used in the download modal) |
| `assets/logo-on-dark.svg`, `assets/logo-on-light.svg` | Logo mark. Prefer the repo's own `assets/img/logo-mark.svg` if it differs |

### How to read a `.dc.html`
Markup is inside `<x-dc>`. `<helmet>` holds fonts + global CSS/keyframes. `{{name}}` is a value from
`renderVals()` in `class Component` at the bottom. `<sc-for list="{{rows}}" as="r">` = loop,
`<sc-if value="{{x}}">` = conditional, `<dc-import name="X">` = embed page X, `<a href="X.dc.html">` =
link to page X (map to the real URL, §3). Treat it like a React component written in HTML and
translate it to the site's stack — **don't ship the `.dc.html` files or `support.js`**.
`/_blob/<id>` image URLs in the source = the two store badges in `assets/`.

## 1. Ground rules

1. Follow the repo's own conventions (AGENTS.md / CLAUDE.md / README if present). Keep it a fast static site.
2. **Keep existing URLs** (SEO): `/`, `/quotation-generator.html`, `/invoice-generator.html`,
   `/contoh-sebut-harga.html` (BM quotation generator), `/contoh-invois.html` (BM invoice generator),
   `/privacy.html`, `/terms.html`. Keep titles/meta descriptions, canonical, hreflang EN↔BM, sitemap.
3. **New pages:** `/how-it-works.html`, `/features.html`, `/why-quofast.html`, `/pricing.html`, `/faq.html`.
4. **Remove competitor comparisons.** Delete `/quofast-vs-bookipi.html` and `/quofast-vs-bukku.html`,
   301-redirect them to `/` (or `/why-quofast.html`), remove them from the sitemap and every internal link.
   The site must not compare QuoFast with any other named app.
5. **Privacy promises stay true:** generators run 100% in the browser, nothing uploaded, no account,
   draft saved in `localStorage` only, PDF via the browser print dialog ("Save as PDF"). Analytics stays
   cookie-less (Cloudflare Web Analytics). No new trackers, no ad pixels.
6. **Pricing facts (do not change):** one plan — **RM 29.90 / month (100 document scans a month)** or
   **RM 199.90 / year (200 scans a month, "Best value · save 44%", ≈ RM 16.66/month)**. 7-day Pro trial,
   no card, starts at the **first send or first scan**. After the trial, sending and scanning stop;
   drafts, documents and receipts stay viewable and exportable. There is **no "Free plan" tier** on the site.
7. Store links: App Store `https://apps.apple.com/my/app/quofast-quote-invoice/id6797022510` ·
   Google Play `https://play.google.com/store/apps/details?id=com.quofast.app`. App Store badge first.
8. Accessibility: real `<button>`/`<a>`, focus styles, `aria-label` on icon buttons, 44px touch targets,
   text contrast ≥ 4.5:1, `prefers-reduced-motion` disables all animation (already in the source CSS).
9. Responsive: pages are designed at 1440 wide with fluid, wrapping layouts — make every page work down to 360px
   (stack columns, wrap nav into a menu button, tables scroll horizontally).

## 2. Design system

### Colour
- Navy surface (hero, closing CTA, featured cards): `#050E2B` + blueprint grid
  `linear-gradient(rgba(120,170,255,.08) 1px,transparent 1px)` ×2 at `40px 40px`, plus a soft radial glow
  `radial-gradient(ellipse 60% 55% at 72% 42%, rgba(31,98,255,.32), transparent 70%)` (class `.grid-d` / `.navy`).
- Primary cobalt `#0A4CE6` (buttons, links, accents) · hover `#0836A8` · accent cyan `#7FD4FF` (on navy).
- Ink `#0B1630` · body text `#47546E` · muted `#6A7690` · on-navy text `#C3CFEA` / `#AFC0E8`.
- Lines `#DCE3F0` / `#E6EBF5` / `#EEF2F8` · soft background `#F7F9FD` · blue tint `#EEF3FF`.
- Status: paid `#E9F8EF`/`#12643A` · unpaid `#FFF4E0`/`#8A4B00` · overdue `#FDECEC`/`#A1261F`.
- WhatsApp green `#1FA855` (only for WhatsApp actions).
- Light blueprint section background (`.grid-l`): `#F7F9FD` + `rgba(10,76,230,.06)` 40px grid.

### Type
- Headings: **Space Grotesk** 700, tight tracking (−0.03 to −0.045em). H1 80px/0.98 on home, 66px on inner pages; H2 44–56px.
- Body/UI: **Inter** 400–700 (15–20px body, 12–13px labels, labels in caps use letter-spacing .1–.12em).
- Logo wordmark and the in-phone app UI: **Sora** 700/800. 中文 copy: **Noto Sans SC**.

### Logo
Q-ring mark (cobalt on light / white on navy) with the teal bolt `#14C6B3`, wordmark `QUO` + `FAST`
(`FAST` = `#5EEAD4` on navy, `#14B8A6` on light), Sora 800, letter-spacing 2px. See `assets/`.

### Shape, elevation, buttons
- Radii: cards 22–26px, small cards 14–18px, buttons 10–12px (nav/CTA), pills 99px.
- Primary button: solid `#0A4CE6`, white text 700, radius 12, glow `0 10px 30px -8px rgba(10,76,230,.8)`;
  secondary: 1.5px ink border or white-on-navy outline. Press = scale .97, hover = lift 2px.
- Cards on white: 1px `#DCE3F0` border, hover lift 6px with soft blue shadow (`.card`).

### Motion (all in the source `<helmet>`; keep timings)
- Page load: `.r` rise (opacity + translateY 18px, .6–.7s `cubic-bezier(.2,.8,.2,1)`) staggered with `.d1–.d6`.
  Hero H1 lines blur-in. Hero visual `.lift` (rise + scale .96→1).
- Scroll reveal `.sv`: CSS scroll-driven `animation-timeline: view()` inside `@supports`; without support,
  content simply shows. Don't add a JS scroll library.
- "LIVE" chip pulses (`ring`), primary CTA has a periodic shine sweep (`.shine`), trades marquee scrolls (`.marq`, pauses on hover).
- Numbers count up (ease-out cubic ~1s) and "bump" (scale 1.06–1.08) when they change.
- Respect `prefers-reduced-motion` (everything off).

## 3. Page inventory (source → URL)

| Source | URL | Notes |
|---|---|---|
| `BlueprintPlus.dc.html` | `/` | Home. §4 |
| `HowItWorks.dc.html` | `/how-it-works.html` | 3 steps with phone/A4 mocks, "A typical job" timeline, "And after that", CTA |
| `Features.dc.html` | `/features.html` | 8 feature sections with in-page chips (#quote, #paid, #scan, #tax, #brand, #report, #lang, #trust) |
| `WhyQuoFast.dc.html` | `/why-quofast.html` | "The old way vs QuoFast" table, 6 reasons, "Built for" trades, CTA. No competitor names |
| `Pricing.dc.html` | `/pricing.html` | Monthly + Yearly cards, trial timeline, "What's included" table, billing Q&A (all open) |
| `FAQ.dc.html` | `/faq.html` | 4 categories, **all answers expanded**, search box (filter questions client-side), contact card |
| `QuoteGen.dc.html` | `/quotation-generator.html` + `/contoh-sebut-harga.html` (BM) | §5 |
| `InvoiceGen.dc.html` | `/invoice-generator.html` + `/contoh-invois.html` (BM) | §5 |
| `Privacy.dc.html` | `/privacy.html` | Layout only — see §6 |
| `Terms.dc.html` | `/terms.html` | Layout only — see §6 |

Shared on every inner page: sticky white header (logo → `/`, nav: How it works · Features · Why QuoFast ·
Pricing · Free tools (→ quotation generator) · FAQ, current page underlined in cobalt, "Download free"
button → download modal), navy closing CTA with both badges, footer links (all pages above +
generators + Privacy + Terms + `mailto:support@quofast.app`).

## 4. Home (`BlueprintPlus.dc.html`) — section by section

1. **Navy hero** with nav (logo, 6 nav links → pages above, EN/BM/中文 switch with sliding white pill,
   "Download free" white button → download modal).
   - Left: "LIVE · Now on App Store & Google Play" chip, H1 "Quote on the spot. / Invoice when it's done."
     (2nd line cyan), sub-copy, **App Store + Google Play badges** (real store links), "See how it works →"
     (→ `/how-it-works.html`), 3 ticks (No card needed · Cancel anytime · 7 days of Pro free).
   - **Language switch** swaps hero copy only (strings in `renderVals()` → `T.en/bm/zh`); re-plays the H1
     blur-in. See `State_LangBM`, `State_LangZH`. Persist choice in `localStorage`.
   - Right: **two-phone app demo** (see §4.1).
   - Stats strip: < 1 min · 1 tap · 3 languages · 0 ads/trackers.
2. "BUILT FOR" marquee of trades.
3. "The quote that wins the job is the one that arrives first." + 3 numbered steps (3rd card cobalt).
4. Feature bento (quote→invoice, who owes you, document scanner, SST/tax & currencies).
5. "Why QuoFast" table — header "THE OLD WAY" vs "QUOFAST" (no app names).
6. **Pricing:** Monthly (white) + Yearly (navy, "Best value · save 44%") cards, both "Start 7-day free trial"
   → download modal; 3-step trial strip below.
7. **Free tools:** two big cards (quotation generator, invoice generator) with tilted A4 mini-previews → generator pages.
8. FAQ accordion (one open at a time, "+" rotates to "×").
9. Navy closing CTA with badges + footer.

**Download modal** (`State_Download`): opened by every "Download free" / "Start 7-day free trial" button on
every page. Dimmed blurred backdrop; card with "GET THE APP", title "Get QuoFast on your phone", two columns
(iPhone QR + App Store badge, Android QR + Google Play badge), ticks row; close × (also Esc and backdrop
click; trap focus). On a phone (UA/viewport < 768px) skip the modal and link straight to the right store.

### 4.1 Hero two-phone demo (decorative, `aria-hidden`, honours reduced motion)
Re-creates the app's redesigned Invoices tab (Cobalt Blueprint 2.0). Two phone frames (`#0B1630`, rounded):
- **Back phone** (290×620, rotated −8°, left): "New invoice" editor — client card *Menara Prima Sdn Bhd*,
  3 items appear one by one (Install 1.5HP inverter aircond RM 1,450 · Copper piping 15 ft × RM 18 = RM 270 ·
  Bracket, trunking & drainage RM 180), SST 8% switch turns on, floating total bar counts up to **RM 2,052.00**,
  tap ripple on "Send".
- **Front phone** (330×712, right): Invoices tab — gradient "Outstanding" card counting to **RM 9,230.00**
  (Collected RM 4,300.00 · 32%), filter chips, rows (Aisyah Rahim RM 5,200 Overdue · Devi Suppiah RM 1,980
  Partially paid 50% · Menara Prima INV-2026-032 RM 3,040 Unpaid · Restoran Seri Klang RM 2,450 Paid),
  "New invoice" button, 5-tab bar with raised Scan button.
- **Loop:** scene 0 (4.3s) = editor fills + outstanding counts up → scene 1 (3.8s) = floating card
  "✓ Invoice sent · RM 2,052.00 · just now" pops in at the left, a new row **INV-2026-035 · Menara Prima ·
  RM 2,052.00 · Unpaid · Due 14 Dec** slides in at the top of the list with a cobalt ring, outstanding bumps to
  **RM 11,282.00** (28%) → repeat. See `State_Phone1` for scene 1. Pause when the hero is off-screen.

## 5. Free generators (`QuoteGen`, `InvoiceGen`)

Layout: navy hero (breadcrumb, H1, sub, trust chips, Quotation | Invoice tabs → the other generator) →
two columns on `#F7F9FD`: **form** (left) and **sticky live A4 preview** (right, with EN/BM toggle).

Form sections (numbered cards):
1. Your business — name, address, phone, email, **Business reg. no. (optional)**, **Tax reg. no. (optional)**.
2. Client / Bill to — name, address, phone, email.
3. Details — number (QT-/INV-), issue date, valid until / payment due, **Currency** `<select>`:
   MYR RM · SGD S$ · IDR Rp · THB ฿ · PHP ₱ · VND ₫ · BND B$ · CNY ¥ · HKD HK$ · TWD NT$ · INR ₹ ·
   AUD A$ · NZD NZ$ · AED · GBP £ · USD US$ · EUR € · **Other — type your own** (shows a "Currency symbol"
   input). IDR, VND, TWD show no decimals; all others 2.
4. Items — rows of description / qty (decimals allowed) / unit (free text) / unit price, × to remove, "+ Add item".
5. Discount & tax (+ "Deposit already paid" on invoice) — "Charge tax on this …" checkbox; when on:
   **Tax name** (free text) + **Rate (%)** (free number) + quick-fill chips SST · GST · VAT · PPN.
6. Quotation: Terms & conditions list (edit, remove, add). Invoice: How to pay you (bank, account name,
   account number) + Notes (textarea).

Preview (A4, white, cobalt accent): business block, big title (QUOTATION / INVOICE, BM: SEBUT HARGA / INVOIS),
number + dates, bill-to, item table, subtotal, discount, `<tax name> <rate>%`, deposit (invoice), total bar
("TOTAL" / "AMOUNT DUE" / "BALANCE DUE" when a deposit exists), terms or payment details + notes,
"THANK YOU FOR YOUR BUSINESS". Totals bump on change.

Buttons: **Download PDF** → `window.print()` with a print stylesheet that prints only the A4 preview
(A4, no margins/headers), then show the "Your PDF is ready" modal (`State_QGenPDF`, `State_IGenPDF`) with the
app nudge ("Making these often?" + badges, "Maybe later"). **Clear and start again** resets the form.
"Switch to an invoice/quotation →". Header "Download free" → app download modal.

**EN/BM:** the toggle swaps every label/heading/FAQ to BM (`State_QGenBM`, `State_IGenBM`). On the real site
the BM state lives at `/contoh-sebut-harga.html` and `/contoh-invois.html` (same tool, BM default, own
title/meta, hreflang pair). Keep the SEO sections (how-to checklist, "About this generator", FAQ) in both languages.

Persist the whole draft in `localStorage` (per generator) and restore on load.

## 6. Legal pages
Use the **existing full legal text** from the current `privacy.html` / `terms.html` — the design source only
has shortened summaries for layout. Layout: navy hero (title, "Effective <date>", languages, support email),
sticky contents list on the left, numbered sections on the right, "Questions?" card.
**Terms §4 "Free plan" is out of date** (it still describes limited free deliveries). Leave a TODO and tell
the owner — the owner must supply the new wording for the 7-day trial. Don't invent legal text.

## 7. Copy notes / to confirm with the owner
- Features page lines to confirm the app really does them: automatic document numbering, partial payments,
  switching language in Settings.
- Home & Features list 6 currencies (MYR, SGD, USD, IDR, GBP, EUR) while the generators offer 17 —
  ask the owner whether the marketing pages should say 16 countries/currencies (the app redesign supports 16).
- No fake testimonials, ratings or user counts anywhere.

## 8. Suggested build order (each step shippable)
1. Tokens, fonts, logo, shared header/footer/download modal, motion CSS.
2. Home (incl. two-phone demo, language switch).
3. Pricing, How it works, Features, Why QuoFast, FAQ.
4. Generators (EN + BM routes, print CSS, localStorage).
5. Legal pages (original text), redirects for the removed comparison pages, sitemap, meta, hreflang.
6. QA: 360/768/1024/1440 widths, keyboard + screen reader pass on modals and accordions, reduced motion,
   Lighthouse ≥ 90, generators work offline after first load and print a clean single A4 page.

# Image rights ledger: zeus.nexamint.tech

Every visual asset in `index.html`, where it came from, and the rights basis
for showing it publicly. Rule: if the source is unknown, the image does not
ship until Zeus confirms it. Last reviewed 2027-01-01 (legal checklist pass).

## Own assets

| Asset | Where | Source | Rights basis |
|---|---|---|---|
| Pixel avatar of Zeus (black background, waist-up) | Nav brand chip, favicons (32/512/apple-touch), OG image | Zeus's own avatar, supplied by Zeus | Own likeness, own asset |
| Hero portrait photo (black and white, 1220x2169) | Hero | Photo of Zeus, supplied by Zeus | Own likeness. Photographer not documented: see unknowns |
| Minty sprite sheet (128x256 PNG, embedded twice in CSS) | Roaming Minty, OG image | NexaMint mascot, references supplied by Zeus 2026-12-24 | Own mascot |
| Minty SVG (code-drawn) | TV intro | Drawn in code for this page | Own |
| NexaPyaw logo (192x192 WebP) | NexaPyaw card mock | Own product logo | Own |
| MedTrack meeting photo (1280x720 WebP) | Also live, MedTrack featured card | Zeus's meeting photo, supplied 2026-12-28 | Faces approved for public use by Zeus 2026-12-28. Business cards on the table blurred in the published version |
| OG share image (`og-image.png`, 1200x630) | Social previews | Generated with PIL from the pixel avatar and Minty sprite above, Noto Sans text | Own assets; Noto Sans is SIL OFL licensed |

## Product screenshots

| Asset | Where | Source | Rights basis |
|---|---|---|---|
| Restaurant POS screenshots x7 (WebP): table map, cashier, kitchen, reports, token display, admin menu, receipt designer | Selected Work slider | Screenshots of Zeus's own NexaMint Restaurant POS | Own product. Menu item photos and numbers inside them: see unknowns |

## Code-drawn illustrations (no external images)

- General POS checkout mock: sample items and prices are illustrative demo
  content drawn in HTML/CSS, not a real shop's data.
- NexaPyaw pill mock, before/after compare panels, TV intro: HTML/CSS/SVG
  drawn for this page.
- Tech stack marquee: text only, no third-party logos.
- No stock photos, no fake client logos, no review avatars anywhere on the page.

## Third-party code and fonts

| Item | Use | Licence note |
|---|---|---|
| GSAP 3.13.0 + ScrollTrigger + SplitText (jsDelivr CDN) | Scroll and headline animation | GreenSock standard no-charge licence; free for this use, not MIT. No licence file in repo. SRI hashes not yet added: follow-up |
| Archivo, IBM Plex Mono (Google Fonts CDN) | Page fonts | SIL OFL. Loaded from Google CDN, so visitor IPs reach Google; self-hosting is the planned fix |

## Unknowns to confirm (do not invent rights)

1. Hero portrait: who took the photo, and is public portfolio use agreed
   with the photographer if it was not Zeus or family?
2. Menu item photos inside the Restaurant POS cashier screenshot (burger,
   cakes, pizza, Coca-Cola and Pepsi bottles): source unknown. If they were
   downloaded rather than photographed or licensed, replace them with own
   photos before a public sales push. Visible third-party trademarks
   (Coca-Cola, Pepsi) appear as menu items.
3. Reports screenshot numbers (revenue, profit, order count): confirm these
   are test-tenant demo data, not a real shop's results. If demo, consider a
   "demo data" caption so the numbers cannot read as a business claim.
4. A duplicate copy of the pixel avatar data URI sits inside a CSS comment
   in `index.html` (about 160 KB of dead weight). Safe to delete in a
   cleanup pass; not a rights issue.

## Process

New image on this page: add a row here in the same PR, with source and
rights basis. Meeting or customer photos need explicit permission for faces
and blurred private details (cards, phone numbers) before publishing.

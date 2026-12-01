# Parkview Dental — design notes for the rebuild

Written before any code, per the design research in
`~/workspace/research_notes/design-mastery-20261201/` (report §2 method,
direction-parkview.md). This file is the brief the build is checked against.

## Subject inventory — facts only this clinic has

- Prices printed up front, in writing, good for 90 days: cleaning $120,
  kids under 12 $75, checkup $85, emergency $65 (credited to same-day
  treatment), filling $180–$260, crown $950, root canal from $780,
  extraction $220–$340, whitening $450, night guard $380, implant + crown
  from $3,200, Invisalign + implant consults free.
- 2418 South Lamar Blvd, Austin — the green door, next to the pharmacy.
- Open since 2011. Four dentists, two hygienists, Rosa at the front desk.
- Forty-minute cleanings, not fifteen. Two emergency slots every weekday.
- Ten insurers billed directly, named.
- The honest 4.4 Google rating, computed from the seven reviews on the site
  (including the three-star one, which stays).
- The fish tank leaked. The plant is real.

## The one job

Get a new patient who is comparing clinics to **book a visit — or call —
already knowing the price.** Every section either states a price, proves a
price is honest, or shortens the path to the Book button. The Book button
never leaves the header.

## Idea sentence

**On this page, the clinic's printed price list becomes the design itself —
a menu, not a brochure.**

Competitor-swap test: put any other Austin clinic's name on it and the
sentence collapses — they hide their prices behind "call for a quote."
The idea only works for a clinic that prints them. It passes.

## Direction decisions

**Structural DNA:** *the menu / price ledger.* The full price list is the
site's central artefact, set like a good restaurant menu: item, dotted
leader, price in tabular numerals. The hero hands over to it within the
first scroll. No two of our five sites share a skeleton; this one is a list.

**Page rhythm (home), no two neighbours alike:**
hero (asymmetric grid, photo bleeding right) → ruled info strip →
the ledger (dense list) → whitening chapter with the slider (two-column) →
one quiet full-bleed photograph with the nervous-patient panel →
the dentists as an index (rows, not cards) → insurance as a ruled index →
one review at a time, set large → why patients switch (two ruled columns) →
FAQ (single column) → emergency band.

**Typography:** Libre Franklin kept — a grotesque that suits a working
clinic, not a reflex-list face — but used as a display face at last:
hero `clamp(3.2rem, 8vw, 7rem)`, weight 800, tracking −0.03em,
line-height 0.95, never more than two lines. Section heads ~3.2rem.
Prices in tabular Franklin. Body Public Sans 16.5px, measure ≤65ch.
Five sizes per page, far apart: 7rem / 3.2rem / 1.35rem / 1.03rem / 0.88rem.

**Colour (open question 1 — default taken: keep the pine, darkened):**
- Ground: warm paper `#FAF8F4`; quiet band `#F3EFE7`
- Ink: deep pine `#123332` (the door, darkened until it reads as ink)
- Soft ink: `#4A5A55`; rule line: `#E0D9CB`
- Accent: bronze `#B38C61`, deep bronze `#8A683C` where white text sits on it.
  Rationed to three appearances per page: the Book button, the slider
  handle, the ledger's price hover. No gradients anywhere. Sage is retired.

**Imagery (the decisive fix):** all photography local, all of it through
**one baked grade** — a warm monochrome duotone (shadows to deep pine-black,
highlights to warm cream) applied with `redesign/grade.py`. Stock stops
reading as stock when it's visibly one system. The four most-reused doctor
portraits on the internet are out; replacements are less-circulated photos,
cropped tight, captioned with a specific true detail. Hero is the treatment
room, not a face — rooms don't trigger the stock-person reflex. Rule for
the future: no photo enters the site without the grade.

**Signature element (one, engineered hard):** the **before/after slider**
in the whitening chapter — the Aventura lesson: for cosmetic work the
comparison *is* the sales argument. Draggable, keyboard-operable (a real
range input), labelled Before/After.
**Open question 2 — default taken: yes, stock smile, graded, captioned as
what it is** — an example of the lift, with Dr. Raman's honest caveat in the
same breath ("some teeth won't go as white — she'll tell you before you pay").
Secondary live element: ledger rows open on hover/focus to show duration
and what the price includes (the notes already written on the services page).

**Motion budget:** this site does **not** move like the other four.
No Lenis, no smooth scroll, no fade-up on sections. One orchestrated moment:
the hero headline's lines rise once on load (expo-out, ~0.9s). The ledger
rows settle in as a sequence the first time the list is scrolled to —
60ms apart, because reading a list is sequential. Everything else is still,
except the slider and carousel transitions (200–300ms, custom easings).
Reduced motion: none of it, content simply present. JS off: everything
readable, slider rests at halfway with both labels showing.

**Open question 3 — default taken: full 8vw.** It's the cheapest visible
difference there is, and the headline is short enough to carry it.

## Refusals

No marquee (that's Millrace's world). No stat chips. No identical card
grids. No eyebrow labels, no `01/02/03` decoration, no invented numbers —
every figure on the page is checkable against the clinic's own list.
Copy is not rewritten into marketing voice; it's the site's strongest asset.

## Protected, untouched in behaviour

The front-desk chat (18 intents, real prices), booking with real blocked
slots and PV- references, the staff view, every price, the 4.4 rating.
Booking and admin pages keep their layouts; they inherit the new tokens.

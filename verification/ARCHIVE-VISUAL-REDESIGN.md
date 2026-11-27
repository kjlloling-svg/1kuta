# KUTA archive redesign

## Review

The homepage places search directly below the archive name. All seven programs have permanent links. The results page renders verified records before hydration, retains live search, and shows active filters in a mobile sheet. The paper title opens the record from the whole card. Its bookmark remains independently operable. Each locked detail action carries its original return destination into sign-in.

[Desktop and mobile screenshot gallery](../outputs/archive-redesign/review.html) · [Browser measurements for all 48 views](../outputs/archive-redesign/review.json)

## Verification and limits

- Ran `npm run lint`, `npm run build`, `npm run test:ui`, `npm run test:layout`, and `npm run test:access` after each of the seven steps. All passed on the final version of each step. Existing tests were unchanged.
- Captured the home, results, paper, and contextual sign-in pages at 375 × 812 and 1366 × 768 in light and dark themes with default, red-green, and blue-yellow palettes. The browser reported no horizontal overflow, visible HTML text below 13px, or text samples below 4.5:1 in those views. These measurements sample CSS foregrounds over composited background colors. They do not measure individual antialiased pixels or certify every possible archive record.
- Across the six palettes, the lowest measured program badge text contrast on its tinted card background was **6.20:1**. The program icons and codes give each color a second identifier.
- At 375px the first result began at **377px**. Verified the initial result with JavaScript disabled, filtered by a populated year, dismissed the filter sheet with Escape, opened the guest bookmark prompt independently, clicked the card body, and followed the locked abstract action to sign-in with the original paper and fragment.
- The screenshots use a synthetic verified paper in a temporary local SQLite database. They show a single archived year because the fixture has one populated year. Production record contents and sign-in credentials were not used.
- The public APA 7 citation and per-card citation copy action were skipped because the owner approval specified in the brief was not supplied. Authenticated citation tools remain available on the paper page.
- Browser checks used Chrome desktop and mobile emulation. Physical phones, assistive-technology sessions, production deployment, and manual inspection of every secondary route were outside the verification performed.

## Design choices and values

- Sampled the campus seal raster for brand green **#0E5412** and gold **#DCB72B**. Green is used directly for the primary search action. On dark surfaces the interface can mix the green with white for readable link text.
- Kept the supplied dark page **#0B1A12**, card **#12291D**, neutral card border **#2C4436**, primary text **#F2FAF5**, and secondary text **#B5CCBE**. Light uses white cards, page **#F5FBF7**, border **#C8D6CD**, ink **#163526**, and secondary text **#496354**.
- Program badge backgrounds use 16% of the program color over the card. The brief supplied no individual program hex values. The choices below give the three technology programs distinct identities and preserve contrast across the two color-vision settings.

| Program | Light | Dark | Red-green light | Red-green dark | Blue-yellow light | Blue-yellow dark |
|---|---|---|---|---|---|---|
| HRDM | #654600 | #F2D178 | #534309 | #EFD47B | #704108 | #F5CFA9 |
| NURS | #862347 | #FFB7CF | #653B64 | #F6C4E8 | #87314D | #F8B8CD |
| BSIT | #154D78 | #A7D3FF | #194C74 | #B1DAFB | #235953 | #A6E2D5 |
| SOC | #60386E | #E2B8FC | #514571 | #D9C5FA | #6C3850 | #F2C1DC |
| MATH | #205537 | #ABE0BC | #264E57 | #A9E1E0 | #34502E | #BEDCAA |
| CPT | #753911 | #FFC18F | #79401D | #F8C39A | #72402C | #FFD0B7 |
| MECH | #394767 | #C1CAF2 | #434F60 | #C5D7EB | #3A4B59 | #C1D4DE |

- Used the attached typography guide. Self-hosted Fraunces for major headings and Source Serif 4 for reading through `next/font/local`. Inter uses the 13, 15, 20 and 40px interface scale. Card titles use 20px and paper titles use 32–40px, both with weight 450 and line-height 1.35. All-uppercase titles are formatted for display and preserve the supplied acronym list and the campus name Gumaca.
- Matched terms use the theme's primary ink with a seal-gold underline. In light mode, dark ink preserves contrast on white. Keywords use the neutral surface token. For authenticated users, the card links to the paper without a duplicate footer action.
- Desktop hero art uses 168–238px in place of 240–340px. Mobile uses 84–118px in place of 120–168px. Kept the owner's full archive name as the headline. Moved the program grid directly below search and removed the duplicate logo caption.
- Native select options use readable program codes and labels. Selecting a program also displays its icon badge. No program-colored chart was present on the four requested pages. The year bars represent record counts.
- Research year coverage comes from the first and last verified years. A single year appears once. Empty collections omit the date range. Existing stats API fields are preserved.
- Input, card, and menu feedback use the 8px button and 12px card radius tokens, with pill-shaped chips. The header uses 12px backdrop blur. Card shadows are capped at a 1px offset and 2px blur. Menu feedback takes 140ms, filter opening takes 160ms, and both respect reduced motion.

## Files by implementation step

### 1. Tokens and program configuration

- Updated `app/globals.css`
- Added `components/program-badge.tsx`
- Updated `components/program-card.tsx`
- Updated `lib/departments.ts`
- Updated `lib/programs.ts`
- Updated `verification/DEPARTMENT-PALETTE.md`

### 2. Typography

- Updated `app/about/photos.css`
- Added `app/archive-design.css`
- Updated `app/brand.css`
- Updated `app/contact/contact.css`
- Updated `app/dashboard-favorites.css`
- Updated `app/design-refresh.css`
- Updated `app/globals.css`
- Updated `app/green-bokeh.css`
- Updated `app/home-reference.css`
- Updated `app/layout.tsx`
- Updated `app/paper-cards.css`
- Updated `app/programs/programs.css`
- Updated `app/research-learning.css`
- Updated `app/research-papers/[slug]/page.tsx`
- Updated `components/admin-console.tsx`
- Updated `components/favorites-panel.tsx`
- Updated `components/interactive-paper-card.tsx`
- Updated `components/navbar-search.css`
- Updated `components/person-portrait.css`
- Added `lib/display-text.ts`
- Added `public/assets/fonts/fraunces/LICENSE`
- Added `public/assets/fonts/fraunces/fraunces-latin-wght-normal.woff2`
- Added `public/assets/fonts/source-serif-4/LICENSE`
- Added `public/assets/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2`

### 3. Effects and motion removal

- Updated `app/about/photos.css`
- Updated `app/archive-design.css`
- Updated `app/brand.css`
- Updated `app/contact/contact.css`
- Updated `app/dashboard-favorites.css`
- Updated `app/design-refresh.css`
- Updated `app/globals.css`
- Updated `app/green-bokeh.css`
- Updated `app/home-reference.css`
- Updated `app/layout.tsx`
- Removed `app/liquid-glass.css`
- Removed `app/motion.css`
- Updated `app/page.tsx`
- Updated `app/paper-cards.css`
- Updated `app/programs/page.tsx`
- Updated `app/programs/programs.css`
- Updated `app/research-learning.css`
- Removed `components/design-motion.tsx`
- Removed `components/hero-logo-tilt.tsx`
- Updated `components/navbar-search.css`
- Updated `components/person-portrait.css`
- Updated `components/program-card.tsx`
- Added `components/program-grid.tsx`
- Removed `components/program-marquee.tsx`
- Removed `components/program-motion-runtime.ts`
- Removed `components/program-motion.tsx`
- Updated `components/research-learning/client.tsx`
- Removed `components/research-learning/motion.ts`
- Removed `components/space-background.css`
- Updated `components/space-background.tsx`
- Removed `components/year-motion.tsx`
- Removed `lib/motion-effects.ts`

### 4. Result card

- Updated `app/archive-design.css`
- Updated `app/paper-cards.css`
- Updated `components/archive-explorer.tsx`
- Updated `components/interactive-paper-card.tsx`

### 5. Results and mobile filters

- Updated `app/api/papers/route.ts`
- Updated `app/archive-design.css`
- Updated `app/research-papers/page.tsx`
- Updated `components/archive-explorer.tsx`
- Added `lib/archive-filter.ts`
- Updated `lib/archive.ts`

### 6. Paper and sign-in

- Updated `app/archive-design.css`
- Updated `app/login/page.tsx`
- Updated `app/research-papers/[slug]/page.tsx`
- Updated `components/account-form.tsx`
- Updated `components/locked-research.tsx`

### 7. Homepage and visual review

- Updated `app/about/page.tsx`
- Updated `app/api/stats/route.ts`
- Updated `app/archive-design.css`
- Updated `app/globals.css`
- Updated `app/home-reference.css`
- Updated `app/page.tsx`
- Updated `app/research-learning.css`
- Updated `components/admin-console.tsx`
- Updated `components/color-vision-control.tsx`
- Updated `components/home-search.tsx`
- Updated `components/navbar-search.css`
- Updated `components/program-art/index.ts`
- Updated `components/research-learning/paper-art.tsx`
- Updated `components/stats-strip.tsx`
- Updated `lib/archive.ts`
- Updated `lib/display-text.ts`
- Added `verification/ARCHIVE-VISUAL-REDESIGN.md` for this review.

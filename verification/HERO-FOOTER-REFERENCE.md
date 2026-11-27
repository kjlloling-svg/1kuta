# Supplied hero and footer layouts

This revision implements the two supplied images as layouts. It supersedes the earlier decision to treat those images only as visual references during logo placement. The existing logo assets, sign-in branding, app icons, and hero tilt remain in place.

The homepage now has the supplied headline and description, a left-hand search field, four program chips, an all-programs link, and archive statistics. The KUTA logo and fort caption sit on the right on desktop. Mobile stacks the content and logo without horizontal overflow. The supplied fort/campus composite already in `public/assets/kuta-locality.webp` is cropped in CSS to emphasize the building. Its multiply blend darkens the dark canvas, preserving logo contrast; light mode reduces photo opacity to 8%.

The footer now has KUTA branding and the project description, plus Explore, Help, and Project columns. The lower row contains the existing university seal, campus name, copyright, approval status, and a native back-to-top anchor. Researcher attribution remains available through the Researchers link's accessible description, using the existing shared people data. The footer stylesheet loads globally so it applies on every route.

Counts come from the existing verified-record statistics and the shared seven-program catalog. The screenshot's example counts (67 papers and 180 authors) are not hardcoded. Local screenshots may show zero verified papers/authors because the local test database is separate from production. Database records and authentication behavior were not changed.

The image's small type and compact links are enlarged to preserve the previously requested minimum 13px text and 44px targets. This makes the hero/footer slightly taller than the mockup. The screenshot's three-dot image-viewer control is not added as a website feature.

Files changed: `app/layout.tsx`, `app/page.tsx`, `components/home-search.tsx`, `components/archive-stats.tsx`, `components/stats-strip.tsx`, and `components/site-shell.tsx`. Added: `app/home-reference.css` and this report. No existing test scripts were edited.

Verification results and desktop/mobile screenshots are saved in `outputs/reference-layout/`. The review covers dark/light themes and both color-vision modes at 1366px and 375px, link destinations, native search submission, program filtering, real count agreement, minimum font/target sizes, and the back-to-top anchor. Required lint/build/UI/layout/access results are in the accompanying logs. Motion behavior is retained in the existing small client component.

Lint, the production build, and all three existing UI/layout/access test scripts passed. All 12 viewport/theme combinations passed the browser review (24 hero/footer screenshots). The sweep also confirms the shared footer styling on the sign-in route. Rapid repeated destination checks initially hit the existing 120-requests-per-minute guest limit; after allowing that window to expire, each unique destination was checked once and the checks passed. The application's rate limits and existing tests were left intact.

The retained motion checks passed desktop direction/settling, offscreen cancellation, the controlled hidden-document event, touch entrance, and reduced motion. A hero-focused Chrome trace at 1366 × 600 recorded zero layout events and zero layout shifts, with 6.9ms median frame intervals. At a 1000px-tall viewport, the now-shorter hero exposes the existing animated research-learning SVG; its SVG layout events are separate from the logo effect and were not changed in this revision. The original entire-page zero-layout assertion therefore did not pass at that taller viewport; the hero-focused measurement and its viewport are reported explicitly.

This revision is local to `feature/logo-placement`; no production push or deployment is included.

## Larger landing hero

At the owner's next request, the hero was enlarged into the homepage's opening screen. It now uses viewport-based minimum height on desktop, a 42–68px headline, 18px description, a search field up to 620px wide, larger statistics, and a 240–340px logo. The hero uses the already-generated 2× logo source for sharper rendering at its larger size. Phone sizing uses a 33px-or-larger headline and a 168px logo; tablet content stacks to avoid crowding.

On a 1920 × 1000 viewport, the card measures 1600 × 848px. On a 1366 × 768 laptop, it measures approximately 1326 × 629px and the search field ends at y=515px, keeping search in the opening screen. No horizontal overflow was observed.

Lint, production build, and existing UI/layout/access checks passed. Browser checks passed all 18 combinations of 1920px, 1366px, and 375px widths, light/dark themes, and the three color-vision settings. Screenshots and results for this update are in `outputs/landing-hero/`. This update changes only `app/home-reference.css`, `components/kuta-logo.tsx`, and this report.

## Frosted-glass hero

The subsequent glassmorphism request adds a translucent panel, a 20px backdrop blur (12px on phones), a fine highlighted border, and a soft shadow. The logo side blends back into its original canvas to retain the blue tassel's contrast. The artwork itself stays unfiltered. Reduced-transparency/forced-color settings and browsers without backdrop-filter support receive a solid surface.

Lint/build and existing UI/layout/access checks passed. Twelve desktop/mobile theme combinations passed glass-style, overflow, and browser-error checks. Text colors were compared against samples of the actual rendered background with foreground content temporarily hidden without affecting layout; the lowest sampled ratio was 5.55:1. Reduced-transparency fallback was verified in dark and light themes at both widths. Screenshots/results are in `outputs/glass-hero/`. Only `app/home-reference.css` and this report change in this update.

## Brand heading and responsive cleanup

The next revision replaces the hero eyebrow, previous headline, and description with one large H1: "Knowledge & Universal Technology Archive". The hero's course chips and all-programs shortcut are removed, along with their unused data imports and CSS. Existing archive statistics remain. Program browsing remains available in the main navigation and footer; the footer link has an explicit "Browse programs" accessible label.

The heading uses balanced line wrapping and up to 78px desktop type. Phones use a compact single-row search with 16px input text, a shorter placeholder, three equal statistics columns, reduced spacing, and a smaller proportional logo. Statistics numbers align along the top even when labels wrap onto two lines. The glass panel, fort photograph, native search submission, and existing tilt are retained.

Lint, production build, and the existing UI/layout/access checks passed. The responsive review covers 320, 360, 375, 390, 430, 768, 900, 1024, 1366, and 1920px widths in dark/light themes, with additional color-vision checks at phone and desktop sizes (28 cases total). Checks verify the exact single heading, removal of hero course links and the old copy, no horizontal overflow/clipping, minimum control sizes, 16px input text, inline phone search, and successful native search submission. Screenshots and results are in `outputs/responsive-brand-hero/`.

Files changed in this revision: `app/page.tsx`, `app/home-reference.css`, `components/home-search.tsx`, `components/site-shell.tsx` (footer accessible label), and this report. No existing test scripts were edited. This remains a local feature-branch revision, not a production deployment.

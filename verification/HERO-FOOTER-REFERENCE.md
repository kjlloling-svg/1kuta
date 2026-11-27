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

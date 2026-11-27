# KUTA logo placement and hero tilt

Reviewed 27 November 2026 on `feature/logo-placement`, based on the latest fetched `origin/main` (`dfa56f0`). The existing placement commit is retained; revision 2 adds the hero-only motion wrapper. No routes, authentication, archive data, or contact behavior were changed.

## Implementation

- The supplied 3000 × 3000 transparent PNG remains the source. No SVG was supplied. Its geometry, red flame, and blue tassel are preserved. The actual source colors are #006B40, #D91F2D, and #0067C5; these last two differ slightly from the written description, so the source takes precedence.
- `npm run build:logos` rebuilds the full and cropped mark at 1×/2×, including the hue-matched ivory versions, app icons, favicon frames, and the Inter-captioned Open Graph image. `public/brand/logo-manifest.json` records the source hash, crop, dimensions, and color replacement. Repeated generation produced identical files.
- Header: 44px tile, 34px original mark, no tile in light mode. Hero: 160px artwork on desktop and 120px on mobile. Sign-in: 56px artwork. The existing SLSU seal is retained in a 40px footer circle. Theme selection works before hydration and with JavaScript disabled.
- Only `HeroLogoTilt` rotates. The existing server-rendered `KutaLogo` children, alt text, explicit dimensions, and eager/preloaded hero image are unchanged. The wrapper preserves the image's layout space and does not intercept search clicks or keyboard focus.
- Desktop motion maps the entire hero to ±6° X/Y rotation with 700px perspective, 120ms response, and a 500ms return. Passive pointer listeners coalesce updates into one animation-frame callback. The only translated/scaled element is the decorative ground shadow, never the artwork.
- Touch uses one 900ms rotation entrance. Reduced motion disables both pointer tracking and entrance/shadow motion. Intersection and visibility changes cancel pending work and return the effect to rest. `will-change` is set only during active hover and removed afterward.
- The ground ellipse is 70% of the artwork width, 14px tall, blurred 6px, with the requested dark/light opacity. All other logo placements remain still and unfiltered.

## Validation

- `npm run lint`: passed.
- `npm run build`: passed against the final implementation.
- Existing `test:ui`, `test:layout`, and `test:access`: all passed against the final production build. No existing tests were changed or weakened. Their incidental generated report changes were restored.
- All four page placements checked at 1366px and 375px in dark/light themes and the default, red-green, and blue-yellow modes (12 combinations; 48 screenshots). No horizontal overflow; correct theme assets, image dimensions, clear space, and alt text.
- Minimum measured solid logo-color contrast: 3.20:1 on the dark canvas and 5.02:1 on white. Dark logo canvases use #0b1a12 because the blue tassel would fall below 3:1 on the site's lighter green surface token. This is a placement-only surface adjustment.
- Pixel inspection found zero remaining green fringe pixels in the ivory WebP variants, including anti-aliased edges. A 400% nearest-neighbor crop is supplied.
- Desktop: checked both corner directions, maximum angles, opposite shadow motion, 500ms settling, and removal of `will-change`. The tilted artwork stayed within the hero. Offscreen stop, hidden-document event handling, and reduced motion passed.
- 375px touch emulation: one entrance, then stillness; no replay after scrolling away/back and no pointer tracking. Reduced-motion desktop and touch cases remain still.
- Installed Chrome performance trace: pointer movement produced zero `Layout` events and zero layout shifts. Median animation-frame interval was 6.9ms; 95th percentile 7.1ms (approximately 144 callbacks/second on this machine). This is an instrumented browser measurement, not a guarantee for every physical device. The trace can be opened in Chrome DevTools Performance.
- A five-second 1366 × 1000 desktop recording is supplied (WebM, 25fps capture; playback capture rate is separate from the performance measurement).
- Native Chrome tab-strip screenshot confirms the mark-only icon at tab size. The favicon contains 16/32/48px frames; app icons and the 1200 × 630 preview image have the requested dimensions. Local crawler-style checks return the image and Open Graph/Twitter metadata successfully.

## Limits and simpler choices

- The supplied reference screenshots are visual references. Existing hero copy/layout, navigation, archive counts, and footer structure were retained; this is not a redesign.
- The approved source PNG is used, with a tight crop rather than a redrawn/vectorized logo. Icons use a 78% fit (approximately 80%) to retain clear space.
- Touch was checked through Chrome emulation, not a physical phone. Performance was recorded through Chrome's DevTools protocol rather than manually operating the Performance panel.
- A separate headed automated tab-switch check could not produce a real hidden-document state in this environment: Chrome continued reporting `document.hidden === false`. The visibility event/cancellation path passed a controlled hidden-document test, but a manual background-tab check remains unverified. This optional check is not reported as passing.
- Facebook Sharing Debugger (or another external link-preview checker) has not been verified: the new asset is local to the branch and has not been deployed. Local metadata/image checks are not presented as an external service result.
- No push, merge, or production deployment was performed for this logo revision.

## Review artifacts

- `outputs/logo/review.html`: screenshot gallery for every placement/theme/width, including the favicon, preview, edge crop, and revision 2 recording.
- `outputs/logo2/desktop-tilt-5s.webm`: exact five-second desktop clip.
- `outputs/logo2/desktop-performance-trace.json`: importable Chrome trace.
- `outputs/logo2/motion-checks.json`: motion and frame-timing results; the hidden-document case explicitly identifies its controlled-event method.
- `outputs/logo/checks.json`: placement, contrast, asset, and fringe checks.
- `outputs/logo2/test-*.txt` and `build.txt`: final required-check logs.
- `outputs/logo2/changed-files.json`: complete feature file inventory relative to `origin/main`.

Review artifacts are ignored local outputs, separate from production assets. The tracked implementation files are listed in the inventory below.

## File inventory

Added: `app/brand.css`, `app/opengraph-image.png`, `app/opengraph-image.alt.txt`, `components/kuta-logo.tsx`, `components/hero-logo-tilt.tsx`, `scripts/build-logos.mjs`, and this report.

Changed: `app/layout.tsx`, `app/page.tsx`, `app/login/page.tsx`, `components/site-shell.tsx`, `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`, `scripts/generate-favicons.mjs`, `package.json`, and `package-lock.json`.

Added in `public/brand/`: `kuta-full.webp`, `kuta-full@2x.webp`, `kuta-full-light.webp`, `kuta-full-light@2x.webp`, `kuta-mark.webp`, `kuta-mark@2x.webp`, `kuta-mark-light.webp`, `kuta-mark-light@2x.webp`, `icon.png`, `icon@2x.png`, `apple-icon.png`, `apple-icon@2x.png`, `favicon.ico`, `favicon-16.png`, `favicon-32.png`, `favicon-48.png`, `opengraph-image.png`, and `logo-manifest.json`.

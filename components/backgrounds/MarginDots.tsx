'use client';

import dynamic from 'next/dynamic';
import {useSyncExternalStore} from 'react';

const wideQuery = '(min-width: 1280px)';
// Start fetching on desktop as soon as this client module loads, without
// waiting for theme/colour-vision initialization or the first store update.
const loadDotField = () => import('./DotField');
if (typeof window !== 'undefined' && window.matchMedia(wideQuery).matches) void loadDotField();
const DotField = dynamic(loadDotField, {ssr: false});
const reducedQuery = '(prefers-reduced-motion: reduce)';
const contrastQuery = '(forced-colors: active), (prefers-contrast: more)';

function subscribe(notify: () => void) {
  const queries = [wideQuery, reducedQuery, contrastQuery].map(query => window.matchMedia(query));
  queries.forEach(query => query.addEventListener('change', notify));
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme', 'data-cvd']});
  return () => {
    queries.forEach(query => query.removeEventListener('change', notify));
    observer.disconnect();
  };
}

function snapshot() {
  const root = document.documentElement;
  if (!window.matchMedia(wideQuery).matches || window.matchMedia(contrastQuery).matches ||
      root.dataset.cvd === 'red-green' || root.dataset.cvd === 'blue-yellow') return 'hidden';
  return `${root.dataset.theme === 'dark' ? 'dark' : 'light'}:${window.matchMedia(reducedQuery).matches}`;
}
const serverSnapshot = () => 'hidden';

export function MarginDots() {
  const state = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  if (state === 'hidden') return null;
  const light = state.startsWith('light');
  const reduced = state.endsWith('true');
  return <div aria-hidden="true" className="margin-dots-mask pointer-events-none fixed inset-0 -z-10 hidden xl:block">
    <DotField key={reduced ? 'still' : 'animated'} pattern="grid" dotRadius={1.2} dotSpacing={18}
      gradientFrom={light ? '#1F6B3E' : '#72E29B'} gradientTo={light ? '#B8860B' : '#E9BE5A'}
      gradientAngle={160} baseOpacity={0.38} opacity={0.9}
      cursorRadius={200} bulgeStrength={0.35} glowColor={light ? '#1F6B3E' : '#A6F0C1'}
      glowRadius={140} glowIntensity={0.6} waveAmplitude={reduced ? 0 : 2}
      sparkle={!reduced} speed={reduced ? 0 : 0.4} interactive={!reduced}
      holdToZoom={false} intro={false} lightMode={light} maxDevicePixelRatio={1.5}/>
  </div>;
}

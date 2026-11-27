'use client';

import {Pause, Play} from 'lucide-react';
import {useEffect, useRef, useState, type ReactNode} from 'react';

export function IllustrationGallery({children}: {children: ReactNode}) {
  const gallery = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = gallery.current;
    if (!element) return;

    const syncVisibility = () => { element.dataset.visible = String(!document.hidden); };
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        (entry.target as HTMLElement).dataset.inView = String(entry.isIntersecting);
      }
    });
    element.querySelectorAll('.program-art-stage').forEach(stage => observer.observe(stage));
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={gallery} className="illustration-gallery" data-paused={paused}>
      <button type="button" className="illustration-control" aria-controls="program-cards"
        onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}
        {paused ? 'Play illustrations' : 'Pause illustrations'}
      </button>
      <div id="program-cards" className="programs-showcase-grid">{children}</div>
    </div>
  );
}

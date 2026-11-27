'use client';

import {useEffect, useRef, type ReactNode} from 'react';

/** Only this presentation wrapper moves; its server-rendered image keeps its loading and alt text. */
export function HeroLogoTilt({children}: {children: ReactNode}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const introPlayed = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const hero = root?.closest<HTMLElement>('.kuta-welcome');
    const plane = root?.querySelector<HTMLElement>('.hero-logo-tilt-plane');
    const shadow = root?.querySelector<HTMLElement>('.hero-logo-ground');
    if (!root || !hero || !plane || !shadow) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    let visible = false;
    let hovered = false;
    let frame = 0;
    let introTimer: ReturnType<typeof setTimeout> | undefined;
    let bounds: DOMRect | undefined;
    let pointer = {x: 0, y: 0};
    let maximum = 6;
    const enabled = () => visible && !document.hidden && !reduced.matches;

    function flat(immediate = false) {
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(introTimer);
      delete root!.dataset.intro;
      plane!.style.willChange = '';
      shadow!.style.willChange = '';
      const transition = immediate ? 'none' : 'transform 500ms cubic-bezier(.22,1,.36,1)';
      plane!.style.transition = transition;
      shadow!.style.transition = transition;
      const reset = () => {
        frame = 0;
        plane!.style.transform = '';
        shadow!.style.transform = '';
      };
      // Hidden/offscreen effects are cancelled immediately; visible motion is frame-scheduled.
      if (immediate) reset();
      else frame = requestAnimationFrame(reset);
    }

    function draw() {
      frame = 0;
      if (!enabled() || !fine.matches || !hovered) return;
      bounds ??= hero!.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      const y = clamp((pointer.x - bounds.left) / bounds.width * 2 - 1) * maximum;
      const x = -clamp((pointer.y - bounds.top) / bounds.height * 2 - 1) * maximum;
      plane!.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
      shadow!.style.transform = `translateX(${-y * 2}px) scaleX(${1 - Math.abs(y) / (maximum || 1) * .12})`;
    }

    function track(event: PointerEvent) {
      if (event.pointerType === 'touch' || !enabled() || !fine.matches) return;
      pointer = {x: event.clientX, y: event.clientY};
      if (!hovered) {
        hovered = true;
        bounds = undefined;
        maximum = Math.max(0, Math.min(6, parseFloat(getComputedStyle(root!).getPropertyValue('--logo-tilt-max')) || 0));
        plane!.style.transition = 'transform 120ms ease-out';
        shadow!.style.transition = 'transform 120ms ease-out';
        plane!.style.willChange = 'transform';
        shadow!.style.willChange = 'transform';
      }
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function leave() {
      hovered = false;
      flat();
    }

    function sync() {
      if (!enabled() || fine.matches) {
        hovered = false;
        flat(true);
        return;
      }
      if (!introPlayed.current) {
        introPlayed.current = true;
        plane!.style.transition = 'none';
        shadow!.style.transition = 'none';
        root!.dataset.intro = 'true';
        introTimer = setTimeout(() => { delete root!.dataset.intro; }, 900);
      }
    }

    function invalidateBounds() { bounds = undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(hero);
    hero.addEventListener('pointerenter', track, {passive: true});
    hero.addEventListener('pointermove', track, {passive: true});
    hero.addEventListener('pointerleave', leave, {passive: true});
    window.addEventListener('scroll', invalidateBounds, {passive: true});
    window.addEventListener('resize', invalidateBounds, {passive: true});
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    fine.addEventListener('change', sync);

    return () => {
      observer.disconnect();
      hero.removeEventListener('pointerenter', track);
      hero.removeEventListener('pointermove', track);
      hero.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', invalidateBounds);
      window.removeEventListener('resize', invalidateBounds);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      fine.removeEventListener('change', sync);
      flat(true);
    };
  }, []);

  return <div className="hero-logo-tilt" ref={rootRef}>
    <div className="hero-logo-tilt-plane">{children}</div>
    <span className="hero-logo-ground" aria-hidden="true"/>
  </div>;
}

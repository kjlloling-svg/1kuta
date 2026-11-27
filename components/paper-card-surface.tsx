'use client';

import {useEffect, useRef, type PointerEvent, type ReactNode} from 'react';

export function PaperCardSurface({className, children}: {className: string; children: ReactNode}) {
  const frame = useRef(0);
  const point = useRef({x: 0, y: 0});
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function follow(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'touch') return;
    const card = event.currentTarget;
    point.current = {x: event.clientX, y: event.clientY};
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--paper-light-x', (point.current.x - bounds.left - card.clientLeft) + 'px');
      card.style.setProperty('--paper-light-y', (point.current.y - bounds.top - card.clientTop) + 'px');
      card.dataset.lit = 'true';
    });
  }

  function clear(event: PointerEvent<HTMLElement>) {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    delete event.currentTarget.dataset.lit;
  }

  return <article className={className} onPointerEnter={follow} onPointerMove={follow}
    onPointerLeave={clear} onPointerCancel={clear}>{children}</article>;
}

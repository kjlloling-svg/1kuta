'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import GradualBlur from './gradual-blur/GradualBlur';

// Decorative blur at the bottom of the viewport: a cue that more content is below.
// It clears at the bottom of the page and stays hidden on pages too short to scroll.
// The tint follows the page background (--bg), so it matches light, dark and color-vision modes.
export function PageGradualBlur(){
 const path=usePathname();
 // In page mode the blur re-measures on scroll and resize only. When the page height changes
 // (navigation, search results loading or filtering), send a scroll event so it re-measures too.
 useEffect(()=>{
  let frame=0;
  const remeasure=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>window.dispatchEvent(new Event('scroll')));};
  remeasure();
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(remeasure):null;
  observer?.observe(document.body);
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();};
 },[path]);
 return <GradualBlur target="page" position="bottom" height="clamp(3rem, 7vh, 6rem)" strength={2} layers={8} curve="linear" exponential autoHide tint="color-mix(in srgb, var(--bg) 60%, transparent)" zIndex={40} className="page-gradual-blur"/>;
}

'use client';
import {usePathname} from 'next/navigation';

/** One solid page background, shared by the landing and interior layouts. */
export function SpaceBackground(){
 return <div className="space-background" data-variant={usePathname()==='/'?'full':'accent'} aria-hidden="true"/>;
}

'use client';

import {usePathname} from 'next/navigation';
import type {ComponentProps} from 'react';
import Link from './native-link';

export function HeaderLink({href, ...props}: ComponentProps<typeof Link>) {
  const path = usePathname();
  const current = path === href ? 'page'
    : href !== '/' && path?.startsWith(href + '/') ? 'location' : undefined;
  return <Link {...props} href={href} aria-current={current}/>;
}

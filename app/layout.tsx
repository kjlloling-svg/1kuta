import {colorVisionBootstrapScript} from '@/lib/color-vision.mjs';
import {themeBootstrapScript} from '@/lib/theme.mjs';
import localFont from 'next/font/local';
import type { Metadata, Viewport } from 'next';
import {isSearchIndexable, siteUrl} from '@/lib/seo';
import { Header, Footer } from '@/components/site-shell';
import './globals.css';
import './brand.css';
import './home-reference.css';
import './archive-design.css';
import './archive-glass.css';
import {MarginDots} from '@/components/backgrounds/MarginDots';
import {ScrollProgress} from '@/components/scroll-progress';
import {PageGradualBlur} from '@/components/page-gradual-blur';
// Every page header reflects the current local session.
export const dynamic='force-dynamic';
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover'};
const reading=localFont({src:'../public/assets/fonts/source-serif-4/source-serif-4-latin-wght-normal.woff2',variable:'--font-reading',weight:'200 900',display:'swap'});
const display=localFont({src:'../public/assets/fonts/fraunces/fraunces-latin-wght-normal.woff2',variable:'--font-display',weight:'100 900',display:'swap'});
const inter=localFont({src:[{path:'../public/assets/inter-2.woff2',weight:'400'},{path:'../public/assets/inter-4.woff2',weight:'600'},{path:'../public/assets/inter-5.woff2',weight:'700'}],variable:'--font-inter',display:'swap'});
export const metadata: Metadata = { metadataBase:new URL(siteUrl), title: { default:'KUTA | SLSU Gumaca Research Repository', template:'%s | KUTA SLSU Gumaca' }, description:'Explore KUTA, the SLSU Gumaca Campus Research Repository. Discover research by title, author, program, keyword, and year.', robots:{index:isSearchIndexable,follow:isSearchIndexable}, openGraph:{type:'website',siteName:'KUTA',title:'KUTA | SLSU Gumaca Research Archive',description:'Discover and preserve research from SLSU Gumaca Campus.',images:[{url:'/opengraph-image.png',width:1200,height:630,alt:'KUTA — SLSU Gumaca Research Archive'}]},twitter:{card:'summary_large_image',title:'KUTA | SLSU Gumaca Research Archive',description:'Discover and preserve research from SLSU Gumaca Campus.',images:['/opengraph-image.png']} };
// Casual shortcut deterrent only; server-side permissions remain the security boundary.
const browserShortcutScript = `
function disableDevTools() {
  const enabled = true; // Set to false and redeploy to restore normal browser shortcuts.
  if (!enabled) return;
  document.addEventListener('keydown', function (event) {
    // Do not interfere with international-keyboard text entry.
    if (event.getModifierState('AltGraph')) return;
    const key = event.key.toLowerCase();
    if (event.key === 'F12' ||
        (event.ctrlKey && event.shiftKey && !event.altKey && key === 'i') ||
        (event.ctrlKey && event.shiftKey && !event.altKey && key === 'j') ||
        (event.ctrlKey && event.shiftKey && !event.altKey && key === 'c') ||
        (event.ctrlKey && event.shiftKey && !event.altKey && key === 'k') ||
        (event.ctrlKey && event.altKey && !event.shiftKey && key === 'j') ||
        (event.ctrlKey && event.altKey && !event.shiftKey && key === 'u') ||
        (event.ctrlKey && !event.shiftKey && !event.altKey && key === 'u')) event.preventDefault();
  }, true);
}
disableDevTools();
`;
export default async function RootLayout({children}: Readonly<{children:React.ReactNode}>) {return <html lang="en" className={[inter.variable,reading.variable,display.variable].join(" ")} suppressHydrationWarning><head><noscript><style>{".learning-interactive{display:none}"}</style></noscript><script dangerouslySetInnerHTML={{__html:browserShortcutScript}}/><meta name="color-scheme" content="light dark"/><script dangerouslySetInnerHTML={{__html:themeBootstrapScript}}/><script dangerouslySetInnerHTML={{__html:colorVisionBootstrapScript}}/></head><body id="top">{process.env.KUTA_MARGIN_DOTS !== 'off' && <MarginDots/>}<ScrollProgress/><a className="skip-link" href="#main" tabIndex={0}>Skip to content</a><Header/>{children}<Footer /><PageGradualBlur/></body></html>; }


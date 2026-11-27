import {team} from '@/lib/project-people';
import {SpaceBackground} from './space-background';
import {SessionRefresh} from './session-refresh';
import Image from 'next/image';
import Link from '@/components/native-link';
import { ThemeToggle } from './theme-toggle';
import {ColorVisionControl} from './color-vision-control';
import { getCurrentUser } from '@/lib/auth';
import {AccountMenu} from './account-menu';
import {MobileMenu} from './mobile-menu';
import {NavbarSearch} from './navbar-search';
import {HeaderLink} from './header-link';

const links = [ ['Home','/'], ['Research Papers','/research-papers'], ['Browse by Year','/browse-by-year'], ['Programs','/programs'], ['About','/about'], ['FAQ','/faq'], ['Contact','/contact'] ];
export async function Header() { let user:Awaited<ReturnType<typeof getCurrentUser>>=null;try{user=await getCurrentUser();}catch(e){console.error('Header session check failed',e);} return <><SpaceBackground/><header className="site-header"><SessionRefresh identity={user?user.id+':'+user.role:''}/><div className="wrap header-inner">
  <Link className="brand" href="/" aria-label="KUTA home"><span className="brand-mark"><Image src="/brand/kuta-mark.webp" alt="" width={44} height={44} /></span><span className="brand-text"><strong>KUTA</strong><small>SLSU Gumaca Research Archive</small></span></Link>
  <nav className="desktop-nav" aria-label="Primary navigation">{links.map(([label,url])=><HeaderLink href={url} key={url}>{label}</HeaderLink>)}</nav>
  <NavbarSearch/>
  <div className="header-actions">{user?<AccountMenu user={{name:user.name,email:user.email,picture:user.picture,role:user.role}}/>:<HeaderLink className="account-link" href="/login">Sign in</HeaderLink>}</div>
  <div className="header-theme"><ThemeToggle/><ColorVisionControl/></div>
  <MobileMenu><nav aria-label="Mobile navigation">{links.map(([label,url])=><HeaderLink href={url} key={url}>{label}</HeaderLink>)}</nav><div className="mobile-account">{user?<AccountMenu mobile user={{name:user.name,email:user.email,picture:user.picture,role:user.role}}/>:<HeaderLink className="account-link" href="/login">Sign in</HeaderLink>}</div></MobileMenu>
</div></header></>; }
export function Footer() { return <footer className="footer reference-footer"><div className="wrap footer-grid"><div className="footer-intro"><Link className="footer-kuta-brand" href="/" aria-label="KUTA home"><span className="footer-brand-mark"><Image src="/brand/kuta-full.webp" alt="" width={34} height={38}/></span><span><strong>KUTA</strong><small>Knowledge and Universal Technology Archive</small></span></Link><p>A student research project that keeps SLSU Gumaca research easy to find and cite.</p></div><div><h2>Explore</h2><nav aria-label="Footer explore"><Link href="/research-papers">Research papers</Link><Link href="/browse-by-year">Browse by year</Link><Link href="/programs" aria-label="Browse programs">Programs</Link></nav></div><div><h2>Help</h2><nav aria-label="Footer help"><Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link><Link href="/contact#correction">Report a record</Link><Link href="/login">Sign in</Link></nav></div><div><h2>Project</h2><nav aria-label="Footer project"><Link href="/about">About KUTA</Link><Link href="/about#team" aria-describedby="footer-researcher-credit">Researchers</Link><Link href="/about#officials-title">Faculty advisers</Link></nav><span className="sr-only" id="footer-researcher-credit">Project researchers: {team.map(person=>person.name).join(', ')}.</span></div></div><div className="wrap footer-bottom"><div className="footer-campus-line"><span className="university-seal"><Image src="/assets/slsu-gumaca-logo.webp" alt="Southern Luzon State University Gumaca Campus seal" width={40} height={40}/></span><span>Southern Luzon State University – Gumaca Campus <span aria-hidden="true"> · </span> © {new Date().getFullYear()} KUTA. Institutional approval pending.</span></div><a className="footer-back-top" href="#top">Back to top <span aria-hidden="true">↑</span></a></div></footer>; }

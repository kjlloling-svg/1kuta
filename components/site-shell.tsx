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

const links = [ ['Home','/'], ['Research Papers','/research-papers'], ['Browse by Year','/browse-by-year'], ['Programs','/programs'], ['About','/about'], ['FAQ','/faq'], ['Contact','/contact'] ];
export async function Header() { let user:Awaited<ReturnType<typeof getCurrentUser>>=null;try{user=await getCurrentUser();}catch(e){console.error('Header session check failed',e);} return <><SpaceBackground/><header className="site-header"><SessionRefresh identity={user?user.id+':'+user.role:''}/><div className="wrap header-inner">
  <Link className="brand" href="/" aria-label="KUTA home"><span className="brand-mark"><Image src="/brand/kuta-mark.webp" alt="" width={44} height={44} /></span><span className="brand-text"><strong>KUTA</strong><small>SLSU Gumaca Research Archive</small></span></Link>
  <nav className="desktop-nav" aria-label="Primary navigation">{links.map(([label,url])=><Link href={url} key={url}>{label}</Link>)}</nav>
  <NavbarSearch/>
  <div className="header-actions">{user?<AccountMenu user={{name:user.name,email:user.email,picture:user.picture,role:user.role}}/>:<Link className="account-link" href="/login">Sign in</Link>}</div>
  <div className="header-theme"><ThemeToggle/><ColorVisionControl/></div>
  <MobileMenu><nav aria-label="Mobile navigation">{links.map(([label,url])=><Link href={url} key={url}>{label}</Link>)}</nav><div className="mobile-account">{user?<AccountMenu mobile user={{name:user.name,email:user.email,picture:user.picture,role:user.role}}/>:<Link className="account-link" href="/login">Sign in</Link>}</div></MobileMenu>
</div></header></>; }
export function Footer() { return <footer className="footer"><div className="wrap footer-grid"><div><div className="university-identity"><span className="university-seal"><Image src="/assets/slsu-gumaca-logo.webp" alt="Southern Luzon State University Gumaca Campus seal" width={40} height={40}/></span><span>Southern Luzon State University – Gumaca Campus</span></div><p>Research Paper Compiler &amp; Digital Archive</p><p className="fine">A student research project for organizing SLSU Gumaca Campus research. Institutional approval is pending.</p></div><div><h2>Explore</h2><nav aria-label="Footer navigation">{links.slice(1).map(([label,url])=><Link href={url} key={url}>{label}</Link>)}</nav></div><div><h2>Project researchers</h2><p>{team.map((person,index)=><span key={person.name}>{index>0&&<br/>}{person.name}</span>)}</p></div></div><div className="wrap footer-bottom">Southern Luzon State University – Gumaca Campus · Research archive project</div></footer>; }




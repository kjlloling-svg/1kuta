import {KutaLogo} from '@/components/kuta-logo';
import {HeroLogoTilt} from '@/components/hero-logo-tilt';
export const metadata = {alternates:{canonical:'/'}};
import {ProgramMarquee} from '@/components/program-marquee';
import {ResearchLearning} from '@/components/research-learning';
import './research-learning.css';
import Link from '@/components/native-link';
import { recentPapers } from '@/lib/archive';
import { HomeSearch } from '@/components/home-search';
import { ArchiveStats } from '@/components/archive-stats';
import { PaperCard } from '@/components/paper-card';
import { DataError, EmptyPapers } from '@/components/data-state';
export const dynamic='force-dynamic';
export default async function Home() {
 let recent: Awaited<ReturnType<typeof recentPapers>>=[],failed=false;
 try { recent=await recentPapers(); } catch (e) { console.error('Archive home query failed',e); failed=true; }
 return <><main id="main" className="home-page"><section className="kuta-welcome reference-hero" aria-labelledby="kuta-title"><div className="wrap reference-hero-card"><div className="hero-fort-photo" aria-hidden="true"/><div className="reference-hero-copy"><h1 id="kuta-title">Knowledge &amp; <span>Universal Technology Archive</span></h1><HomeSearch/><ArchiveStats variant="hero"/></div><figure className="reference-hero-art"><HeroLogoTilt><KutaLogo className="hero-logo" priority/></HeroLogoTilt><figcaption>Kuta: the fort that keeps our research</figcaption></figure></div></section>
 <ResearchLearning/>
 <ProgramMarquee/>
 <section className="section how-it-works" aria-labelledby="how-title"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">A SIMPLE PATH TO DISCOVERY</p><h2 id="how-title">How it works</h2></div></div><ol className="how-steps"><li><span aria-hidden="true">01</span><h3>Search</h3><p>Find research by title, author, program, or keyword.</p></li><li><span aria-hidden="true">02</span><h3>Read the abstract</h3><p>Sign in to read available research abstracts.</p></li><li><span aria-hidden="true">03</span><h3>Cite</h3><p>Sign in to access the citation tools on a paper.</p></li></ol></div></section>
 <section className="section recent-section"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">LATEST IN THE COLLECTION</p><h2>Recently archived research</h2><p>Records are shown here after their metadata has been verified and added.</p></div></div>{failed?<DataError/>:recent.length?<div className="paper-grid">{recent.map(p=><PaperCard key={p.id} paper={p}/>)}</div>:<EmptyPapers/>}</div></section>
 <section className="purpose-band"><div className="wrap purpose-inner"><div><p className="eyebrow">ABOUT THE PROJECT</p><h2>A home for campus research, past and future.</h2></div><p>This digital archive is designed to make SLSU Gumaca research easier to organize, find, and reference. It is a student research project; publication of institutional records requires verification and authorization.</p><Link className="button button-light" href="/about">About the archive</Link></div></section></main></>;
}







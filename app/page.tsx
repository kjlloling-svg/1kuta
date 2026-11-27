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
import { programs } from '@/lib/programs';
import {departmentAccentFor} from '@/lib/departments';
const featuredPrograms = [['bsit-computer-technology','BSIT'],['bs-nursing-midwifery','Nursing'],['bsed-mathematics','Mathematics'],['bsed-social-studies','Social Studies']] as const;
export const dynamic='force-dynamic';
export default async function Home() {
 let recent: Awaited<ReturnType<typeof recentPapers>>=[],failed=false;
 try { recent=await recentPapers(); } catch (e) { console.error('Archive home query failed',e); failed=true; }
 return <><main id="main" className="home-page"><section className="kuta-welcome reference-hero" aria-labelledby="kuta-title"><div className="wrap reference-hero-card"><div className="hero-fort-photo" aria-hidden="true"/><div className="reference-hero-copy"><p className="eyebrow">KUTA · SLSU GUMACA RESEARCH ARCHIVE</p><h1 id="kuta-title">Every SLSU Gumaca study, one search away.</h1><p className="reference-hero-description">Find campus research by title, author, program, or keyword, then read and cite it.</p><HomeSearch/><nav className="hero-programs" aria-label="Browse research by program"><span>Browse:</span>{featuredPrograms.map(([slug,label])=>{const accent=departmentAccentFor(slug);return <Link className={`hero-program-chip ${accent.className}`} style={{color:`var(${accent.textToken})`,borderColor:`var(${accent.borderToken})`}} href={`/research-papers?program=${slug}`} key={slug}>{label}</Link>;})}<Link className="hero-all-programs" href="/programs" aria-label={`Browse programs: all ${programs.length} academic programs`}>All {programs.length} programs <span aria-hidden="true">→</span></Link></nav><ArchiveStats variant="hero"/></div><figure className="reference-hero-art"><HeroLogoTilt><KutaLogo className="hero-logo" priority/></HeroLogoTilt><figcaption>Kuta: the fort that keeps our research</figcaption></figure></div></section>
 <ResearchLearning/>
 <ProgramMarquee/>
 <section className="section how-it-works" aria-labelledby="how-title"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">A SIMPLE PATH TO DISCOVERY</p><h2 id="how-title">How it works</h2></div></div><ol className="how-steps"><li><span aria-hidden="true">01</span><h3>Search</h3><p>Find research by title, author, program, or keyword.</p></li><li><span aria-hidden="true">02</span><h3>Read the abstract</h3><p>Sign in to read available research abstracts.</p></li><li><span aria-hidden="true">03</span><h3>Cite</h3><p>Sign in to access the citation tools on a paper.</p></li></ol></div></section>
 <section className="section recent-section"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">LATEST IN THE COLLECTION</p><h2>Recently archived research</h2><p>Records are shown here after their metadata has been verified and added.</p></div></div>{failed?<DataError/>:recent.length?<div className="paper-grid">{recent.map(p=><PaperCard key={p.id} paper={p}/>)}</div>:<EmptyPapers/>}</div></section>
 <section className="purpose-band"><div className="wrap purpose-inner"><div><p className="eyebrow">ABOUT THE PROJECT</p><h2>A home for campus research, past and future.</h2></div><p>This digital archive is designed to make SLSU Gumaca research easier to organize, find, and reference. It is a student research project; publication of institutional records requires verification and authorization.</p><Link className="button button-light" href="/about">About the archive</Link></div></section></main></>;
}







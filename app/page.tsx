import {KutaLogo} from '@/components/kuta-logo';
import {ArrowDown, MapPin} from 'lucide-react';
import {programs} from '@/lib/programs';
export const metadata = {title:'Knowledge & Universal Technology Archive',alternates:{canonical:'/'}};
import {ResearchLearning} from '@/components/research-learning';
import './research-learning.css';
import Link from '@/components/native-link';
import { recentPapers } from '@/lib/archive';
import { HomeSearch } from '@/components/home-search';
import { ArchiveStats } from '@/components/archive-stats';
import { PaperCard } from '@/components/paper-card';
import { DataError, EmptyPapers } from '@/components/data-state';
export const dynamic='force-dynamic';
async function RecentRecords() {
 let papers:Awaited<ReturnType<typeof recentPapers>>;
 try {
  papers=await recentPapers();
 } catch (error) {
  console.error('Archive home query failed',error);
  return <DataError/>;
 }
 return papers.length
  ? <div className="paper-grid">{papers.map(paper=><PaperCard key={paper.id} paper={paper}/>)}</div>
  : <EmptyPapers/>;
}

export default function Home() {
 return <main id="main" className="home-page">
 <section className="kuta-welcome reference-hero" aria-labelledby="kuta-title">
  <div className="wrap reference-hero-card">
   <div className="hero-fort-photo" aria-hidden="true"/>
   <div className="reference-hero-copy">
    <p className="hero-eyebrow">SLSU GUMACA · RESEARCH ARCHIVE</p>
    <h1 id="kuta-title"><span className="sr-only">Knowledge &amp; Universal Technology Archive. </span>Every SLSU Gumaca study, <em>one search away.</em></h1>
    <p className="hero-description">Find campus research by title, author, program, or keyword.</p>
    <HomeSearch/>
    <nav className="hero-programs" aria-label="Research by program">
     {programs.map(program=>(
      <Link key={program.slug} href={'/research-papers?program='+program.slug} title={program.label}>
       <span><i aria-hidden="true" style={{backgroundColor:program.heroDot}}/>{'heroCode' in program?program.heroCode:program.code}</span>
      </Link>
     ))}
    </nav>
    <a className="hero-recent-link" href="#recent-research">Browse recent research <ArrowDown size={16} aria-hidden="true"/></a>
    <ArchiveStats variant="hero"/>
   </div>
   <figure className="reference-hero-art">
    <div className="hero-archive-frame"><KutaLogo className="hero-logo" priority/></div>
    <figcaption><MapPin size={15} aria-hidden="true"/> Gumaca, Quezon</figcaption>
   </figure>
  </div>
 </section>
 <ResearchLearning/>
 <section className="section how-it-works" aria-labelledby="how-title"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">A SIMPLE PATH TO DISCOVERY</p><h2 id="how-title">How it works</h2></div></div><ol className="how-steps"><li><span aria-hidden="true">01</span><h3>Search</h3><p>Find research by title, author, program, or keyword.</p></li><li><span aria-hidden="true">02</span><h3>Read the abstract</h3><p>Sign in to read available research abstracts.</p></li><li><span aria-hidden="true">03</span><h3>Cite</h3><p>Sign in to access the citation tools on a paper.</p></li></ol></div></section>
 <section className="section recent-section" aria-labelledby="recent-research"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">LATEST IN THE COLLECTION</p><h2 id="recent-research" tabIndex={-1}>Recently archived research</h2><p>Records are shown here after their metadata has been verified and added.</p></div></div><RecentRecords/></div></section>
 <section className="purpose-band"><div className="wrap purpose-inner"><div><p className="eyebrow">ABOUT THE PROJECT</p><h2>A home for campus research, past and future.</h2></div><p>This digital archive is designed to make SLSU Gumaca research easier to organize, find, and reference. It is a student research project; publication of institutional records requires verification and authorization.</p><Link className="button button-light" href="/about">About the archive</Link></div></section></main>;
}







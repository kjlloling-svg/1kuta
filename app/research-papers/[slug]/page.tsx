import {ProgramBadge} from '@/components/program-badge';
import {paperTitle,authorNames} from '@/lib/display-text';
import {recordCorrectionMailto, recordCorrectionGmail} from '@/lib/contact';
import {siteUrl} from '@/lib/seo';
import {FavoriteButton} from '@/components/favorite-button';
import {departmentAccentFor} from '@/lib/departments';
import {KeywordChips} from '@/components/keyword-chips';
import {LockedResearch} from '@/components/locked-research';
import {ResearchUnlocked} from '@/components/research-unlocked';
import type { Metadata } from 'next';
import Link from '@/components/native-link';
import { getPaper } from '@/lib/archive';
import { getCurrentUser } from '@/lib/auth';
import { programFor } from '@/lib/programs';
import { CitationPanel } from '@/components/citation-panel';
import {isCitable,HONOR_MESSAGE} from '@/lib/citation-eligibility';
import { DetailActions } from '@/components/detail-actions';
import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const user=await getCurrentUser();
 const paper=await getPaper((await params).slug,user?.role||'guest');
 return {title:paper?paperTitle(paper.title):'Research paper not found'};
}
export default async function Detail({params}:{params:Promise<{slug:string}>}){
 const slug=(await params).slug,user=await getCurrentUser(),admin=user?.role==='admin',paper=await getPaper(slug,user?.role||'guest');
 if(!paper)notFound();
 const prog=programFor(paper.program_slug);
 // Within the past five years: citation tools. Older: the honor message, shown once, signed in or not.
 const citable=isCitable(paper.year);
 return <main id="main" className="page-main"><div className="wrap detail-wrap"><Link className="back-link" href="/research-papers">← Back to research papers</Link><article className={`detail-panel ${departmentAccentFor(paper.program_slug).className}`}><div className="detail-top"><ProgramBadge slug={paper.program_slug} label={paper.program_name}/><span>{paper.year}{paper.status==='demo'?' · Demo record. Sample content only.':''}</span></div><h1>{paperTitle(paper.title)}</h1><p className="detail-byline">{authorNames(paper.authors||'')||'Authors not recorded'}</p>{!admin&&<FavoriteButton slug={paper.slug} status={paper.status}/>}<div className="detail-grid"><div className="detail-body">{user?<><ResearchUnlocked slug={paper.slug} citable={citable}/><h2 id="abstract">Abstract</h2><p>{paper.abstract||'No abstract is available for this record.'}</p></>:<LockedResearch slug={paper.slug} citable={citable}/>}{paper.keywords.length>0&&<><h2>Keywords</h2><KeywordChips keywords={paper.keywords} limit={30}/></>}{admin&&<DetailActions id={paper.id} slug={paper.slug} title={paperTitle(paper.title)} hasFile={!!paper.file_name}/>}{citable?user&&<section id="cite" className="cite-section"><h2>Cite This Research</h2><CitationPanel paperId={paper.id} slug={paper.slug}/></section>:<section id="cite" className="cite-section honor-section" aria-label="Recognition"><p className="honor-note">{HONOR_MESSAGE}</p></section>}</div><aside className="metadata"><h2>Record Details</h2><dl><dt>Program</dt><dd>{prog?.label||paper.program_name}</dd><dt>Research year</dt><dd>{paper.year}</dd><dt>Authors</dt><dd>{authorNames(paper.authors||'')||'Not recorded'}</dd>{admin&&<><dt>Category</dt><dd>{paper.paper_type}</dd><dt>Status</dt><dd>{paper.status}</dd></>}</dl><a className="record-report-link" href={recordCorrectionMailto(paper.title, new URL(`/research-papers/${encodeURIComponent(paper.slug)}`, siteUrl).href)}>Report a problem with this record</a><a className="record-report-link record-report-webmail" href={recordCorrectionGmail(paper.title, new URL(`/research-papers/${encodeURIComponent(paper.slug)}`, siteUrl).href)} target="_blank" rel="noopener noreferrer">Report through Gmail <span className="sr-only">(opens in a new tab)</span></a></aside></div></article></div></main>;
}




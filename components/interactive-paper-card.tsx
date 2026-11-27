import {LockKeyhole} from 'lucide-react';
import {authorNames,paperTitle} from '@/lib/display-text';
import {departmentAccentFor} from '@/lib/departments';
import {ProgramBadge} from './program-badge';
import {FavoriteButton} from './favorite-button';
import {PaperCardSurface} from './paper-card-surface';
import Link from './native-link';

export type PublicPaper={id:number;slug:string;title:string;authors:{name?:string;given:string;family:string;suffix?:string|null}[];year:number;program_id:string;program:string;abstract?:string|null;keywords:string[];status:'pending'|'verified'|'demo';category?:string;created_at?:string;has_file?:boolean;views?:number};
export function InteractivePaperCard({paper,admin=false,authenticated=false,query='',keyword=''}:{
 paper:PublicPaper; admin?:boolean; authenticated?:boolean; query?:string; keyword?:string;
}){
 const title=paperTitle(paper.title);
 const authors=authorNames(paper.authors.map(author=>author.name||[author.given,author.family,author.suffix].filter(Boolean).join(' ')).join(', '));
 const term=query.trim().toLowerCase();
 const matched=paper.keywords.find(word=>keyword&&word.toLowerCase()===keyword.toLowerCase())
   || (term&&paper.keywords.find(word=>word.toLowerCase().includes(term)))
   || (term&&title.toLowerCase().includes(term)?title.slice(title.toLowerCase().indexOf(term),title.toLowerCase().indexOf(term)+term.length):'');
 return <PaperCardSurface className={'paper-card archive-paper '+departmentAccentFor(paper.program_id).className}>
  <div className="paper-heading-row">
   <ProgramBadge slug={paper.program_id} label={paper.program}/><span className="paper-year">{paper.year}</span>
   {!admin&&paper.status==='verified'&&<FavoriteButton slug={paper.slug}/>}
  </div>
  <h3><Link href={'/research-papers/'+encodeURIComponent(paper.slug)}>{title}</Link></h3>
  <p className="card-authors" title={authors}>{authors||'Authors not recorded'}</p>
  {matched&&<p className="paper-match">Matched: <strong>{matched}</strong></p>}
  {paper.keywords.length>0&&<ul className="paper-terms" aria-label="Keywords">
    {paper.keywords.slice(0,3).map(word=><li key={word}>{word}</li>)}
    {paper.keywords.length>3&&<li>+{paper.keywords.length-3} more</li>}
  </ul>}
  {!authenticated&&<footer className="paper-lock"><LockKeyhole size={15} aria-hidden="true"/> Abstract</footer>}
 </PaperCardSurface>;
}

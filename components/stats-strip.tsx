import {programs} from '@/lib/programs';

type Counts={papers:number;years:number;authors:number;range:string|null};
export function StatsStrip({counts,variant='default'}:{counts:Counts|null;variant?:'default'|'hero'}){
 if(variant==='hero'){
  if(!counts)return <p className="hero-stats-unavailable" role="status">Archive statistics are currently unavailable.</p>;
  const rows=[[counts.papers,'verified paper','verified papers'],[programs.length,'program','programs'],[counts.authors,'student author','student authors']] as const;
  return <dl className="hero-archive-stats" aria-label="Live archive statistics">{rows.filter(([count])=>count>0).map(([count,singular,plural])=><div key={plural}><dt>{count===1?singular:plural}</dt><dd>{count.toLocaleString('en-US')}</dd></div>)}{counts.range&&<div><dt>Research years</dt><dd>{counts.range}</dd></div>}</dl>;
 }
 const rows:['papers'|'years'|'authors',string,string][]=[['papers','Verified paper','Verified papers'],['years','Research year','Research years'],['authors','Researcher indexed','Researchers indexed']];
 if(!counts||counts.papers<=0)return null;
 return <div className="stats-strip" role="group" aria-label="Live archive statistics">{rows.filter(([key])=>Number.isFinite(counts[key])&&counts[key]>0).map(([key,singular,plural])=>{
  const label=counts[key]===1?singular:plural;
  return <div key={key}><span className="sr-only">{counts[key]} {label}</span><strong aria-hidden="true" style={{minWidth:Math.max(2,String(counts[key]).length)+'ch'}}>{counts[key]}</strong><span aria-hidden="true">{label}</span></div>;
 })}</div>;
}

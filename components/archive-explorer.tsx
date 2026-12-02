'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {LockKeyhole,SlidersHorizontal,X} from 'lucide-react';
import {archiveFilter,filterParams,type ArchiveFilter} from '@/lib/archive-filter';
import {programs} from '@/lib/programs';
import {ProgramBadge} from './program-badge';
import {InteractivePaperCard,type PublicPaper} from './interactive-paper-card';
import {EmptyPapers} from './data-state';

type Results={papers:PublicPaper[];total:number;pages:number};
type Props={initialFilter:ArchiveFilter;initial:Results;years:number[];authenticated:boolean;admin:boolean};
export function ArchiveExplorer({initialFilter,initial,years,authenticated,admin}:Props){
 const [filter,setFilter]=useState(initialFilter),[loaded,setLoaded]=useState({key:filterParams(initialFilter).toString(),data:initial,retry:0});
 const [errorKey,setErrorKey]=useState(''),[retry,setRetry]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const initialKey=filterParams(initialFilter).toString(),key=filterParams(filter).toString();
 useEffect(()=>{
   const back=()=>setFilter(archiveFilter(new URLSearchParams(location.search)));
   const wide=matchMedia('(min-width:768px)'),resize=()=>{if(wide.matches)dialog.current?.close();};
   window.addEventListener('popstate',back);wide.addEventListener('change',resize);
   return ()=>{window.removeEventListener('popstate',back);wide.removeEventListener('change',resize);};
 },[]);
 const results=key===initialKey&&!retry?initial:loaded.data;
 const failed=errorKey===JSON.stringify([key,retry]);
 const busy=!failed&&!(key===initialKey&&!retry)&&(loaded.key!==key||loaded.retry!==retry);
 useEffect(()=>{
   history.replaceState(null,'','/research-papers'+(key?'?'+key:''));
   if(key===initialKey&&!retry)return;
   const controller=new AbortController();
   const timer=setTimeout(async()=>{
     try{
       const response=await fetch('/api/papers?collection=verified&'+key,{signal:controller.signal,cache:'no-store'});
       if(!response.ok)throw new Error();
       const next:Results=await response.json();
       if(!controller.signal.aborted){setLoaded({key,data:next,retry});setErrorKey('');}
     }catch{if(!controller.signal.aborted)setErrorKey(JSON.stringify([key,retry]));}
   },250);
   return ()=>{clearTimeout(timer);controller.abort();};
 },[initial,initialKey,key,retry]);
 const update=(patch:Partial<ArchiveFilter>)=>setFilter(current=>({...current,...patch,page:patch.page??1}));
 const clear=()=>setFilter(archiveFilter(new URLSearchParams()));
 const submit=(event:FormEvent)=>{event.preventDefault();dialog.current?.close();if(failed)setRetry(value=>value+1);};
 const active=[filter.q,filter.author,filter.program,filter.year,filter.keyword,filter.sort!=='newest'].filter(Boolean).length;
 const fields=<form action="/research-papers" method="get" onSubmit={submit} role="search">
  <label>Search the archive<input type="search" name="q" value={filter.q} onChange={e=>update({q:e.target.value})} placeholder="Title, author, or keyword"/></label>
  <label>Author<input name="author" value={filter.author} onChange={e=>update({author:e.target.value})}/></label>
  <label>Academic program<select name="program" value={filter.program} onChange={e=>update({program:e.target.value})}>
   <option value="">All programs</option>{programs.map(p=><option value={p.slug} key={p.slug}>{p.code} · {p.label}</option>)}
  </select></label>{filter.program&&<ProgramBadge slug={filter.program}/>}
  <label>Research year<select name="year" value={filter.year} onChange={e=>update({year:e.target.value})}>
   <option value="">All years</option>{years.map(year=><option key={year}>{year}</option>)}
  </select></label>
  <label>Sort by<select name="sort" value={filter.sort} onChange={e=>update({sort:e.target.value})}>
   <option value="newest">Newest year first</option><option value="oldest">Oldest year first</option><option value="recent">Recently added</option>
  </select></label>
  <button className="button button-primary" type="submit">Show results</button>
  <button type="button" className="button button-outline" onClick={clear}>Clear filters</button>
 </form>;
 return <div className="archive-layout">
  <aside className="filters desktop-filters" aria-label="Archive filters"><h2>Refine Results</h2>{fields}</aside>
  <section className="results" aria-label="Search results">
   <div className="collection-toolbar"><strong role="status">{busy?'Searching…':failed?'Results unavailable':results.total+' '+(results.total===1?'result':'results')}</strong>
    <button type="button" className="button button-outline filter-trigger" onClick={()=>dialog.current?.showModal()} aria-haspopup="dialog"><SlidersHorizontal size={16}/> Filters ({active})</button></div>
   {!authenticated&&<div className="collection-notice"><LockKeyhole size={18} aria-hidden="true"/><p>Sign in with your SLSU account to read abstracts and use citation tools.</p><a className="button button-outline" href={'/login?return_to='+encodeURIComponent('/research-papers'+(key?'?'+key:''))}>Sign in</a></div>}
   {filter.keyword&&<button className="keyword-chip" onClick={()=>update({keyword:''})}>Remove keyword: {filter.keyword} ×</button>}
   {failed?<div role="alert"><p>Research papers could not be loaded.</p><button onClick={()=>setRetry(n=>n+1)}>Try again</button></div>:
   results.papers.length?<div className="results-grid" aria-busy={busy}>{results.papers.map(paper=><InteractivePaperCard key={paper.id} paper={paper} admin={admin} authenticated={authenticated} query={filter.q} keyword={filter.keyword}/>)}</div>:<EmptyPapers filtered={active>0}/>}
   {results.pages>1&&<nav className="pagination" aria-label="Results pages"><button disabled={filter.page<=1} onClick={()=>update({page:filter.page-1})}>Previous</button><span>Page {filter.page} of {results.pages}</span><button disabled={filter.page>=results.pages} onClick={()=>update({page:filter.page+1})}>Next</button></nav>}
  </section>
  <dialog ref={dialog} className="filter-sheet" aria-labelledby="sheet-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
   <div><header><h2 id="sheet-title">Filters</h2><button type="button" aria-label="Close filters" onClick={()=>dialog.current?.close()}><X size={20}/></button></header>{fields}</div>
  </dialog>
 </div>;
}






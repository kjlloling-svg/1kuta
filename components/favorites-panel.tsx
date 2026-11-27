'use client';
import {paperTitle,authorNames} from '@/lib/display-text';
import {useCallback,useEffect,useRef,useState} from 'react';
import Link from './native-link';
import {FavoriteButton} from './favorite-button';
import {useFavorites} from './favorites-store';
import {programFor} from '@/lib/programs';
type Paper={id:number;slug:string;title:string;authors:string|null;year:number;program:string;program_slug:string|null};
type Result={papers:Paper[];total:number;page:number;pages:number};
export function FavoritesPanel(){
 const heading=useRef<HTMLHeadingElement>(null),removedFocus=useRef<string|null>(null),requests=useRef({id:0});
 const saved=useFavorites(),[result,setResult]=useState<Result|null>(null),[page,setPage]=useState(1),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const load=useCallback(()=>{
  const request=requests.current,id=++request.id;
  return fetch('/api/favorites?page='+page,{cache:'no-store'}).then(async response=>{
   if(!response.ok)throw new Error('Unable to load favorites. Please try again.');
   const data:Result=await response.json();if(id===request.id){setResult(data);setError('');}
  }).catch(()=>{if(id===request.id)setError('Unable to load favorites. Please try again.');})
   .finally(()=>{if(id===request.id)setLoading(false);});
 },[page]);
 const refresh=useCallback(()=>{setLoading(true);setError('');void load();},[load]);
 useEffect(()=>{const request=requests.current;void load();window.addEventListener('favorites-changed',refresh);window.addEventListener('focus',refresh);return()=>{
  // Ignore a response from an older page or an unmounted panel.
  request.id++;window.removeEventListener('favorites-changed',refresh);window.removeEventListener('focus',refresh);
 };},[load,refresh]);
 const changePage=(next:number)=>{setLoading(true);setError('');setPage(next);};
 useEffect(()=>{if(removedFocus.current&&!saved.slugs.has(removedFocus.current)){heading.current?.focus();removedFocus.current=null;}},[saved.slugs]);
 const papers=result?.papers.filter(p=>!saved.ready||saved.slugs.has(p.slug))||[];
 return <section aria-labelledby="favorites-heading" className="favorites-panel"><h2 ref={heading} tabIndex={-1} id="favorites-heading">Favorites</h2><p role="status">{loading?'Loading favorites…':saved.busy.size?'Updating favorites…':Object.values(saved.errors).find(Boolean)||`${papers.length} saved ${papers.length===1?"paper":"papers"} on this page.`}</p>{loading&&!result&&<div className="results-grid" aria-hidden="true">{[1,2].map(i=><div className="paper-skeleton" key={i} aria-hidden="true"><span/><span/><span/><span/></div>)}</div>}{error?<div className="state-card" role="alert"><p>{error}</p><button type="button" onClick={refresh}>Retry</button></div>:result&&<>{papers.length?<ul className="favorites-list">{papers.map(p=><li key={p.id} onClickCapture={e=>{if(e.target instanceof Element&&e.target.closest('.favorite-button'))removedFocus.current=p.slug;}}><div><h3><Link href={'/research-papers/'+encodeURIComponent(p.slug)} title={p.title}>{paperTitle(p.title)}</Link></h3><p title={authorNames(p.authors||'')||'Authors not recorded'}>{authorNames(p.authors||'')||'Authors not recorded'}</p><p>{p.year} · {programFor(p.program_slug||'')?.label||p.program}</p></div><FavoriteButton slug={p.slug}/></li>)}</ul>:<div className="state-card"><p>You haven&apos;t saved any papers yet.</p><Link className="button button-outline" href="/research-papers">Browse the archive</Link></div>}{result.pages>1&&<nav className="pagination" aria-label="Favorites pages"><button disabled={loading||result.page<=1} onClick={()=>changePage(result.page-1)}>Previous</button><span>Page {result.page} of {result.pages}</span><button disabled={loading||result.page>=result.pages} onClick={()=>changePage(result.page+1)}>Next</button></nav>}</>}</section>;
}

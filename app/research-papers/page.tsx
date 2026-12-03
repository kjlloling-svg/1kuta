import type {Metadata} from 'next';
import {redirect} from 'next/navigation';
import {isRetiredProgram} from '@/lib/programs';
import {getCurrentUser} from '@/lib/auth';
import {archiveFilter} from '@/lib/archive-filter';
import {searchPapers} from '@/lib/archive';
import {archiveYears} from '@/lib/year-summary';
import {ArchiveExplorer} from '@/components/archive-explorer';
import {DataError} from '@/components/data-state';
export const metadata:Metadata={title:'Research Papers'};

export default async function Research({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const user=await getCurrentUser(),params=new URLSearchParams();
 for(const [key,value] of Object.entries(await searchParams))if(typeof value==='string')params.set(key,value);
 // Bookmarks to a retired program open the archive with that filter cleared.
 if(isRetiredProgram(params.get('program')||'')){params.delete('program');params.delete('page');const rest=params.toString();redirect('/research-papers'+(rest?'?'+rest:''));}
 const filter=archiveFilter(params);
 let data;
 try{
   const [records,years]=await Promise.all([
     searchPapers({...filter,year:Number(filter.year)||undefined,verifiedOnly:true}),
     archiveYears()
   ]);
   data={initial:{papers:records.papers,total:records.total,pages:records.pages},years:years.filter(year=>year.count>0).map(year=>year.year)};
 }catch{console.error('Archive results could not be loaded');}
 return <main id="main" className="page-main collection-page"><div className="wrap">
  <div className="page-intro"><h1>Research Papers</h1><p>Search verified campus research by title, author, or keyword.</p></div>
  {data?<ArchiveExplorer {...data} initialFilter={filter} authenticated={!!user} admin={user?.role==='admin'}/>:<DataError/>}
 </div></main>;
}


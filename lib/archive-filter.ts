import {canonicalProgram} from './programs';
export function archiveFilter(params:URLSearchParams){
 const read=(key:string)=>(params.get(key)||'').trim().slice(0,100);
 return {q:read('q'),author:read('author'),program:canonicalProgram(read('program')),year:read('year'),
   keyword:read('keyword'),sort:read('sort')||'newest',page:Math.max(1,Math.min(10000,Math.floor(Number(read('page')))||1))};
}
export type ArchiveFilter=ReturnType<typeof archiveFilter>;
export function filterParams(filter:ArchiveFilter){
 const params=new URLSearchParams();
 for(const [key,value] of Object.entries(filter)){
   if(value&&!(key==='sort'&&value==='newest')&&!(key==='page'&&value===1))params.set(key,String(value));
 }
 return params;
}

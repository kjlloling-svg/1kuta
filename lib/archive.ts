import {toAuthorDTO,toPaperDTO,toPublicPaperDTO,type PaperDTO,type AuthorDTO,type PaperAccess} from './archive-dto';
import { env } from '@/lib/local-env';
import { programs as catalog, canonicalProgram, isCatalogProgram } from './programs';
import { cachedRead } from './archive-cache';

export type Paper=PaperDTO;
export type PaperAuthor=AuthorDTO;
export type SearchFilters = {verifiedOnly?:boolean;q?:string;author?:string;keyword?:string;program?:string;year?:number;page?:number;sort?:string;access?:PaperAccess};
export const database = () => { if(!env.DB) throw new Error('Archive database is unavailable'); return env.DB as unknown as D1Database; };
const from = 'FROM research_papers p JOIN programs g ON g.id=p.program_id';
const baseFields = 'p.id,p.slug,p.title,p.keywords,p.year,p.paper_type,p.created_at,p.status,g.slug AS program_slug,g.name AS program_name,g.major';
const orderedAuthors = 'FROM research_paper_authors pa JOIN authors a ON a.id=pa.author_id WHERE pa.paper_id=p.id ORDER BY pa.position,a.id';
const authorNames = `(SELECT group_concat(name, ', ') FROM (SELECT a.name ${orderedAuthors})) AS authors`;
const authorDetails = `(SELECT json_group_array(json_object('name',name,'given_name',given_name,'family_name',family_name,'suffix',suffix))
  FROM (SELECT a.name,a.given_name,a.family_name,a.suffix ${orderedAuthors})) AS author_details`;
const fieldsFor=(access:PaperAccess)=>baseFields+((access==='public'||access==='admin')?',p.abstract':'')+(access==='admin'?',p.file_name':'');
const paperStatuses=(access?:PaperAccess)=>access==='admin'?'1=1':"p.status IN ('verified','demo')";
const paperQueryMatch=`p.title LIKE ? OR p.keywords LIKE ? OR EXISTS (SELECT 1 FROM research_paper_authors pa JOIN authors a ON a.id=pa.author_id WHERE pa.paper_id=p.id AND a.name LIKE ?)`;
const term=(s?:string)=>s?.trim().slice(0,100);
const queryBinds=(query:string,count:number)=>Array<string>(count).fill(`%${query}%`);
export {normalizeKeywords as keywordsOf} from './keywords.mjs';
import {normalizeKeywords as keywordsOf} from './keywords.mjs';
export function stats() { return cachedRead('stats',loadStats); }
async function loadStats() {
  const result=await database().prepare(`SELECT COUNT(*) AS papers, COUNT(DISTINCT year) AS years,
    MIN(year) AS first_year, MAX(year) AS last_year,
    (SELECT COUNT(DISTINCT pa.author_id) FROM research_paper_authors pa
     JOIN research_papers p ON p.id=pa.paper_id WHERE p.status='verified') AS authors
    FROM research_papers WHERE status='verified'`).first<{papers:number;years:number;first_year:number|null;last_year:number|null;authors:number}>();
  const range=result?.first_year==null?null:result.first_year===result.last_year?String(result.first_year):result.first_year+'–'+result.last_year;
  return {papers:result?.papers??0,years:result?.years??0,authors:result?.authors??0,range};
}
export async function searchPapers(filters:SearchFilters) {
  const clauses=[filters.verifiedOnly?"p.status='verified'":paperStatuses(filters.access)];
  const binds:(string|number)[]=[];
  const add=(sql:string,value:string|number)=>{clauses.push(sql);binds.push(value);};
  if(filters.program)add('g.slug=?',canonicalProgram(filters.program));
  if(filters.year)add('p.year=?',filters.year);
  const query=term(filters.q);
  if(query){
    clauses.push(`(${paperQueryMatch} OR g.name LIKE ? OR g.major LIKE ?)`);
    binds.push(...queryBinds(query,5));
  }
  if(term(filters.author))add('EXISTS (SELECT 1 FROM research_paper_authors pa JOIN authors a ON a.id=pa.author_id WHERE pa.paper_id=p.id AND a.name LIKE ?)',`%${term(filters.author)}%`);
  if(term(filters.keyword))add('p.keywords LIKE ?',`%${term(filters.keyword)}%`);
  const where=` WHERE ${clauses.join(' AND ')}`;
  const page=Math.max(1,Math.min(10000,filters.page||1));
  const order=filters.sort==='oldest'?'p.year ASC,p.title ASC':filters.sort==='recent'?'p.created_at DESC,p.id DESC':'p.year DESC,p.title ASC';
  const access=filters.access??'guest';
  const db=database();
  const [count,rows]=await Promise.all([
    db.prepare(`SELECT COUNT(*) AS total ${from}${where}`).bind(...binds).first<{total:number}>(),
    db.prepare(`SELECT ${fieldsFor(access)},${authorDetails} ${from}${where} ORDER BY ${order} LIMIT 12 OFFSET ?`)
      .bind(...binds,(page-1)*12).all<Paper & {author_details:string}>()
  ]);
  const papers=rows.results.map(row=>{
    const paper=toPaperDTO(row,access);
    const authors:PaperAuthor[]=JSON.parse(row.author_details);
    return toPublicPaperDTO(paper,authors.map(toAuthorDTO),paper.keywords,access);
  });
  const total=count?.total??0;
  return {papers,total,page,pages:Math.ceil(total/12)};
}
export async function suggestPaperSearches(value:string,access:PaperAccess='guest'){
  const query=term(value);
  if(!query)return [];
  const {results}=await database().prepare(`SELECT p.title,p.keywords,
    (SELECT json_group_array(a.name) FROM research_paper_authors pa JOIN authors a ON a.id=pa.author_id WHERE pa.paper_id=p.id) AS author_names
    ${from} WHERE ${paperStatuses(access)} AND (${paperQueryMatch})
    ORDER BY p.year DESC,p.title ASC LIMIT 24`).bind(...queryBinds(query,3))
    .all<{title:string;keywords:string|null;author_names:string}>();
  const suggestions=new Map<string,string>();
  const lowerQuery=query.toLowerCase();
  for(const paper of results){
    const authors=JSON.parse(paper.author_names) as string[];
    for(const label of [paper.title,...authors,...keywordsOf(paper.keywords)]){
      const key=label.toLowerCase();
      if(!key.includes(lowerQuery)||suggestions.has(key))continue;
      suggestions.set(key,label);
      if(suggestions.size===6)return [...suggestions.values()];
    }
  }
  return [...suggestions.values()];
}
export function recentPapers(access:PaperAccess='guest'){ return cachedRead('recent:'+access,()=>loadRecentPapers(access)); }
async function loadRecentPapers(access:PaperAccess){
  const rows=await database().prepare(`SELECT ${fieldsFor(access)},${authorNames} ${from} WHERE p.status='verified' ORDER BY p.created_at DESC,p.id DESC LIMIT 3`).all<Paper>();
  return rows.results.map(row=>toPaperDTO(row,access));
}
export async function getPaper(id:string,access:PaperAccess='guest'){
  const constraint=access==='admin'?'':" AND p.status IN ('verified','demo')";
  const row=await database().prepare(`SELECT ${fieldsFor(access)},${authorNames} ${from} WHERE (p.slug=? OR CAST(p.id AS TEXT)=?)${constraint} LIMIT 1`).bind(id,id).first<Paper>();
  return row?toPaperDTO(row,access):null;
}
export async function getPaperAuthors(paperId:number){
  const rows=await database().prepare('SELECT a.name,a.given_name,a.family_name,a.suffix FROM research_paper_authors pa JOIN authors a ON a.id=pa.author_id WHERE pa.paper_id=? ORDER BY pa.position,a.id').bind(paperId).all<PaperAuthor>();
  return rows.results.map(toAuthorDTO);
}
export async function getProtectedAbstract(slug:string,access:PaperAccess='guest'){
  if(access==='guest')return null;
  const row=await database().prepare("SELECT abstract FROM research_papers WHERE slug=? AND status IN ('verified','demo') LIMIT 1").bind(slug).first<{abstract:string|null}>();
  return row?{abstract:row.abstract==null?null:String(row.abstract)}:null;
}
export async function getProtectedSections(id:string){
  const row=await database().prepare("SELECT full_text FROM research_papers WHERE (slug=? OR CAST(id AS TEXT)=?) LIMIT 1").bind(id,id).first<{full_text:string|null}>();
  return row?{full_text:row.full_text==null?null:String(row.full_text)}:null;
}
export async function allPrograms(){
  await ensurePrograms();
  const rows=await database().prepare('SELECT id,slug,name,major,description FROM programs ORDER BY id').all<{id:number;slug:string;name:string;major:string|null;description:string|null}>();
  return rows.results.map(row=>({id:Number(row.id),slug:String(row.slug),name:String(row.name),major:row.major==null?null:String(row.major),description:row.description==null?null:String(row.description)})).filter(program=>isCatalogProgram(program.slug)).sort((a,b)=>catalog.findIndex(p=>p.slug===a.slug)-catalog.findIndex(p=>p.slug===b.slug));
}
export async function ensurePrograms(){
  const db=database();
  const existing=await db.prepare('SELECT slug FROM programs').all<{slug:string}>();
  const slugs=new Set(existing.results.map(p=>p.slug));
  const missing=catalog.filter(p=>!slugs.has(p.slug));
  if(!missing.length)return;
  await db.batch(missing.map(p=>db.prepare('INSERT OR IGNORE INTO programs (slug,name,major,description) VALUES (?,?,?,?)').bind(p.slug,p.name,p.major,`${p.label} research at SLSU Gumaca Campus`)));
}
export async function allKeywords(){
  const rows=await database().prepare("SELECT keywords FROM research_papers WHERE status IN ('verified','demo')").all<{keywords:string|null}>();
  return [...new Set(rows.results.flatMap(row=>keywordsOf(row.keywords)))].sort((a,b)=>a.localeCompare(b));
}
export async function publicPaper(paper:Paper,access:PaperAccess='guest'){
  const authors=await getPaperAuthors(paper.id);
  return toPublicPaperDTO(paper,authors,keywordsOf(paper.keywords),access);
}






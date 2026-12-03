'use client';
import {ProgramBadge} from './program-badge';
import {paperTitle,authorNames} from '@/lib/display-text';
import {BatchImporter} from './batch-importer';
import {currentResearchYear,researchYears,parseAuthors,paperInput,issueMessage} from '@/lib/record-validation';
import {departmentAccentFor} from '@/lib/departments';
import {KeywordChips} from './keyword-chips';
import {KeywordInput,commitKeywordDraft} from './keyword-input';
import {PublishCheckDialog} from './publish-check-dialog';
import {RECORD_REQUIREMENTS,isPublishing,missingForVerified,type RequiredField} from '@/lib/paper-requirements';
import {uploadPaper} from '@/lib/upload-paper';
import {BadgeCheck,Clock,Pencil,Trash2} from 'lucide-react';
import {cn} from '@/lib/utils';
import {SegmentedControl,type SegmentedOption} from './ui/segmented-control';
import {StatusBadge} from './admin-status-badge';

import { useCallback,useEffect,useRef,useState,type FormEvent } from 'react';
type Program={id:number;slug:string;name:string;major:string|null};
type Review={q:string;status:string;program:string;page:number};
type Counts={statuses:{all:number;pending:number;verified:number};programs:{slug:string;label:string;count:number}[];total:number;pages:number;page:number};
const readReview=():Review=>{const p=new URLSearchParams(window.location.search);return {q:p.get('q')||'',status:['all','verified'].includes(p.get('status')||'')?p.get('status')!:'pending',program:p.get('program')||'',page:Math.max(1,Number(p.get('page'))||1)};};
type Row={id:number;slug:string;title:string;status:string;year:number;has_file:boolean;authors:string;program_id:string;program:string;keywords:string[]};
type Form={title:string;authors:string;program_id:string;year:string;keywords:string[];keywordDraft:string;abstract:string;status:'pending'|'verified'};
const empty=():Form=>({title:'',authors:'',program_id:'',year:String(currentResearchYear()),keywords:[],keywordDraft:'',abstract:'',status:'pending'});
// Field ids and inline messages for required details, in form order.
const FIELD_IDS:Record<RequiredField,string>={title:'record-title',authors:'record-authors',program_id:'record-program',year:'record-year',abstract:'record-abstract'};
const FIELD_ERRORS:Record<RequiredField,string>={title:'Enter a title',authors:'Enter at least one author',program_id:'Select a program',year:'Select a year',abstract:'Enter an abstract before publishing'};
const missingIn=(form:Form)=>missingForVerified({title:form.title,authors:form.authors,program_id:Number(form.program_id)||0,year:Number(form.year)||0,abstract:form.abstract});
export function AdminConsole({initialReview,initialResult,initialPrograms=[]}:{initialReview?:Review;initialResult?:Counts&{papers:Row[]};initialPrograms?:Program[]}={}){
  const fileInput=useRef<HTMLInputElement>(null),saveLock=useRef(false);
  const [batch,setBatch]=useState(false),[importBusy,setImportBusy]=useState(false),[legacyDemo,setLegacyDemo]=useState(false),[success,setSuccess]=useState('');
  const [programs,setPrograms]=useState<Program[]>(initialPrograms),[rows,setRows]=useState<Row[]>(initialResult?.papers||[]),[form,setForm]=useState<Form>(empty);
  const [editing,setEditing]=useState<number|null>(null),[busy,setBusy]=useState(false),[loading,setLoading]=useState(!initialResult),[notice,setNotice]=useState(''),[file,setFile]=useState<File|null>(null);
  const [review,setReview]=useState<Review>(initialReview||{q:'',status:'pending',program:'',page:1}),[ready,setReady]=useState(false);
  const [counts,setCounts]=useState<Counts|null>(initialResult||null),[listError,setListError]=useState('');
  const [statusError,setStatusError]=useState('');
  // editingStatus: the stored status of the record being edited, so promotion from pending is recognised.
  const [editingStatus,setEditingStatus]=useState<string|null>(null),[flagged,setFlagged]=useState<RequiredField[]>([]),[dialogMissing,setDialogMissing]=useState<RequiredField[]|null>(null),[shake,setShake]=useState(false);
  const missingNow=missingIn(form),fieldError=(field:RequiredField)=>flagged.includes(field)&&missingNow.includes(field)?FIELD_ERRORS[field]:'';
  const invalid=(field:RequiredField,describedBy?:string)=>{const error=fieldError(field);return {id:FIELD_IDS[field],'aria-invalid':error?true as const:undefined,'aria-describedby':[describedBy,error?FIELD_IDS[field]+'-error':''].filter(Boolean).join(' ')||undefined};};
  const errorText=(field:RequiredField)=>{const error=fieldError(field);return error?<span className="field-error" id={FIELD_IDS[field]+'-error'}>{error}</span>:null;};
  const focusField=(field:RequiredField)=>requestAnimationFrame(()=>document.getElementById(FIELD_IDS[field])?.focus());
  function resetForm(){setForm(empty());setLegacyDemo(false);setEditing(null);setEditingStatus(null);setFlagged([]);setShake(false);setFile(null);if(fileInput.current)fileInput.current.value='';}
  const sequence=useRef(0);
  useEffect(()=>{const sync=()=>{setReview(readReview());setReady(true);};sync();window.addEventListener('popstate',sync);return()=>window.removeEventListener('popstate',sync);},[]);
  const refresh=useCallback(async(signal?:AbortSignal)=>{
    const seq=++sequence.current;setLoading(true);setListError('');
    const params=new URLSearchParams({status:review.status});
    if(review.q.trim())params.set('q',review.q.trim());if(review.program)params.set('program',review.program);if(review.page>1)params.set('page',String(review.page));
    window.history.replaceState(null,'','/admin?'+params);
    try{
      const [pr,pa]=await Promise.all([fetch('/api/programs',{cache:'no-store',signal}),fetch('/api/admin/records?'+params,{cache:'no-store',signal})]);
      if(!pr.ok||!pa.ok)throw new Error('The dashboard could not load. Try again.');
      const result=await pa.json() as Counts&{papers:Row[]};const catalog=await pr.json() as {programs:Program[]};
      if(seq!==sequence.current||signal?.aborted)return;
      setPrograms(catalog.programs);setRows(result.papers);setCounts(result);
      if(result.page!==review.page){params.set('page',String(result.page));window.history.replaceState(null,'','/admin?'+params);setReview(current=>({...current,page:result.page}));}
    }catch(error){if(!signal?.aborted&&seq===sequence.current)setListError((error as Error).message);}
    finally{if(!signal?.aborted&&seq===sequence.current)setLoading(false);}
  },[review]);
  useEffect(()=>{if(!ready)return;const controller=new AbortController();const timer=setTimeout(()=>void refresh(controller.signal),300);return()=>{clearTimeout(timer);controller.abort();};},[refresh,ready]);
  const filter=(part:Partial<Review>)=>setReview(current=>({...current,...part,page:part.page??1}));
  function set<K extends keyof Form>(key:K,value:Form[K]){setForm(f=>({...f,[key]:value}));if(key==='status')setStatusError('');}
  async function edit(row:Row){
    setBusy(true);setNotice('');
    try{
      const res=await fetch(`/api/papers/${encodeURIComponent(row.slug)}?admin=1`,{cache:'no-store'});
      if(!res.ok)throw new Error('Unable to load this record.');
      const paper=(await res.json()) as {title:string;authors:{given:string;family:string;suffix?:string|null}[];program_id:number;year:number;keywords:string[];abstract:string|null;status:Form['status']|'demo'};
      setLegacyDemo(paper.status==='demo');setBatch(false);setEditing(row.id);setEditingStatus(paper.status);setFlagged([]);setShake(false);setFile(null);if(fileInput.current)fileInput.current.value='';
      setForm({title:paper.title,authors:paper.authors.map(author=>[author.given,author.family,...(author.suffix?[author.suffix]:[])].join(" | ")).join('\n'),program_id:String(paper.program_id),year:String(paper.year),keywords:paper.keywords,keywordDraft:'',abstract:paper.abstract||'',status:paper.status==='demo'?'pending':paper.status});
      document.getElementById('record-form')?.scrollIntoView({behavior:'smooth'});
    }catch(e){setNotice((e as Error).message);}finally{setBusy(false);}
  }
  async function save(event?:FormEvent<HTMLFormElement>,saveAs?:'pending'){
    event?.preventDefault();if(saveLock.current||busy||importBusy)return;setNotice('');setSuccess('');
    if(!['pending','verified'].includes(form.status)){setStatusError('Choose a status.');return;}
    setStatusError('');
    // Saving commits the phrase still in the keyword input.
    const keywords=commitKeywordDraft(form.keywords,form.keywordDraft),status=saveAs||form.status,current={...form,keywords,keywordDraft:'',status};
    setForm(current);
    const missing=missingIn(current);
    if(isPublishing(status,editingStatus)&&missing.length){setFlagged(missing);setDialogMissing(missing);return;}
    const needed=missing.filter(field=>RECORD_REQUIREMENTS.includes(field));
    if(needed.length){setFlagged(needed);setNotice('Complete the highlighted details to save this record.');focusField(needed[0]);return;}
    let body;
    try{body=paperInput.parse({title:current.title,authors:parseAuthors(current.authors),program_id:Number(current.program_id),year:Number(current.year),keywords,abstract:current.abstract,status});}catch(error){setNotice(issueMessage(error));return;}
    if(file && (file.type!=='application/pdf'||file.size>10*1024*1024)){setNotice('Choose a PDF of 10 MB or less.');return;}
    saveLock.current=true;setBusy(true);
    const updating=editing!==null;
    try{
      const res=await fetch(editing?`/api/papers/${editing}`:'/api/papers',{method:editing?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
      const data=(await res.json()) as {id:number;error?:string;type?:string;missing?:RequiredField[];details?:{field:string;message:string}[]};
      if(res.status===422&&data.type==='incomplete_paper'&&data.missing?.length){setFlagged(data.missing);setDialogMissing(data.missing);return;}
      if(!res.ok)throw new Error(data.details?.map(x=>`${x.field}: ${x.message}`).join('; ')||data.error||'Unable to save.');
      setEditing(data.id);
      if(file){try{await uploadPaper(data.id,file);}catch(error){throw new Error(`Record saved, but PDF upload failed: ${(error as Error).message}`);}}
      if(saveAs==='pending'){
        // The draft stays open so the missing details can be added and the same record published.
        setEditingStatus('pending');setForm(f=>({...f,status:'pending'}));setFile(null);if(fileInput.current)fileInput.current.value='';
        setSuccess('Saved as pending. It is not public. Add the missing details, then publish it as verified.');await refresh();return;
      }
      setSuccess(updating?'Research record updated successfully':'Research record added successfully');resetForm();await refresh();
    }catch(e){setNotice(e instanceof TypeError||e instanceof SyntaxError||e instanceof DOMException?'We could not confirm the save. Check your connection and retry; your entered details are still here.':(e as Error).message);}finally{saveLock.current=false;setBusy(false);}
  }
  function backToEditing(){
    const missing=dialogMissing||[];setDialogMissing(null);
    if(missing.includes('abstract'))setShake(true);
    if(missing.length)focusField(missing[0]);
  }
  async function remove(row:Row){
    if(!window.confirm(`Delete “${row.title}”? This cannot be undone.`))return;
    setBusy(true);setNotice('');
    try{const res=await fetch(`/api/papers/${row.id}`,{method:'DELETE'});if(!res.ok)throw new Error(((await res.json()) as {error?:string}).error||'Unable to delete.');setNotice('Record deleted.');await refresh();}
    catch(e){setNotice((e as Error).message);}finally{setBusy(false);}
  }
  const statusOptions:SegmentedOption<Form['status']|'demo'>[]=[
    {value:'pending',label:'Pending review',Icon:Clock,activeClass:'segment-pending',disabled:busy||importBusy||legacyDemo},
    {value:'verified',label:'Verified',Icon:BadgeCheck,activeClass:'segment-verified',disabled:busy||importBusy||legacyDemo},
    ...(legacyDemo?[{value:'demo' as const,label:'Demo',activeClass:'segment-demo',disabled:true}]:[]),
  ];
  return <div className="admin-layout">
    <section className="admin-panel" aria-labelledby="admin-list-title"><h2 id="admin-list-title">Records</h2>
      <div className="review-controls"><label htmlFor="review-search">Search records</label><div className="review-search"><input id="review-search" type="search" maxLength={200} value={review.q} onChange={e=>filter({q:e.target.value})} placeholder="Title, author, keyword, program, or year"/>{review.q&&<button type="button" aria-label="Clear record search" onClick={()=>filter({q:''})}>×</button>}</div>
      <div className="review-selects"><SegmentedControl legend="Status" value={review.status} onChange={status=>filter({status})} options={(['pending','verified','all'] as const).map(status=>({value:status,label:(status[0].toUpperCase()+status.slice(1))+(counts?' · '+counts.statuses[status]:''),Icon:status==='pending'?Clock:status==='verified'?BadgeCheck:undefined,activeClass:'segment-'+status}))}/>
      <label><span id="review-program-label">Program</span><select aria-labelledby="review-program-label" value={review.program} onChange={e=>filter({program:e.target.value})}><option value="">All programs{counts?` (${counts.programs.reduce((n,p)=>n+p.count,0)})`:''}</option>{counts?.programs.map(p=><option key={p.slug} value={p.slug}>{p.label} ({p.count})</option>)}</select></label></div></div>
      <p role="status" className="review-summary">{loading?'Searching records…':listError?'Records unavailable':`${counts?.total??0} matching ${counts?.total===1?"record":"records"}`}</p>
      {listError?<div role="alert"><p>{listError}</p><button type="button" onClick={()=>void refresh()}>Retry records</button></div>:<div aria-busy={loading}>{rows.length?<ul className="admin-records">{rows.map(row=><li key={row.id} className={cn('admin-record',departmentAccentFor(row.program_id).className)}>
        <div className="admin-record-head"><strong className="admin-record-title" title={paperTitle(row.title)}>{paperTitle(row.title)}</strong><ProgramBadge slug={row.program_id} label="Uncategorized"/></div>
        <p className="review-authors">{authorNames(row.authors||'')||'Authors not recorded'}</p><KeywordChips keywords={row.keywords} max={3}/>
        <div className="admin-record-foot"><div className="admin-record-meta"><span>{row.year}</span><StatusBadge status={row.status}/>{row.has_file?<span>PDF attached</span>:<span className="warn">No PDF</span>}</div>
        <div className="admin-record-actions"><button type="button" disabled={busy||importBusy||loading} onClick={()=>edit(row)}><Pencil aria-hidden="true" size={16}/>Edit</button><button type="button" className="danger" disabled={busy||importBusy||loading} onClick={()=>remove(row)} aria-label={`Delete ${paperTitle(row.title)}`}><Trash2 aria-hidden="true" size={16}/>Delete</button></div></div>
      </li>)}</ul>:!loading&&<p>No records match. Try another search, status, or program.</p>}</div>}
      {counts&&counts.pages>1&&<nav className="pagination" aria-label="Review queue pages"><button disabled={loading||counts.page<=1} type="button" onClick={()=>filter({page:counts.page-1})}>Previous</button><span>Page {counts.page} of {counts.pages}</span><button disabled={loading||counts.page>=counts.pages} type="button" onClick={()=>filter({page:counts.page+1})}>Next</button></nav>}
      <button className="button button-outline" type="button" disabled={loading||busy} onClick={()=>void refresh()}>Refresh records</button></section>
    <section className="admin-panel" id="record-form" aria-labelledby="admin-form-title"><h2 id="admin-form-title">{editing?'Edit Research Record':'Add Research Record'}</h2><p>Pending records are hidden from public search. Verified records are public.</p><div className="admin-form-actions"><button type="button" className="button button-outline" aria-pressed={!batch} disabled={busy||importBusy} onClick={()=>setBatch(false)}>Add record</button><button type="button" className="button button-outline" aria-pressed={batch} disabled={busy||importBusy} onClick={()=>setBatch(true)}>Upload multiple records</button></div>{batch?<BatchImporter programs={programs} onImported={refresh} onBusy={setImportBusy}/>:<form onSubmit={event=>void save(event)} noValidate className="admin-form" aria-busy={busy}>
      <label>Title<input required maxLength={300} {...invalid('title')} value={form.title} onChange={e=>set('title',e.target.value)}/>{errorText('title')}</label>
      <label><span id="record-authors-label">Authors</span><small id="record-authors-help">One per line: Given name | Family name | Optional suffix</small><textarea aria-labelledby="record-authors-label" {...invalid('authors','record-authors-help')} required rows={3} value={form.authors} onChange={e=>set('authors',e.target.value)}/>{errorText('authors')}</label>
      <div className="admin-form-row"><label><span id="record-program-label">Program</span><select aria-labelledby="record-program-label" {...invalid('program_id')} className={departmentAccentFor(programs.find(p=>String(p.id)===form.program_id)?.slug||'').className} required value={form.program_id} onChange={e=>set('program_id',e.target.value)}><option value="">Select program</option>{programs.map(p=><option key={p.id} value={p.id}>{p.name}{p.major?` — ${p.major}`:''}</option>)}</select>{errorText('program_id')}</label><label><span id="record-year-label">Year</span><select aria-labelledby="record-year-label" {...invalid('year')} required value={form.year} onChange={e=>set('year',e.target.value)}>{researchYears().map(year=><option value={year} key={year}>{year}</option>)}</select>{errorText('year')}</label></div>
      <label>Category<input value="Research Paper" readOnly/></label>
      <KeywordInput id="record-keywords" entries={form.keywords} draft={form.keywordDraft} disabled={busy||importBusy} onChange={(keywords,keywordDraft)=>setForm(f=>({...f,keywords,keywordDraft}))}/>
      <label><span id="record-abstract-label">Abstract <small>Required to publish as verified</small></span><textarea aria-labelledby="record-abstract-label" {...invalid('abstract')} aria-required={form.status==='verified'||undefined} rows={5} className={shake?'field-attention':undefined} onAnimationEnd={()=>setShake(false)} value={form.abstract} onChange={e=>set('abstract',e.target.value)}/>{errorText('abstract')}</label>
      <SegmentedControl legend="Status" required value={legacyDemo?'demo':form.status} onChange={status=>{if(status!=='demo')set('status',status);}} options={statusOptions} error={statusError}/>
      {legacyDemo&&<p className="admin-demo-note">Demo record, sample content only</p>}
      <label>PDF <small>Optional, up to 10 MB; available only to administrators</small><input ref={fileInput} type="file" accept="application/pdf,.pdf" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
      <div className="admin-form-actions"><button className="button button-primary" disabled={busy||importBusy} type="submit">{busy?'Saving…':editing?'Save changes':'Add record'}</button>{editing&&<button className="button button-outline" type="button" disabled={busy} onClick={resetForm}>Cancel edit</button>}</div>
    </form>}<PublishCheckDialog missing={dialogMissing} onBack={backToEditing} onSavePending={()=>{setDialogMissing(null);void save(undefined,'pending');}}/><div className="admin-save-feedback"><p role="status">{success}</p>{success&&<button type="button" className="button button-outline" onClick={()=>setSuccess('')}>Dismiss</button>}</div><p role="alert" className="admin-notice">{notice}</p></section>
  </div>;
}





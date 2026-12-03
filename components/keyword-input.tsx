'use client';
import {useRef,useState,type ClipboardEvent,type KeyboardEvent} from 'react';
import {X} from 'lucide-react';
import {finishKeywords,groupKeywordEntries,readKeywordInput} from '@/lib/keywords.mjs';

/** Every entry, including the phrase still in the input. Used when the paper is saved. */
export function commitKeywordDraft(entries:string[],draft:string){return finishKeywords([...entries,...groupKeywordEntries([draft])]);}

/**
 * Keyword entries for the admin form. Each entry holds at most two meaningful words:
 * a third meaningful word starts a new entry, and a comma or Enter commits the current one.
 */
export function KeywordInput({id,entries,draft,onChange,disabled}:{id:string;entries:string[];draft:string;onChange:(entries:string[],draft:string)=>void;disabled?:boolean}){
 const input=useRef<HTMLInputElement>(null),[announcement,setAnnouncement]=useState('');
 function update(text:string){
  const {commit,rest}=readKeywordInput(text);
  if(commit.length){onChange(finishKeywords([...entries,...commit]),rest);setAnnouncement(`Added ${commit.join(', ')}`);}
  else onChange(entries,text);
 }
 function keyDown(event:KeyboardEvent<HTMLInputElement>){
  if(event.key!=='Enter')return;
  // Enter commits the current entry instead of submitting the paper form.
  event.preventDefault();
  const added=groupKeywordEntries([draft]);
  if(added.length){onChange(finishKeywords([...entries,...added]),'');setAnnouncement(`Added ${added.join(', ')}`);}
  else onChange(entries,'');
 }
 function paste(event:ClipboardEvent<HTMLInputElement>){
  // Inputs drop line breaks from pasted text, so they become commas first.
  const text=event.clipboardData.getData('text');if(!/[\r\n]/.test(text))return;
  event.preventDefault();
  const el=event.currentTarget,start=el.selectionStart??draft.length,end=el.selectionEnd??draft.length;
  update(draft.slice(0,start)+text.replace(/\r?\n+/g,', ')+draft.slice(end));
 }
 function remove(keyword:string){onChange(entries.filter(k=>k!==keyword),draft);setAnnouncement(`Removed ${keyword}`);input.current?.focus();}
 function edit(keyword:string){
  // The entry moves back into the input; any phrase already there is kept as its own entry.
  onChange(commitKeywordDraft(entries.filter(k=>k!==keyword),draft),keyword);
  setAnnouncement(`Editing ${keyword}`);
  requestAnimationFrame(()=>{const el=input.current;if(el){el.focus();el.setSelectionRange(keyword.length,keyword.length);}});
 }
 return <div className="keyword-input">
  <label htmlFor={id}>Keywords <small id={id+'-help'}>Up to two main words per keyword. Press Enter or type a comma to add one.</small></label>
  {entries.length>0&&<ul className="keyword-entries" aria-label="Keywords added">{entries.map(keyword=><li key={keyword} className="keyword-entry">
   <button type="button" className="keyword-entry-text" disabled={disabled} onClick={()=>edit(keyword)} aria-label={`Edit keyword ${keyword}`} title="Edit">{keyword}</button>
   <button type="button" className="keyword-entry-remove" disabled={disabled} onClick={()=>remove(keyword)} aria-label={`Remove keyword ${keyword}`}><X aria-hidden="true" size={14}/></button>
  </li>)}</ul>}
  <input ref={input} id={id} aria-describedby={id+'-help'} autoComplete="off" disabled={disabled} value={draft} onChange={e=>update(e.target.value)} onKeyDown={keyDown} onPaste={paste} placeholder={entries.length?'Add another keyword':'e.g. machine learning, quality of life'}/>
  <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
 </div>;
}

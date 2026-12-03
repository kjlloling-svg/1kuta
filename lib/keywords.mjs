/** Normalize legacy storage and form input into unique, readable keywords. @param {unknown} value @returns {string[]} */
export function normalizeKeywords(value){
 let items=value;
 if(typeof items==='string'){
  const input=items.trim();if(!input)return [];
  try{items=JSON.parse(input);}catch{if(input.startsWith('[')||input.startsWith('{'))return [];items=input.split(',');}
  if(typeof items==='string')items=items.split(',');
 }
 if(!Array.isArray(items))return [];
 const seen=new Set();return items.flatMap(item=>{if(typeof item!=='string')return [];const word=item.replace(/\s+/g,' ').trim();const key=word.toLocaleLowerCase('en');if(!word||seen.has(key))return [];seen.add(key);return [word];});
}

/** Function words that do not count toward a keyword's two meaningful words. Shared by the admin form and the server. */
export const KEYWORD_FUNCTION_WORDS=new Set(['a','an','the','and','or','nor','but','of','in','on','at','to','for','from','by','with','into','onto','upon','as','via','vs','versus','per','than','about','among','between','through','within','without','toward','towards','ng','sa','ang','mga']);
export const KEYWORD_MAX_MEANINGFUL=2;
const bare=word=>word.toLocaleLowerCase('en').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
/** @param {string} word */
export function isFunctionWord(word){const key=bare(word);return !key||KEYWORD_FUNCTION_WORDS.has(key);}
// A word still being typed may turn out to be a function word ("o" → "of"), so it does not start a new entry yet.
const mayBecomeFunctionWord=word=>{const key=bare(word);return !key||[...KEYWORD_FUNCTION_WORDS].some(f=>f.startsWith(key));};
const meaningfulCount=words=>words.filter(w=>!isFunctionWord(w)).length;
/**
 * Split one phrase into entries of at most two meaningful words, keeping function words as typed.
 * Function words between two entries open the next entry ("machine learning in education" → "machine learning", "in education").
 * @param {string} phrase @param {{typing?:boolean}} [options] typing: the last word may still be incomplete.
 * @returns {string[]}
 */
export function groupKeywordPhrase(phrase,{typing=false}={}){
 const words=String(phrase??'').trim().split(/\s+/).filter(Boolean),entries=[];
 let current=[],meaningful=0,trailing=0;
 words.forEach((word,index)=>{
  const fn=isFunctionWord(word)||(typing&&index===words.length-1&&mayBecomeFunctionWord(word));
  if(fn){current.push(word);trailing++;return;}
  if(meaningful===KEYWORD_MAX_MEANINGFUL){const carry=current.splice(current.length-trailing,trailing);entries.push(current.join(' '));current=carry;meaningful=0;}
  current.push(word);meaningful++;trailing=0;
 });
 if(current.length)entries.push(current.join(' '));
 return typing?entries:entries.filter(entry=>meaningfulCount(entry.split(' '))>0);
}
/** Entries ready to keep: blank and function-word-only entries are dropped, duplicates removed. */
export function finishKeywords(entries){return normalizeKeywords(entries.filter(entry=>meaningfulCount(String(entry).trim().split(/\s+/))>0));}
/**
 * Group saved keyword entries on the server. Entries already stored on the record are kept exactly as they were.
 * @param {string[]} entries @param {string[]} [stored]
 */
export function groupKeywordEntries(entries,stored=[]){
 const keep=new Set(normalizeKeywords(stored).map(k=>k.toLocaleLowerCase('en')));
 return finishKeywords(entries.flatMap(entry=>{const text=String(entry).replace(/\s+/g,' ').trim();return keep.has(text.toLocaleLowerCase('en'))?[text]:text.split(/[,\n]/).flatMap(part=>groupKeywordPhrase(part));}));
}
/**
 * Read the keyword input as the admin types or pastes. Commas and new lines commit entries; a third meaningful word starts a new entry.
 * @param {string} text @returns {{commit:string[],rest:string}}
 */
export function readKeywordInput(text){
 const parts=String(text??'').split(/[,\n\r]/),last=parts.pop()??'';
 const commit=parts.flatMap(part=>groupKeywordPhrase(part));
 const typed=groupKeywordPhrase(last,{typing:true});
 if(typed.length>1)commit.push(...typed.slice(0,-1));
 const rest=typed.length>1?typed[typed.length-1]+(/\s$/.test(last)?' ':''):last.replace(/^\s+/,'');
 return {commit:finishKeywords(commit),rest};
}

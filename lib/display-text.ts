const acronyms=new Set(['IPRA','SDLC','MATATAG','SLSU','IT','ICT','SDG']);
// Function words stay lowercase unless they open or close a title or follow a colon or dash.
// Includes the Filipino function words "ng", "sa" and "mga" used in some paper titles.
const minorWords=new Set(['a','an','the','and','but','or','nor','for','so','yet','as','at','by','in','of','off','on','per','to','up','via','vs','from','into','onto','with','than','ng','sa','mga']);
function capitalizePart(part:string,force:boolean){
 const match=/^([^\p{L}\p{N}]*)([\p{L}\p{N}][\p{L}\p{N}'’.]*)(.*)$/u.exec(part);
 if(!match)return part;
 const [,lead,core,tail]=match;
 // Acronyms and deliberate mixed case (SLSU, ESP32, iPhone) keep their capitals.
 if(core.length>1&&(core===core.toUpperCase()&&/\p{L}/u.test(core)||/\p{Lu}/u.test(core.slice(1))))return part;
 const lower=core.toLowerCase();
 if(!force&&minorWords.has(lower))return lead+lower+tail;
 return lead+core[0].toUpperCase()+core.slice(1)+tail;
}
/** Title case: capitalize major words and the first and last word; keep function words lowercase. */
export function titleCase(text:string){
 const tokens=text.split(/(\s+)/),words=tokens.map((token,index)=>/\S/.test(token)?index:-1).filter(index=>index>=0);
 const first=words[0],last=words[words.length-1];
 let forceNext=true;
 return tokens.map((token,index)=>{
  if(!/\S/.test(token))return token;
  const force=forceNext||index===first||index===last;
  forceNext=/[:—–?!.]$/.test(token)||token==='-';
  // Each part of a hyphenated or dashed compound is capitalized; inner function words stay lowercase (Up-to-Date, Sign-In).
  const parts=token.split(/([-–—])/);
  return parts.map((part,i)=>i%2?part:capitalizePart(part,i===0?force:i===parts.length-1)).join('');
 }).join('');
}
export function paperTitle(title:string){
 const text=title!==title.toUpperCase()?title:title.toLowerCase().replace(/[\p{L}]+/gu,word=>{
   if(word==='gumaca')return 'Gumaca';
   return acronyms.has(word.toUpperCase())?word.toUpperCase():word;
 });
 return titleCase(text);
}
export function authorNames(names:string){
 return names.split(', ').map(name=>name===name.toUpperCase()?name.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(_,start,letter)=>start+letter.toUpperCase()):name).join(', ');
}

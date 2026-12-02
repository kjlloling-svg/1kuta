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
// Proper nouns and acronyms that stay capitalized in sentence-case titles (looked up in lowercase).
const properWords=new Map(['Gumaca','Quezon','Luzon','Philippines','Philippine','Filipino','Filipinos','Tagalog','English','Calauag','Atimonan','Lopez','Plaridel','Unisan','Pagbilao','Lucena','Manila','Macalelon','Guinayangan','Tagkawayan','Catanauan','Agdangan','Mulanay','Buenavista',
 'January','February','March','April','May','June','July','August','September','October','November','December','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday',
 'SLSU','ICT','IPRA','SDLC','SDG','SDGs','MATATAG','BSIT','BSBA','BSEd','HRDM','AI','IoT','HUMSS','ABM','TVL','DepEd','CHED','TESDA','LGU','LGUs','4Ps','COVID-19','ESP32'].map(word=>[word.toLowerCase(),word]));
// Multi-word names whose ordinary words (State, University, Campus) are capitalized only together.
const properPhrases=['Southern Luzon State University','Gumaca Campus','Quezon Province','Department of Education','Commission on Higher Education'];
const capitalFirst=(s:string)=>s.replace(/^([^\p{L}\p{N}]*)(\p{Ll})/u,(_,lead,letter)=>lead+letter.toUpperCase());
/** APA sentence case: capitalize the first word, the first word after a colon, proper nouns and acronyms. */
export function sentenceCase(title:string){
 const text=title.replace(/\s+/g,' ').trim();
 const allCaps=text===text.toUpperCase()&&/\p{L}/u.test(text);
 const words=text.split(' ');
 // A title already typed in sentence case keeps its capitals, including names not in the lists above.
 const typedSentenceCase=!allCaps&&words.some(word=>{const core=word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu,'');return core.length>=4&&/^\p{Ll}/u.test(core)&&!minorWords.has(core.toLowerCase());});
 let result=typedSentenceCase?text:words.map(word=>word.split(/([-–—\/])/).map((part,i)=>{
  if(i%2)return part;
  const match=/^([^\p{L}\p{N}]*)([\p{L}\p{N}][\p{L}\p{N}'’.-]*?)(['’]s)?([^\p{L}\p{N}]*)$/u.exec(part);
  if(!match)return part.toLowerCase();
  const [,lead,core,possessive='',tail]=match,known=properWords.get(core.toLowerCase());
  const keep=known??(allCaps?(acronyms.has(core)?core:null):(core.length>1&&core===core.toUpperCase()&&/\p{L}/u.test(core))||/\p{Lu}/u.test(core.slice(1))?core:null);
  return lead+(keep??core.toLowerCase())+possessive.toLowerCase()+tail;
 }).join('')).join(' ');
 // The phrases hold only letters and spaces, so they are safe to use as patterns.
 for(const phrase of properPhrases)result=result.replace(new RegExp(`\\b${phrase}\\b`,'giu'),phrase);
 // The first word, and the first word after a colon, question mark or exclamation point, start with a capital.
 return capitalFirst(result).replace(/([:?!]\s+)(\p{Ll})/gu,(_,gap,letter)=>gap+letter.toUpperCase());
}

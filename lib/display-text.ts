const acronyms=new Set(['IPRA','SDLC','MATATAG','SLSU','IT','ICT','SDG']);
export function paperTitle(title:string){
 if(title!==title.toUpperCase())return title;
 return title.toLowerCase().replace(/[\p{L}]+/gu,(word,offset)=>{
   if(word==='gumaca')return 'Gumaca';
   if(acronyms.has(word.toUpperCase()))return word.toUpperCase();
   return /\p{L}/u.test(title.slice(0,offset))?word:word[0].toUpperCase()+word.slice(1);
 });
}
export function authorNames(names:string){
 return names.split(', ').map(name=>name===name.toUpperCase()?name.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(_,start,letter)=>start+letter.toUpperCase()):name).join(', ');
}

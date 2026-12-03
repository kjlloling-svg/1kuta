/** Escape text for the HTML clipboard format. */
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
/**
 * Citation HTML for word processors: Times New Roman 12 pt, italic parts kept as italics.
 * @param {{text:string,italic?:boolean}[]} parts
 */
export function citationHtml(parts){
 const body=parts.map(p=>p.italic?`<i style="font-style:italic">${escapeHtml(p.text)}</i>`:escapeHtml(p.text)).join('');
 return `<span style="font-family:'Times New Roman',Times,serif;font-size:12pt">${body}</span>`;
}
/** Copy a citation (plain text, plus formatted HTML when given), with a fallback when clipboard permission is blocked. */
export async function copyCitation(text,html,container,platform=globalThis){
 try{
 const clipboard=platform.navigator?.clipboard;
 if(html&&clipboard?.write&&platform.ClipboardItem){await clipboard.write([new platform.ClipboardItem({'text/plain':new platform.Blob([text],{type:'text/plain'}),'text/html':new platform.Blob([html],{type:'text/html'})})]);}
 else if(!html&&clipboard?.writeText)await clipboard.writeText(text);
 else throw new Error('Clipboard unavailable');
 return true;
 }catch{
 // The copy command still carries both formats, so the fallback keeps italics and the font.
 const doc=platform.document,focused=doc.activeElement,field=doc.createElement('textarea');field.value=text;field.style.position='fixed';field.style.opacity='0';(container||doc.body).appendChild(field);field.select();
 const fill=event=>{if(!event.clipboardData)return;event.clipboardData.setData('text/plain',text);if(html)event.clipboardData.setData('text/html',html);event.preventDefault();};
 let copied=false;doc.addEventListener?.('copy',fill);try{copied=doc.execCommand('copy');}catch{}finally{doc.removeEventListener?.('copy',fill);field.remove();focused?.focus();}return copied;
 }
}

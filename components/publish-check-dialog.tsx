'use client';
import {useEffect,useId,useRef} from 'react';
import {INCOMPLETE_PAPER_MESSAGE,RECORD_REQUIREMENTS,requirementLabel,type RequiredField} from '@/lib/paper-requirements';

/** Stops publication when required details are missing. Slides up from the bottom of the screen to the center. */
export function PublishCheckDialog({missing,onBack,onSavePending}:{missing:RequiredField[]|null;onBack:()=>void;onSavePending:()=>void}){
 const id=useId(),dialog=useRef<HTMLDialogElement>(null),choice=useRef<'back'|'pending'>('back');
 useEffect(()=>{const el=dialog.current;if(!el)return;if(missing&&!el.open){choice.current='back';el.showModal();}else if(!missing&&el.open)el.close();},[missing]);
 // A pending record still needs these details, so saving it as pending is not possible until they are added.
 const blocking=(missing||[]).filter(field=>RECORD_REQUIREMENTS.includes(field));
 const close=(next:'back'|'pending')=>{choice.current=next;dialog.current?.close();};
 return <dialog ref={dialog} className="publish-check-dialog" aria-labelledby={id+'-title'} aria-describedby={id+'-message'}
  onClose={()=>{if(choice.current==='pending')onSavePending();else onBack();}}>
  <h2 id={id+'-title'}>{INCOMPLETE_PAPER_MESSAGE}</h2>
  <div id={id+'-message'}>
   <p>This paper is missing the following required details:</p>
   <ul className="publish-check-list">{(missing||[]).map(field=><li key={field}>{requirementLabel(field)}</li>)}</ul>
   <p>Would you like to add these details now or save the paper as pending?</p>
  </div>
  {blocking.length>0&&<p className="publish-check-note" id={id+'-note'}>A pending record also needs {blocking.map(requirementLabel).join(', ')}. Add {blocking.length>1?'them':'it'} to save the paper.</p>}
  <div className="publish-check-actions">
   <button type="button" className="button button-primary" autoFocus onClick={()=>close('back')}>Back to editing</button>
   <button type="button" className="button button-outline" disabled={blocking.length>0} aria-describedby={blocking.length?id+'-note':undefined} onClick={()=>close('pending')}>Save as pending</button>
  </div>
 </dialog>;
}

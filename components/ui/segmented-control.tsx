'use client';

import {useId,useRef,type KeyboardEvent} from 'react';
import type {LucideIcon} from 'lucide-react';
import {cn} from '@/lib/utils';

export type SegmentedOption<T extends string>={value:T;label:string;Icon?:LucideIcon;activeClass:string;disabled?:boolean};
export type SegmentedControlProps<T extends string>={legend:string;value:T;options:SegmentedOption<T>[];onChange:(value:T)=>void;error?:string;required?:boolean};

export function SegmentedControl<T extends string>({legend,value,options,onChange,error,required=false}:SegmentedControlProps<T>){
 const id=useId(),buttons=useRef<(HTMLButtonElement|null)[]>([]);
 const selected=options.findIndex(option=>option.value===value&&!option.disabled);
 const tabIndex=selected>=0?selected:options.findIndex(option=>!option.disabled);
 function navigate(event:KeyboardEvent<HTMLButtonElement>,index:number){
  const enabled=options.map((option,i)=>option.disabled?-1:i).filter(i=>i>=0);
  if(!enabled.length)return;
  let next:number;
  if(event.key==='Home')next=enabled[0];
  else if(event.key==='End')next=enabled[enabled.length-1];
  else if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(event.key)){
   const direction=event.key==='ArrowRight'||event.key==='ArrowDown'?1:-1;
   next=enabled[(enabled.indexOf(index)+direction+enabled.length)%enabled.length];
  }else return;
  event.preventDefault();onChange(options[next].value);buttons.current[next]?.focus();
 }
 return <fieldset className="segmented-control"><legend id={id+'-legend'}>{legend}</legend>
  <div role="radiogroup" aria-labelledby={id+'-legend'} aria-required={required||undefined} aria-invalid={!!error} aria-describedby={error?id+'-error':undefined} className="segmented-options">
   {options.map((option,index)=><button key={option.value} ref={node=>{buttons.current[index]=node;}} type="button" role="radio" disabled={option.disabled}
    aria-checked={value===option.value} tabIndex={index===tabIndex?0:-1} onClick={()=>onChange(option.value)} onKeyDown={event=>navigate(event,index)}
    className={cn('segmented-option',value===option.value&&option.activeClass)}>
    {option.Icon&&<option.Icon aria-hidden="true" size={16}/>}<span>{option.label}</span>
   </button>)}
  </div>{error&&<p id={id+'-error'} role="alert" className="segmented-error">{error}</p>}
 </fieldset>;
}

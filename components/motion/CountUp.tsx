'use client';

// Adapted from React Bits CountUp (David Haz); see ../backgrounds/REACT-BITS-LICENSE.txt.
// Reserve the final text's width instead of collapsing entering digit columns.
import {animate,cubicBezier,useInView,useReducedMotion} from 'motion/react';
import {useCallback,useEffect,useRef,type CSSProperties} from 'react';

export type CountUpProps={to:number;from?:number;mode?:'count'|'roll';easing?:'easeOut'|'linear'|'expo'|'spring';format?:'standard'|'compact';decimals?:number;direction?:'up'|'down';trigger?:'view'|'load';replayOnHover?:boolean;delay?:number;duration?:number;className?:string;style?:CSSProperties;startWhen?:boolean;separator?:string;prefix?:string;suffix?:string;onStart?:()=>void;onEnd?:()=>void};
const CELL=1.2,STAGGER=.07;
const mod10=(n:number)=>((n%10)+10)%10;
const clamp=(n:number)=>Math.min(1,Math.max(0,n));
const easings={linear:(n:number)=>n,easeOut:cubicBezier(.33,1,.68,1),expo:(n:number)=>n>=1?1:(1-2**(-10*n))/(1-2**-10),spring:(n:number)=>n>=1?1:1-Math.exp(-8*n)*Math.cos(10*n)};
const srOnly:CSSProperties={position:'absolute',width:1,height:1,padding:0,margin:-1,overflow:'hidden',clip:'rect(0,0,0,0)',whiteSpace:'nowrap',border:0};
export default function CountUp({to,from=0,mode='count',easing='easeOut',format='standard',decimals=0,direction='up',trigger='view',replayOnHover=false,delay=0,duration=2,className='',style,startWhen=true,separator='',prefix='',suffix='',onStart,onEnd}:CountUpProps){
 const ref=useRef<HTMLSpanElement>(null),visual=useRef<HTMLSpanElement>(null),fallback=useRef<HTMLSpanElement>(null);
 const start=direction==='down'?to:from,end=direction==='down'?from:to;
 const current=useRef(start),started=useRef(false),replay=useRef<(()=>void)|null>(null);
 const callbacks=useRef({onStart,onEnd});
 const inView=useInView(ref,{once:true,margin:'0px'}),reduced=useReducedMotion();
 const active=trigger==='load'||inView;
 const scale=format==='compact'?([1e12,1e9,1e6,1e3].find(n=>Math.abs(end)>=n)||1):1;
 const unit=scale===1?'':({1000:'K',1000000:'M',1000000000:'B',1000000000000:'T'} as Record<number,string>)[scale];
 const formatValue=useCallback((value:number)=>{const [integer,fraction]=(value/scale).toFixed(decimals).split('.');return prefix+(separator?integer.replace(/\B(?=(\d{3})+(?!\d))/g,separator):integer)+(fraction?'.'+fraction:'')+unit+suffix;},[scale,decimals,prefix,separator,unit,suffix]);
 useEffect(()=>{callbacks.current={onStart,onEnd};},[onStart,onEnd]);
 useEffect(()=>{
  const box=visual.current,placeholder=fallback.current;if(!box||!placeholder||!startWhen||(!active&&!reduced))return;
  let controls:ReturnType<typeof animate>|undefined;
  const run=(spin=false)=>{
   controls?.stop();const a=started.current?current.current:start;started.current=true;
   const finish=()=>{box.textContent=formatValue(end);current.current=end;callbacks.current.onEnd?.();};
   box.replaceChildren();placeholder.style.visibility='hidden';callbacks.current.onStart?.();
   if(reduced||duration<=0){finish();return;}
   const ease=easings[easing];
   if(mode==='count'){
    controls=animate(a,end,{duration,delay,ease,onUpdate:value=>{current.current=value;box.textContent=formatValue(value);},onComplete:finish});return;
   }
   // Align the starting and target digits by their decimal place, as in buildRoll.
   const endText=formatValue(end),startText=formatValue(a);
   const fromDigits=Array.from(startText.replace(/\D/g,'')),toDigits=Array.from(endText.replace(/\D/g,''));
   const columns:{strip:HTMLSpanElement;cells:HTMLSpanElement[];from:number;delta:number}[]=[];
   let digit=0;
   for(const char of endText){
    const slot=document.createElement('span');slot.style.cssText=`display:inline-block;height:${CELL}em;line-height:${CELL}em;overflow:hidden;`;
    if(!/\d/.test(char)){slot.textContent=char;box.appendChild(slot);continue;}
    const rank=toDigits.length-1-digit,initial=Number(fromDigits[fromDigits.length-1-rank]??0),target=Number(char),up=spin||end>=a;
    const base=up?mod10(target-initial):-mod10(initial-target);
    const turns=spin?Math.max(1,3-rank):Math.min(Math.floor(Math.abs(end-a)/(scale*10**(rank+1))),Math.max(0,3-rank));
    const delta=base+(up?10:-10)*turns,strip=document.createElement('span');strip.style.cssText='display:flex;flex-direction:column;';
    const cells=[-1,0,1,2].map(offset=>{const cell=document.createElement('span');cell.style.height=`${CELL}em`;cell.textContent=String(mod10(initial+offset));strip.appendChild(cell);return cell;});
    slot.appendChild(strip);box.appendChild(slot);columns.push({strip,cells,from:initial,delta});digit++;
   }
   const stagger=columns.length>1?Math.min(STAGGER,duration*.4/(columns.length-1)):0,span=Math.max(.001,duration-stagger*(columns.length-1));
   const render=(time:number)=>{columns.forEach((column,i)=>{const u=clamp((time-i*stagger)/span),pos=column.from+column.delta*ease(u),base=Math.floor(pos);column.cells.forEach((cell,j)=>{cell.textContent=String(mod10(base+j-1));});column.strip.style.transform=`translateY(${-(1+pos-base)*CELL}em)`;});current.current=a+(end-a)*ease(clamp(time/duration));};
   render(0);controls=animate(0,duration,{duration,delay,ease:'linear',onUpdate:render,onComplete:finish});
  };
  run();replay.current=()=>run(mode==='roll');
  return()=>{controls?.stop();replay.current=null;};
 },[active,startWhen,reduced,end,start,mode,easing,duration,delay,formatValue,scale]);
 const finalText=formatValue(end);
 return <span ref={ref} className={className} style={{display:'inline-grid',position:'relative',fontVariantNumeric:'tabular-nums',whiteSpace:'nowrap',lineHeight:CELL,...style}} onPointerEnter={replayOnHover&&!reduced?()=>replay.current?.():undefined}>
  <span ref={fallback} aria-hidden="true" style={{gridArea:'1/1'}}>{finalText}</span>
  <span ref={visual} aria-hidden="true" style={{gridArea:'1/1',display:'inline-flex',whiteSpace:'pre',pointerEvents:'none'}}/>
  <span style={srOnly}>{finalText}</span>
 </span>;
}

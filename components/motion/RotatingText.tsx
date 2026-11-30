'use client';

// Adapted from React Bits RotatingText (David Haz); see ../backgrounds/REACT-BITS-LICENSE.txt.
import {forwardRef,useCallback,useEffect,useImperativeHandle,useRef,useState,type CSSProperties,type MouseEventHandler} from 'react';
import {AnimatePresence,motion,useReducedMotion,type TargetAndTransition,type Transition} from 'motion/react';
import './RotatingText.css';

export type RotatingTextHandle={next:()=>void;previous:()=>void;jumpTo:(index:number)=>void;reset:()=>void};
export type RotatingTextProps={
 texts:string[];effect?:'slide'|'flip'|'blur'|'scale'|'drop';direction?:'up'|'down';highlight?:boolean;highlightColor?:string;
 rotationInterval?:number;staggerDuration?:number;staggerFrom?:'first'|'last'|'center'|'random'|number;splitBy?:string;
 loop?:boolean;auto?:boolean;pauseOnHover?:boolean;blur?:number;initial?:TargetAndTransition;animate?:TargetAndTransition;exit?:TargetAndTransition;
 transition?:Transition;animatePresenceMode?:'wait'|'sync';animatePresenceInitial?:boolean;onNext?:(index:number)=>void;
 mainClassName?:string;splitLevelClassName?:string;elementLevelClassName?:string;style?:CSSProperties;accessiblePrefix?:string;
 onMouseEnter?:MouseEventHandler<HTMLSpanElement>;onMouseLeave?:MouseEventHandler<HTMLSpanElement>;
};
type Preset={initial:TargetAndTransition;animate:TargetAndTransition;exit:TargetAndTransition;transition:Transition};
const spring:Transition={type:'spring',damping:25,stiffness:300};
const effects:Record<NonNullable<RotatingTextProps['effect']>,(up:boolean)=>Preset>={
 slide:up=>({initial:{y:up?'100%':'-100%',opacity:0},animate:{y:0,opacity:1},exit:{y:up?'-120%':'120%',opacity:0},transition:spring}),
 flip:up=>({initial:{rotateX:up?-90:90,opacity:0},animate:{rotateX:0,opacity:1},exit:{rotateX:up?90:-90,opacity:0},transition:{duration:.6,ease:[.34,1.4,.64,1]}}),
 blur:up=>({initial:{y:up?'45%':'-45%',opacity:0},animate:{y:0,opacity:1},exit:{y:up?'-45%':'45%',opacity:0},transition:{duration:.55,ease:[.22,1,.36,1]}}),
 scale:up=>({initial:{scale:up?.35:1.7,opacity:0},animate:{scale:1,opacity:1},exit:{scale:up?1.7:.35,opacity:0},transition:{type:'spring',damping:17,stiffness:240}}),
 drop:()=>({initial:{y:'-110%',opacity:0},animate:{y:0,opacity:1},exit:{y:'110%',opacity:0},transition:{type:'spring',damping:18,stiffness:320,mass:.9}}),
};
const segmenter=new Intl.Segmenter('en',{granularity:'grapheme'});
const RotatingText=forwardRef<RotatingTextHandle,RotatingTextProps>(function RotatingText({texts,effect='slide',direction='up',highlight=false,highlightColor='#a855f7',rotationInterval=2000,staggerDuration=0,staggerFrom='first',splitBy='characters',loop=true,auto=true,pauseOnHover=false,blur=0,initial,animate,exit,transition,animatePresenceMode='wait',animatePresenceInitial=false,onNext,mainClassName='',splitLevelClassName='',elementLevelClassName='',style,accessiblePrefix='',onMouseEnter,onMouseLeave},ref){
 const [index,setIndex]=useState(0),[hovered,setHovered]=useState(false);
 const reduced=useReducedMotion();const indexRef=useRef(0),callback=useRef(onNext);
 useEffect(()=>{callback.current=onNext;},[onNext]);
 const last=Math.max(0,texts.length-1),active=reduced?0:Math.min(index,last);
 const goTo=useCallback((value:number)=>{const next=reduced?0:Math.max(0,Math.min(value,last));if(next===indexRef.current)return;indexRef.current=next;setIndex(next);callback.current?.(next);},[last,reduced]);
 const next=useCallback(()=>goTo(indexRef.current<last?indexRef.current+1:loop?0:last),[goTo,last,loop]);
 useImperativeHandle(ref,()=>({next,previous:()=>goTo(indexRef.current>0?indexRef.current-1:loop?last:0),jumpTo:goTo,reset:()=>goTo(0)}),[goTo,last,loop,next]);
 useEffect(()=>{if(!auto||reduced||(pauseOnHover&&hovered)||texts.length<2)return;const timer=setTimeout(next,rotationInterval);return()=>clearTimeout(timer);},[auto,reduced,pauseOnHover,hovered,texts.length,next,rotationInterval,index]);
 const text=texts[active]??'',preset=effects[effect](direction==='up');
 const pieces=splitBy==='characters'?Array.from(segmenter.segment(text),part=>part.segment):text.split(splitBy==='words'?' ':splitBy==='lines'?'\n':splitBy);
 const amount=blur||(effect==='blur'?10:0);
 const delay=(i:number)=>{const origin=staggerFrom==='last'?pieces.length-1:staggerFrom==='center'?Math.floor(pieces.length/2):typeof staggerFrom==='number'?staggerFrom:0;return (staggerFrom==='random'?(i*7+active*3)%Math.max(1,pieces.length):Math.abs(i-origin))*staggerDuration;};
 return <span className={`text-rotate ${highlight?'text-rotate-highlight':''} ${mainClassName}`} style={{...style,...(highlight?{backgroundColor:highlightColor}:{} )}} onMouseEnter={event=>{setHovered(true);onMouseEnter?.(event);}} onMouseLeave={event=>{setHovered(false);onMouseLeave?.(event);}}>
  <span className="text-rotate-sr-only">{accessiblePrefix}{text}</span>
  <span className="text-rotate-reserve" aria-hidden="true">{texts.map((word,i)=><span key={i}>{word}</span>)}</span>
  <span className="text-rotate-window" aria-hidden="true">
   {reduced?<span>{texts[0]}</span>:<AnimatePresence mode={animatePresenceMode} initial={animatePresenceInitial}><motion.span key={active} className={`text-rotate-word ${splitLevelClassName}`}>
    {pieces.map((piece,i)=><motion.span key={i} className={`text-rotate-element ${elementLevelClassName}`} initial={{...(initial??preset.initial),...(amount?{filter:`blur(${amount}px)`}:{})}} animate={{...(animate??preset.animate),...(amount?{filter:'blur(0px)'}:{})}} exit={{...(exit??preset.exit),...(amount?{filter:`blur(${amount}px)`}:{})}} transition={{...(transition??preset.transition),delay:delay(i)}}>{piece}{splitBy==='words'&&i<pieces.length-1?' ':''}</motion.span>)}
   </motion.span></AnimatePresence>}
  </span>
 </span>;
});
export default RotatingText;

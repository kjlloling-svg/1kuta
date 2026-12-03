'use client';
import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';

// Flow settings from the Programs page design.
const HUB=140,RADIUS=70,NODE_DISTANCE=.94,PULSE_SECONDS=2.6,PULSE_INTERVAL=2.05,PULSE_LENGTH=.33,LINE_WIDTH=1.6,PULSE_WIDTH=3,GLOW_DECAY=.95;
// Pulses wait for the entrance animation (hub, wires, then cards) to finish.
const ENTRANCE_SECONDS=1.5;
const clamp=(value:number)=>Math.min(1,Math.max(0,value)),percent=(value:number)=>`${value*100}%`;

/** Where a node sits and how its wire bends: the first half of the nodes on the left, the rest on the right. */
function routeStyle(index:number,count:number):CSSProperties{
 const half=Math.ceil(count/2),left=index<half,size=left?half:count-half;
 const offset=((left?index:index-half)+.5)/size-.5,bankSign=left?-1:1,bank=bankSign*.35*NODE_DISTANCE,cross=offset*NODE_DISTANCE;
 return {'--bank':percent(.5+bank),'--cross':percent(.5+cross),'--bank-gap':percent(Math.abs(bank)),'--cross-gap':percent(Math.abs(cross)),'--port':`calc(var(--hub) * ${Math.abs(offset)*.7})`,'--bank-sign':bankSign,'--cross-sign':offset<0?-1:1,'--order':index} as CSSProperties;
}

/**
 * Program cards wired to the KUTA archive at the center. On first view the hub, wires and cards animate in;
 * then a pulse travels from each program to the archive in turn and lights the hub as it arrives.
 * Motion pauses off screen and in background tabs, and is skipped when reduced motion is preferred.
 */
export function ArchiveFlow({items,center,description}:{items:{id:string;content:ReactNode}[];center:ReactNode;description:string}){
 const root=useRef<HTMLDivElement>(null),[active,setActive]=useState<string|null>(null);
 const count=items.length;
 useEffect(()=>{
  const map=root.current;if(!map||!count)return;
  const routes=[...map.querySelectorAll<HTMLElement>('.vcf-route')];
  const travel=PULSE_SECONDS*PULSE_LENGTH,cycle=Math.max(count*PULSE_INTERVAL,PULSE_SECONDS+travel);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let clock=-ENTRANCE_SECONDS,last=0,frame=0,visible=false;
  function tick(now:number){
   if(last)clock+=(now-last)/1000;last=now;
   let arrival=0;
   routes.forEach((route,index)=>{
    const time=clock-index*PULSE_INTERVAL,phase=time%cycle,moving=time>=0&&phase<PULSE_SECONDS+travel;
    route.style.setProperty('--pulse-visible',moving?'visible':'hidden');
    if(moving)route.style.setProperty('--dash-offset',String(PULSE_LENGTH-phase/PULSE_SECONDS));
    if(time<PULSE_SECONDS)return;
    arrival=Math.max(arrival,Math.exp(-((time-PULSE_SECONDS)%cycle)*(.5+3*clamp(GLOW_DECAY))));
   });
   map!.style.setProperty('--arrival',String(arrival));
   frame=requestAnimationFrame(tick);
  }
  function update(){
   cancelAnimationFrame(frame);last=0;
   const run=visible&&!document.hidden&&!reduce.matches;
   map!.style.setProperty('--art-play-state',run?'running':'paused');
   if(run)frame=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(visible)map.dataset.entered='true';
   update();
  },{threshold:.2});
  observer.observe(map);reduce.addEventListener('change',update);document.addEventListener('visibilitychange',update);
  return()=>{observer.disconnect();cancelAnimationFrame(frame);reduce.removeEventListener('change',update);document.removeEventListener('visibilitychange',update);routes.forEach(route=>route.style.removeProperty('--pulse-visible'));map.style.removeProperty('--arrival');};
 },[count]);
 const style={'--hub':`${HUB}px`,'--node':'60px','--radius':`${RADIUS}px`,'--intensity':.85,'--line-dark':'#779988','--line-light':'#789988','--pulse-dark':'#a1ffc1','--pulse-light':'#087543','--glow-dark':'#69f793','--glow-light':'#218c4c','--blur':'2.5px'} as CSSProperties;
 return <div ref={root} className="vcf archive-flow-map" style={style} role="group" aria-label={description}>
  {items.map((item,index)=><div key={item.id} className={'vcf-route'+(active===item.id?' is-active':'')} style={routeStyle(index,count)}
   onPointerEnter={()=>setActive(item.id)} onPointerLeave={()=>setActive(null)} onFocus={()=>setActive(item.id)} onBlur={()=>setActive(null)}>
   {(['wide','narrow'] as const).map(kind=><svg key={kind} className={`vcf-wire vcf-${kind}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none">
    {[0,1,2].map(layer=><path key={layer} d={kind==='wide'?'M0 0 C48 0 52 100 100 100':'M0 0 C0 48 100 52 100 100'} className={['vcf-line','vcf-pulse vcf-halo','vcf-pulse'][layer]} pathLength={1} vectorEffect="non-scaling-stroke" strokeWidth={layer===0?LINE_WIDTH:layer===1?PULSE_WIDTH+2:PULSE_WIDTH} strokeDasharray={layer?`${PULSE_LENGTH} 2`:undefined}/>)}
   </g></svg>)}
   <div className="vcf-node">{item.content}</div>
  </div>)}
  <div className="vcf-hub"><div className="vcf-center">{center}</div></div>
 </div>;
}
